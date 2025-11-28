import { useState, useEffect } from "react";
import { Check, Crown, TrendingUp, CreditCard, Users, MapPin, Mail } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export default function SubscriptionUpgrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [loading, setLoading] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [isUpgrading, setIsUpgrading] = useState(false);

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      if (!user) return;

      const { data, error } = await supabase
        .from("businesses")
        .select("subscription_plan")
        .eq("user_id", user.id)
        .single();

      if (!error && data) {
        setCurrentPlan(data.subscription_plan);
      }
      setLoading(false);
    };

    fetchCurrentPlan();
  }, [user]);

  const isPremium = currentPlan?.toLowerCase().includes('premium') || currentPlan?.toLowerCase().includes('advanced');

  const premiumFeatures = [
    {
      icon: Users,
      title: "Create & Manage Shops",
      description: "Set up multi-provider locations and invite other professionals to join"
    },
    {
      icon: MapPin,
      title: "Multi-Location Management",
      description: "Manage multiple shop locations with ease"
    },
    {
      icon: TrendingUp,
      title: "Smart Pricing",
      description: "Dynamic pricing rules based on time, date, and demand"
    },
    {
      icon: CreditCard,
      title: "Stripe Integrated Payments",
      description: "Accept online payments with industry-leading security",
      badge: "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/stripe.png"
    }
  ];

  const enterpriseFeatures = [
    "Everything in Premium",
    "Dedicated account manager",
    "Multi-location management",
    "Custom integrations",
    "Advanced analytics",
    "SLA-backed support"
  ];

  const handleUpgrade = async () => {
    if (!user?.email) {
      toast.error("Please sign in to upgrade your subscription");
      return;
    }

    setIsUpgrading(true);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId: "price_premium_monthly",
          plan: "premium",
          email: user.email
        }
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error(error.message || "Failed to start checkout. Please try again.");
      setIsUpgrading(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 space-y-8 max-w-5xl mx-auto">
      {/* Header */}
      <div className="space-y-2">
        <h1 className="text-3xl font-bold text-foreground">
          {isPremium ? "Premium Plan" : "Upgrade to Premium"}
        </h1>
        <p className="text-muted-foreground">
          {isPremium 
            ? "You're enjoying all the premium features" 
            : "Unlock powerful features to grow your business"}
        </p>
      </div>

      {/* Current Plan Badge */}
      {isPremium && (
        <Card className="bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20 border-amber-200">
          <CardContent className="p-6">
            <div className="flex items-center gap-3">
              <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center">
                <Crown className="w-6 h-6 text-amber-600 dark:text-amber-500" />
              </div>
              <div>
                <h3 className="font-semibold text-amber-900 dark:text-amber-100">Premium Plan Active</h3>
                <p className="text-sm text-amber-800 dark:text-amber-200">
                  You have access to all premium features
                </p>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Premium Features */}
      <Card>
        <CardHeader>
          <div className="flex items-center justify-between">
            <CardTitle className="flex items-center gap-2">
              <Crown className="w-5 h-5 text-amber-600" />
              {isPremium ? "Your Premium Features" : "Premium Features"}
            </CardTitle>
            {!isPremium && (
              <Badge variant="secondary" className="bg-amber-100 text-amber-900 border-amber-300">
                £79/month
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          {premiumFeatures.map((feature, index) => (
            <div key={index} className="flex items-start gap-4 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
              <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-5 h-5 text-primary" />
              </div>
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="font-semibold text-foreground">{feature.title}</h3>
                  {feature.badge && (
                    <img src={feature.badge} alt="Stripe" className="h-5" />
                  )}
                </div>
                <p className="text-sm text-muted-foreground">{feature.description}</p>
              </div>
              <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-2" />
            </div>
          ))}

          {!isPremium && (
            <div className="pt-4">
              <Button 
                className="w-full"
                size="lg"
                onClick={handleUpgrade}
                disabled={isUpgrading}
              >
                {isUpgrading ? "Processing..." : "Upgrade to Premium - £79/month"}
              </Button>
              <div className="flex items-center justify-center gap-2 mt-4">
                <img 
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/stripe.png" 
                  alt="Stripe" 
                  className="h-6"
                />
                <p className="text-xs text-muted-foreground">
                  Secure payment powered by Stripe
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enterprise Section */}
      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950/50 dark:to-slate-900/50 border-slate-200 dark:border-slate-800">
        <CardHeader>
          <CardTitle className="text-2xl">Enterprise</CardTitle>
          <p className="text-muted-foreground">Perfect for chains and multi-location businesses</p>
        </CardHeader>
        <CardContent className="space-y-6">
          <div className="grid gap-3">
            {enterpriseFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="w-5 h-5 text-green-600 flex-shrink-0" />
                <span className="text-sm">{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-4">
            <h4 className="font-semibold text-foreground mb-2">Custom pricing</h4>
            <Button 
              variant="outline" 
              className="w-full"
              onClick={() => navigate('/contact-enquiry')}
            >
              <Mail className="w-4 h-4 mr-2" />
              Contact Us
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
