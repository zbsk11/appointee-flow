import { useState, useEffect } from "react";
import { Check, Crown, Zap, Loader2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export default function SubscriptionUpgrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [isLoading, setIsLoading] = useState<string | null>(null);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);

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
    };

    fetchCurrentPlan();
  }, [user]);

  const plans = [
    {
      name: "Standard",
      price: "£29",
      period: "/month",
      priceId: "price_standard_monthly",
      description: "For growing businesses",
      features: [
        "Unlimited bookings",
        "Advanced calendar features",
        "SMS & email notifications",
        "Up to 5 service providers",
        "Priority support",
        "Custom branding",
        "Analytics & reports"
      ],
      popular: true
    },
    {
      name: "Premium",
      price: "£79",
      period: "/month",
      priceId: "price_premium_monthly",
      description: "For established businesses",
      features: [
        "Everything in Standard",
        "Unlimited service providers",
        "Create & manage shops",
        "Join multi-provider shops",
        "Advanced shop permissions",
        "Shop branding & images",
        "API access",
        "Dedicated account manager"
      ],
      premium: true
    }
  ];

  const handleUpgrade = async (plan: typeof plans[0]) => {
    if (!user?.email) {
      toast.error("Please sign in to upgrade your subscription");
      return;
    }

    setIsLoading(plan.name);

    try {
      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId: plan.priceId,
          plan: plan.name.toLowerCase(),
          email: user.email
        }
      });

      if (error) throw error;

      if (data?.url) {
        // Redirect to Stripe Checkout
        window.location.href = data.url;
      } else {
        throw new Error("No checkout URL returned");
      }
    } catch (error: any) {
      console.error("Checkout error:", error);
      toast.error(error.message || "Failed to start checkout. Please try again.");
      setIsLoading(null);
    }
  };

  return (
    <div className="p-6 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="text-center space-y-2">
        <h1 className="text-3xl font-bold text-brand-primary">Upgrade Your Plan</h1>
        <p className="text-muted-foreground">Choose the plan that fits your business needs</p>
      </div>

      {/* Current Plan Info */}
      {currentPlan && (
        <Card className="bg-muted/50">
          <CardContent className="p-4">
            <p className="text-sm text-muted-foreground">
              Current Plan: <span className="font-semibold text-foreground">{currentPlan}</span>
            </p>
          </CardContent>
        </Card>
      )}

      {/* Premium Shop Feature Alert */}
      <Card className="bg-gradient-to-br from-amber-50 to-orange-50 border-amber-200 dark:from-amber-950/20 dark:to-orange-950/20">
        <CardContent className="p-6">
          <div className="flex items-start gap-4">
            <div className="w-12 h-12 bg-amber-100 dark:bg-amber-900/50 rounded-full flex items-center justify-center flex-shrink-0">
              <Crown className="w-6 h-6 text-amber-600 dark:text-amber-500" />
            </div>
            <div className="flex-1">
              <h3 className="font-semibold text-amber-900 dark:text-amber-100 mb-1">Premium Plan Required for Shop Features</h3>
              <p className="text-sm text-amber-800 dark:text-amber-200">
                To create shops or accept shop invitations, you need to upgrade to a Premium plan. 
                Premium members can collaborate with other providers in multi-tenant locations.
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Pricing Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6 max-w-5xl mx-auto">
        {plans.map((plan) => (
          <Card 
            key={plan.name}
            className={`relative ${
              plan.popular ? 'border-primary shadow-lg' : 'border-border'
            } ${plan.premium ? 'bg-gradient-to-br from-amber-50 to-orange-50 dark:from-amber-950/20 dark:to-orange-950/20' : 'bg-card'}`}
          >
            {plan.popular && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-primary">
                Most Popular
              </Badge>
            )}
            {plan.premium && (
              <Badge className="absolute -top-3 left-1/2 -translate-x-1/2 bg-amber-600 hover:bg-amber-700">
                <Crown className="w-3 h-3 mr-1" />
                Premium
              </Badge>
            )}
            
            <CardHeader className="text-center pb-4">
              <CardTitle className="text-2xl">{plan.name}</CardTitle>
              <CardDescription>{plan.description}</CardDescription>
              <div className="mt-4">
                <span className="text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground">{plan.period}</span>
              </div>
            </CardHeader>

            <CardContent className="space-y-4">
              <ul className="space-y-3">
                {plan.features.map((feature, index) => (
                  <li key={index} className="flex items-start gap-2">
                    <Check className="w-5 h-5 text-green-600 flex-shrink-0 mt-0.5" />
                    <span className="text-sm">{feature}</span>
                  </li>
                ))}
              </ul>

              <Button 
                className="w-full"
                onClick={() => handleUpgrade(plan)}
                disabled={isLoading !== null}
              >
                {isLoading === plan.name ? (
                  <>
                    <Loader2 className="w-4 h-4 mr-2 animate-spin" />
                    Processing...
                  </>
                ) : (
                  `Upgrade to ${plan.name}`
                )}
              </Button>
            </CardContent>
          </Card>
        ))}
      </div>

      {/* Additional Info */}
      <Card className="bg-card border-border">
        <CardHeader>
          <CardTitle className="text-lg flex items-center gap-2">
            <Zap className="w-5 h-5 text-primary" />
            Secure Payment with Stripe
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3">
          <p className="text-sm text-muted-foreground">
            Your payment information is securely processed by Stripe. We never store your card details.
          </p>
          <p className="text-sm text-muted-foreground">
            You can cancel or change your subscription at any time from your account settings.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
