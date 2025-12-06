import React, { createContext, useContext, useState, useEffect, ReactNode } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "@/hooks/use-toast";

interface ImportedService {
  name: string;
  description?: string;
  duration: number;
  price: number;
}

interface EnrollmentData {
  businessId?: string;
  businessName: string;
  slug: string;
  categories: string[];
  country: string;
  currency: string;
  timezone: string;
  deliveryModes: string[];
  address?: {
    line1: string;
    line2?: string;
    city: string;
    postcode: string;
    country: string;
    lat?: number;
    lng?: number;
  };
  openingHours: Array<{
    day: number;
    isOpen: boolean;
    openTime: string;
    closeTime: string;
  }>;
  phone: string;
  email: string;
  password?: string;
  leadTimeMinutes: number;
  cancelWindowMinutes: number;
  acquisitionSource?: string;
  agreeToTerms: boolean;
  isEmailVerified?: boolean;
  importedServices?: ImportedService[];
}

interface EnrollmentContextValue {
  data: EnrollmentData;
  updateData: (updates: Partial<EnrollmentData>) => void;
  saveProgress: () => void;
  submitEnrollment: () => Promise<boolean>;
  isLoading: boolean;
}

const defaultData: EnrollmentData = {
  businessName: "",
  slug: "",
  categories: [],
  country: "GB",
  currency: "GBP",
  timezone: "Europe/London",
  deliveryModes: [],
  openingHours: Array.from({ length: 7 }, (_, i) => ({
    day: i,
    isOpen: i >= 1 && i <= 5, // Monday to Friday default
    openTime: "09:00",
    closeTime: "17:00",
  })),
  phone: "",
  email: "",
  leadTimeMinutes: 60,
  cancelWindowMinutes: 1440, // 24 hours
  agreeToTerms: false,
};

const EnrollmentContext = createContext<EnrollmentContextValue | undefined>(undefined);

const STORAGE_KEY = "reservet_enrollment_draft";

export function EnrollmentProvider({ children }: { children: ReactNode }) {
  const [data, setData] = useState<EnrollmentData>(defaultData);
  const [isLoading, setIsLoading] = useState(false);
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();

  // Load draft from localStorage on mount
  useEffect(() => {
    const saved = localStorage.getItem(STORAGE_KEY);
    if (saved) {
      try {
        setData({ ...defaultData, ...JSON.parse(saved) });
      } catch (error) {
        console.error("Failed to load enrollment draft:", error);
      }
    }
  }, []);

  const updateData = (updates: Partial<EnrollmentData>) => {
    setData(prev => ({ ...prev, ...updates }));
  };

  const saveProgress = () => {
    localStorage.setItem(STORAGE_KEY, JSON.stringify(data));
  };

  const submitEnrollment = async (): Promise<boolean> => {
    setIsLoading(true);
    try {
      const { data: user } = await supabase.auth.getUser();
      if (!user.user) {
        toast({
          title: "Authentication required",
          description: "Please sign in to complete enrollment.",
          variant: "destructive",
        });
        return false;
      }

      // Get Stripe session info from URL params
      const sessionId = searchParams.get('session_id');
      const plan = searchParams.get('plan') || 'free';
      
      let stripeCustomerId = null;
      let stripeSubscriptionId = null;
      let subscriptionStatus = 'active';

      // Retrieve Stripe session if available
      if (sessionId) {
        try {
          const { data: sessionData, error: sessionError } = await supabase.functions.invoke(
            'retrieve-checkout-session',
            { body: { sessionId } }
          );

          if (!sessionError && sessionData) {
            stripeCustomerId = sessionData.customer;
            stripeSubscriptionId = sessionData.subscription;
            subscriptionStatus = sessionData.status;
            console.log("Stripe session retrieved:", { stripeCustomerId, stripeSubscriptionId });
          }
        } catch (error) {
          console.error("Error retrieving Stripe session:", error);
        }
      }

      // Create business with subscription info and address
      const { data: business, error: businessError } = await supabase
        .from('businesses')
        .insert({
          name: data.businessName,
          slug: data.slug,
          country: data.country,
          currency: data.currency,
          timezone: data.timezone,
          category: data.categories[0] || null,
          user_id: user.user.id,
          stripe_customer_id: stripeCustomerId,
          stripe_subscription_id: stripeSubscriptionId,
          subscription_plan: plan,
          subscription_status: subscriptionStatus,
          // Add business address
          line1: data.address?.line1 || null,
          line2: data.address?.line2 || null,
          city: data.address?.city || null,
          postcode: data.address?.postcode || null,
        })
        .select()
        .single();

      if (businessError) throw businessError;

      // Create business member
      await supabase
        .from('business_members')
        .insert({
          business_id: business.id,
          user_id: user.user.id,
          role: 'owner',
        });

      // Create opening hours for all delivery modes
      const openingHoursData = data.openingHours
        .filter(day => day.isOpen)
        .map(day => ({
          business_id: business.id,
          weekday: day.day,
          start_time: day.openTime,
          end_time: day.closeTime,
        }));

      if (openingHoursData.length > 0) {
        await supabase
          .from('provider_opening_hours')
          .insert(openingHoursData);
      }

      // Create shop and shop_location if physical/mobile delivery
      if (data.deliveryModes.includes('physical') || data.deliveryModes.includes('mobile')) {
        const { data: shop, error: shopError } = await supabase
          .from('shops')
          .insert({
            name: data.businessName,
            slug: data.slug,
            owner_business_id: business.id,
            created_by_business_id: business.id,
          })
          .select()
          .single();

        if (shopError) throw shopError;

        // Create shop location with the address
        if (data.address) {
          await supabase
            .from('shop_locations')
            .insert({
              shop_id: shop.id,
              label: 'Main Location',
              line1: data.address.line1,
              line2: data.address.line2 || null,
              city: data.address.city,
              postcode: data.address.postcode,
              country: data.address.country || data.country,
            });
        }
      }

      // Create service categories
      if (data.categories.length > 0) {
        const categoryData = data.categories.map(name => ({
          business_id: business.id,
          name,
        }));

        await supabase
          .from('service_categories')
          .insert(categoryData);
      }

      // Clear draft
      localStorage.removeItem(STORAGE_KEY);
      
      toast({
        title: "Welcome to Reservet!",
        description: "Your business has been successfully enrolled.",
      });

      // Redirect to business dashboard (for now, redirect to home)
      navigate("/");
      return true;

    } catch (error: any) {
      console.error("Enrollment submission error:", error);
      toast({
        title: "Enrollment failed",
        description: error.message || "An error occurred during enrollment.",
        variant: "destructive",
      });
      return false;
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <EnrollmentContext.Provider value={{ data, updateData, saveProgress, submitEnrollment, isLoading }}>
      {children}
    </EnrollmentContext.Provider>
  );
}

export function useEnrollment() {
  const context = useContext(EnrollmentContext);
  if (!context) {
    throw new Error("useEnrollment must be used within EnrollmentProvider");
  }
  return context;
}