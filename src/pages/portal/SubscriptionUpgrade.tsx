import { useState, useEffect } from "react";
import { Check, Crown, TrendingUp, CreditCard, Users, MapPin, Mail, AlertTriangle, Loader2, Sparkles } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { useNavigate, useSearchParams } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useAuth } from "@/hooks/useAuth";

export default function SubscriptionUpgrade() {
  const navigate = useNavigate();
  const { user } = useAuth();
  const [searchParams, setSearchParams] = useSearchParams();
  const [loading, setLoading] = useState(true);
  const [currentPlan, setCurrentPlan] = useState<string | null>(null);
  const [subscriptionStatus, setSubscriptionStatus] = useState<string | null>(null);
  const [isUpgrading, setIsUpgrading] = useState(false);
  const [isCanceling, setIsCanceling] = useState(false);
  const [showSuccessDialog, setShowSuccessDialog] = useState(false);
  const [verifying, setVerifying] = useState(false);

  useEffect(() => {
    const fetchCurrentPlan = async () => {
      if (!user) return;

      // Query via business_members to get the business the user is a member of
      const { data: memberData, error: memberError } = await supabase
        .from("business_members")
        .select("business_id")
        .eq("user_id", user.id)
        .limit(1)
        .single();

      if (memberError || !memberData) {
        setLoading(false);
        return;
      }

      const { data, error } = await supabase
        .from("businesses")
        .select("subscription_plan, subscription_status")
        .eq("id", memberData.business_id)
        .single();

      if (!error && data) {
        setCurrentPlan(data.subscription_plan);
        setSubscriptionStatus(data.subscription_status);
      }
      setLoading(false);
    };

    fetchCurrentPlan();
  }, [user]);

  // Handle successful payment verification
  useEffect(() => {
    const verifyPayment = async () => {
      const success = searchParams.get('success');
      const sessionId = searchParams.get('session_id');
      const canceled = searchParams.get('canceled');

      if (canceled === 'true') {
        toast.error("Payment canceled. Your subscription was not upgraded.");
        setSearchParams({});
        return;
      }

      if (success === 'true' && sessionId) {
        setVerifying(true);
        
        try {
          console.log('Verifying payment for session:', sessionId);
          
          const { data, error } = await supabase.functions.invoke('verify-subscription-payment', {
            body: { sessionId }
          });

          if (error) throw error;

          if (data?.verified) {
            // Refresh the current plan
            const { data: businessData } = await supabase
              .from("businesses")
              .select("subscription_plan")
              .eq("user_id", user?.id)
              .single();

            if (businessData) {
              setCurrentPlan(businessData.subscription_plan);
            }

            // Show success dialog
            setShowSuccessDialog(true);
            
            // Clear URL parameters
            setSearchParams({});
          } else {
            toast.error(data?.message || "Payment verification failed");
          }
        } catch (error: any) {
          console.error('Payment verification error:', error);
          toast.error("Failed to verify payment. Please contact support if you were charged.");
        } finally {
          setVerifying(false);
        }
      }
    };

    if (user && !loading) {
      verifyPayment();
    }
  }, [user, searchParams, loading, setSearchParams]);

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

  const handleUpgrade = async (billingCycle: 'monthly' | 'annual') => {
    if (!user?.email) {
      toast.error("Please sign in to upgrade your subscription");
      return;
    }

    setIsUpgrading(true);

    try {
      const priceId = billingCycle === 'monthly' 
        ? 'price_1PzoOWRs8CoQuxZVqdauFhvG'  // £12/month (live)
        : 'price_1PzoOQRs8CoQuxZVA6WoGUJJ';   // £120/year (live)

      const { data, error } = await supabase.functions.invoke('create-checkout-session', {
        body: {
          priceId,
          plan: "premium",
          email: user.email,
          billingCycle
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

  const handleCancelPlan = async () => {
    setIsCanceling(true);
    try {
      // Update subscription status to canceled
      const { error } = await supabase
        .from("businesses")
        .update({ 
          subscription_status: "canceled",
          subscription_plan: "free"
        })
        .eq("user_id", user?.id);

      if (error) throw error;

      toast.success("Your subscription has been canceled");
      setCurrentPlan("free");
      window.location.reload();
    } catch (error: any) {
      console.error("Cancel error:", error);
      toast.error(error.message || "Failed to cancel subscription");
    } finally {
      setIsCanceling(false);
    }
  };

  if (loading || verifying) {
    return (
      <div className="p-6 space-y-6 max-w-5xl mx-auto">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
        {verifying && (
          <div className="flex items-center justify-center gap-2 text-muted-foreground">
            <Loader2 className="w-4 h-4 animate-spin" />
            <span>Verifying your payment...</span>
          </div>
        )}
      </div>
    );
  }

  return (
    <div className="p-4 md:p-6 space-y-6 md:space-y-8 max-w-5xl mx-auto">
      {/* Success Dialog */}
      <Dialog open={showSuccessDialog} onOpenChange={setShowSuccessDialog}>
        <DialogContent className="sm:max-w-md">
          <DialogHeader>
            <div className="mx-auto w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-full flex items-center justify-center mb-4">
              <Sparkles className="w-6 h-6 text-white" />
            </div>
            <DialogTitle className="text-center text-2xl">Welcome to Premium!</DialogTitle>
            <DialogDescription className="text-center space-y-4 pt-4">
              <p className="text-base">
                Thank you for upgrading! You now have access to all premium features.
              </p>
              
              <div className="bg-gradient-to-br from-purple-50 to-pink-50 dark:from-purple-950/20 dark:to-pink-950/20 rounded-lg p-4 space-y-3 text-left">
                <p className="font-semibold text-foreground flex items-center gap-2">
                  <Crown className="w-4 h-4 text-amber-600" />
                  Your Premium Features:
                </p>
                <ul className="space-y-2 text-sm">
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Create & manage multi-provider shops</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Unlimited service providers</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Advanced shop permissions</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>API access & integrations</span>
                  </li>
                  <li className="flex items-start gap-2">
                    <Check className="w-4 h-4 text-green-600 flex-shrink-0 mt-0.5" />
                    <span>Priority support</span>
                  </li>
                </ul>
              </div>

              <Button 
                onClick={() => {
                  setShowSuccessDialog(false);
                  navigate('/portal/dashboard');
                }}
                className="w-full"
              >
                Go to Dashboard
              </Button>
            </DialogDescription>
          </DialogHeader>
        </DialogContent>
      </Dialog>

      {/* Header */}
      <div className="space-y-1 md:space-y-2">
        <div className="flex flex-col gap-2">
          {isPremium && (
            <div className="flex justify-end">
              <Badge className="bg-gradient-to-r from-purple-500 to-violet-500 text-white border-0 px-3 py-1">
                <Crown className="w-3 h-3 mr-1" />
                Premium Active
              </Badge>
            </div>
          )}
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            {isPremium ? "Manage Subscription" : "Upgrade to Premium"}
          </h1>
        </div>
        <p className="text-sm md:text-base text-muted-foreground">
          {isPremium 
            ? "Manage your premium subscription and billing" 
            : "Unlock powerful features to grow your business"}
        </p>
      </div>

      {/* Premium Plan Management Card - Dark themed like profile page */}
      {isPremium && (
        <Card className="bg-gradient-to-br from-slate-900 via-slate-800 to-slate-900 border-slate-700 text-white overflow-hidden relative">
          <div className="absolute inset-0 bg-[radial-gradient(ellipse_at_top_right,_var(--tw-gradient-stops))] from-purple-500/10 via-transparent to-transparent" />
          <CardContent className="p-4 md:p-6 relative space-y-4">
            {/* Billing Issue Warning */}
            {(subscriptionStatus === 'past_due' || subscriptionStatus === 'incomplete') && (
              <div className="flex items-start gap-3 p-3 bg-red-500/20 border border-red-500/40 rounded-lg">
                <AlertTriangle className="w-5 h-5 text-red-400 flex-shrink-0 mt-0.5" />
                <div className="flex-1">
                  <p className="text-sm font-semibold text-red-300">Payment Issue</p>
                  <p className="text-xs text-red-200/80">
                    Your last payment failed. Please update your payment details to avoid service interruption.
                  </p>
                </div>
              </div>
            )}
            
            <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4">
              <div className="flex items-center gap-3">
              <div className="w-12 h-12 rounded-xl bg-gradient-to-br from-purple-500 to-violet-600 flex items-center justify-center shadow-lg shadow-purple-500/20">
                <Crown className="w-6 h-6 text-white" />
              </div>
                <div>
                  <h3 className="text-lg font-bold text-white">Premium Plan</h3>
                  <p className="text-sm text-slate-300">Full access to all features</p>
                </div>
              </div>
              
              <div className="flex flex-col sm:flex-row gap-2">
                <AlertDialog>
                  <AlertDialogTrigger asChild>
                    <Button 
                      variant="outline"
                      size="sm"
                      className="border-red-500/50 text-red-400 hover:bg-red-500/10 hover:text-red-300 bg-transparent"
                      disabled={isCanceling}
                    >
                      {isCanceling ? (
                        <>
                          <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                          Cancelling...
                        </>
                      ) : (
                        "Cancel Plan"
                      )}
                    </Button>
                  </AlertDialogTrigger>
                  <AlertDialogContent>
                    <AlertDialogHeader>
                      <AlertDialogTitle className="flex items-center gap-2">
                        <AlertTriangle className="w-5 h-5 text-red-500" />
                        Cancel Subscription?
                      </AlertDialogTitle>
                      <AlertDialogDescription className="space-y-2">
                        <p>Are you sure you want to cancel your premium subscription?</p>
                        <p className="text-red-500 font-medium">You will lose access to all premium features immediately.</p>
                      </AlertDialogDescription>
                    </AlertDialogHeader>
                    <AlertDialogFooter>
                      <AlertDialogCancel>Keep Premium</AlertDialogCancel>
                      <AlertDialogAction
                        onClick={handleCancelPlan}
                        className="bg-red-600 hover:bg-red-700"
                      >
                        Yes, Cancel
                      </AlertDialogAction>
                    </AlertDialogFooter>
                  </AlertDialogContent>
                </AlertDialog>
              </div>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Premium Features */}
      <Card>
        <CardHeader className="p-4 md:p-6">
          <div className="flex items-center justify-between gap-2">
            <CardTitle className="flex items-center gap-2 text-base md:text-lg">
              <Crown className="w-4 h-4 md:w-5 md:h-5 text-amber-600" />
              {isPremium ? "Your Premium Features" : "Premium Features"}
            </CardTitle>
            {!isPremium && (
              <Badge variant="secondary" className="bg-amber-100 text-amber-900 border-amber-300 text-xs">
                From £10/month
              </Badge>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4 p-4 md:p-6">
          {premiumFeatures.map((feature, index) => (
            <div key={index} className="flex items-start gap-3 md:gap-4 p-3 md:p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors">
              <div className="w-8 h-8 md:w-10 md:h-10 rounded-full bg-primary/10 flex items-center justify-center flex-shrink-0">
                <feature.icon className="w-4 h-4 md:w-5 md:h-5 text-primary" />
              </div>
              <div className="flex-1 min-w-0">
                <div className="flex items-center gap-2 mb-1">
                  <h3 className="text-sm md:text-base font-semibold text-foreground">{feature.title}</h3>
                  {feature.badge && (
                    <img src={feature.badge} alt="Stripe" className="h-4 md:h-5" />
                  )}
                </div>
                <p className="text-xs md:text-sm text-muted-foreground">{feature.description}</p>
              </div>
              <Check className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0 mt-1" />
            </div>
          ))}

          {!isPremium && (
            <div className="pt-4 space-y-3">
              <div className="grid grid-cols-1 md:grid-cols-2 gap-3">
                <Card className="border-2 border-border hover:border-primary/50 transition-colors">
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <p className="text-2xl font-bold text-foreground">£12</p>
                      <p className="text-xs text-muted-foreground">per month</p>
                    </div>
                    <Button 
                      className="w-full text-sm"
                      onClick={() => handleUpgrade('monthly')}
                      disabled={isUpgrading}
                    >
                      {isUpgrading ? "Processing..." : "Monthly Plan"}
                    </Button>
                  </CardContent>
                </Card>

                <Card className="border-2 border-primary bg-primary/5 relative">
                  <Badge className="absolute -top-2 left-1/2 -translate-x-1/2 bg-primary text-xs">
                    Save 17%
                  </Badge>
                  <CardContent className="p-4 space-y-3">
                    <div>
                      <p className="text-2xl font-bold text-foreground">£120</p>
                      <p className="text-xs text-muted-foreground">per year (£10/month)</p>
                    </div>
                    <Button 
                      className="w-full text-sm"
                      onClick={() => handleUpgrade('annual')}
                      disabled={isUpgrading}
                    >
                      {isUpgrading ? "Processing..." : "Annual Plan"}
                    </Button>
                  </CardContent>
                </Card>
              </div>
              <div className="flex items-center justify-center gap-2">
                <img 
                  src="https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/landing-assets/stripe.png" 
                  alt="Stripe" 
                  className="h-5 md:h-6"
                />
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  Secure payment powered by Stripe
                </p>
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Enterprise Section */}
      <Card className="bg-gradient-to-br from-slate-50 to-slate-100 dark:from-slate-950/50 dark:to-slate-900/50 border-slate-200 dark:border-slate-800">
        <CardHeader className="p-4 md:p-6">
          <CardTitle className="text-xl md:text-2xl">Enterprise</CardTitle>
          <p className="text-xs md:text-sm text-muted-foreground">Perfect for chains and multi-location businesses</p>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 p-4 md:p-6">
          <div className="grid gap-2 md:gap-3">
            {enterpriseFeatures.map((feature, index) => (
              <div key={index} className="flex items-center gap-2">
                <Check className="w-4 h-4 md:w-5 md:h-5 text-green-600 flex-shrink-0" />
                <span className="text-xs md:text-sm">{feature}</span>
              </div>
            ))}
          </div>

          <div className="pt-2 md:pt-4">
            <h4 className="text-sm md:text-base font-semibold text-foreground mb-2">Custom pricing</h4>
            <Button 
              variant="outline" 
              className="w-full text-sm"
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
