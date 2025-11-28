import { useState, useEffect } from "react";
import { useAuth } from "@/hooks/useAuth";
import { supabase } from "@/integrations/supabase/client";

export function useBusinessProfile() {
  const { user } = useAuth();
  const [businessName, setBusinessName] = useState<string | null>(null);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchBusinessName = async () => {
      if (!user) {
        setBusinessName(null);
        setLoading(false);
        return;
      }

      try {
        // Query businesses table where user_id matches the logged-in user
        // Use maybeSingle() to handle cases where user has no business
        const { data, error } = await supabase
          .from('businesses')
          .select('name')
          .eq('user_id', user.id)
          .maybeSingle();

        if (error) {
          console.error('Error fetching business name:', error);
          setBusinessName(null);
        } else if (data) {
          setBusinessName(data.name);
        } else {
          // User is authenticated but has no business - this is fine
          setBusinessName(null);
        }
      } catch (err) {
        console.error('Error:', err);
        setBusinessName(null);
      } finally {
        setLoading(false);
      }
    };

    fetchBusinessName();
  }, [user]);

  return {
    businessName,
    loading,
    isAuthenticated: !!user,
  };
}
