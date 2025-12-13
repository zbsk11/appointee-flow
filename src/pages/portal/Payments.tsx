import { useState, useEffect } from "react";
import { CreditCard, TrendingUp, Calendar, Download, CheckCircle2, XCircle, AlertCircle, PoundSterling, Percent, Save, ExternalLink, RefreshCw, Building2, Banknote, Unplug, X, Lock } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle, CardDescription } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle } from "@/components/ui/alert-dialog";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useOnboarding } from "@/hooks/useOnboarding";
import { useOnlineStatus } from "@/hooks/useOnlineStatus";
import { setCacheData, getCacheData, CACHE_KEYS } from "@/lib/offline-cache";

export default function Payments() {
  const [business, setBusiness] = useState<any>(null);
  const [stripeAccount, setStripeAccount] = useState<any>(null);
  const [stripeAccountStatus, setStripeAccountStatus] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [creatingAccount, setCreatingAccount] = useState(false);
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");
  const [activeTab, setActiveTab] = useState("overview");
  const [showDisconnectDialog, setShowDisconnectDialog] = useState(false);
  const [disconnecting, setDisconnecting] = useState(false);
  
  const [paymentSettings, setPaymentSettings] = useState({
    payment_method: 'pay_at_venue',
    deposit_amount: 10
  });

  const [originalSettings, setOriginalSettings] = useState({
    payment_method: 'pay_at_venue',
    deposit_amount: 10
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // Detect unsaved changes
  useEffect(() => {
    const hasChanges = 
      paymentSettings.payment_method !== originalSettings.payment_method ||
      paymentSettings.deposit_amount !== originalSettings.deposit_amount;
    
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  }, [paymentSettings, originalSettings]);

  useEffect(() => {
    if (!business) return;

    // Set up real-time subscription for payments
    const channel = supabase
      .channel('payments-changes')
      .on(
        'postgres_changes',
        {
          event: '*',
          schema: 'public',
          table: 'payments',
          filter: `business_id=eq.${business.id}`
        },
        () => {
          // Reload payments when any change occurs
          loadPayments(business.id);
          // Reload Stripe balance
          if (stripeAccount?.stripe_account_id) {
            loadStripeAccountStatus(stripeAccount.stripe_account_id);
          }
        }
      )
      .subscribe();

    return () => {
      supabase.removeChannel(channel);
    };
  }, [business, stripeAccount]);

  const isOnline = useOnlineStatus();

  const loadPayments = async (businessId: string) => {
    try {
      if (!navigator.onLine) {
        // Load from cache when offline
        const cachedPayments = getCacheData<any[]>(CACHE_KEYS.PAYMENTS, businessId);
        if (cachedPayments) {
          setPayments(cachedPayments);
        }
        return;
      }
      
      const { data: paymentsData } = await supabase
        .from('payments')
        .select(`
          *,
          appointments (
            id,
            start_at,
            customers (
              full_name,
              email
            ),
            services (
              name
            )
          )
        `)
        .eq('business_id', businessId)
        .order('created_at', { ascending: false });

      setPayments(paymentsData || []);
      
      // Cache data for offline use
      if (paymentsData) {
        setCacheData(CACHE_KEYS.PAYMENTS, paymentsData, businessId);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
      
      // Try loading from cache on error
      const cachedPayments = getCacheData<any[]>(CACHE_KEYS.PAYMENTS, businessId);
      if (cachedPayments) {
        setPayments(cachedPayments);
        toast.info("Showing cached data");
      }
    }
  };

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        // Load payment settings
        const settings = {
          payment_method: (businessData as any).payment_method || 'pay_at_venue',
          deposit_amount: (businessData as any).deposit_amount || 10
        };
        setPaymentSettings(settings);
        setOriginalSettings(settings);

        if (navigator.onLine) {
          // Load Stripe account info
          const { data: stripeData } = await supabase
            .from('business_stripe')
            .select('*')
            .eq('business_id', businessData.id)
            .maybeSingle();
          
          setStripeAccount(stripeData);

          // Load Stripe account status if connected
          if (stripeData?.stripe_account_id) {
            await loadStripeAccountStatus(stripeData.stripe_account_id);
          }
        }

        // Load payments
        await loadPayments(businessData.id);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
      if (navigator.onLine) {
        toast.error("Failed to load payments");
      }
    } finally {
      setLoading(false);
    }
  };

  const loadStripeAccountStatus = async (accountId: string) => {
    try {
      const { data, error } = await supabase.functions.invoke('get-stripe-account-status', {
        body: { accountId }
      });

      if (error) throw error;
      setStripeAccountStatus(data);
    } catch (error) {
      console.error('Error loading Stripe account status:', error);
    }
  };

  const handleSaveSettings = async () => {
    if (!business) return;

    // Block saves when offline
    if (!isOnline) {
      toast.error("You're offline. Changes cannot be saved until you're back online.");
      return;
    }

    // Validate Stripe requirement
    if (paymentSettings.payment_method !== 'pay_at_venue' && !stripeAccount?.stripe_account_id) {
      toast.error("Please connect your Stripe account first");
      return;
    }

    // Validate deposit amount
    if (paymentSettings.payment_method === 'deposit' && paymentSettings.deposit_amount < 10) {
      toast.error("Deposit amount must be at least £10");
      return;
    }

    setSaving(true);
    try {
      const { error } = await supabase
        .from('businesses')
        .update({
          payment_method: paymentSettings.payment_method,
          deposit_amount: paymentSettings.deposit_amount,
          deposit_required: paymentSettings.payment_method === 'deposit'
        })
        .eq('id', business.id);

      if (error) throw error;
      
      setOriginalSettings(paymentSettings);
      setShowSaveDialog(false);
      toast.success("Payment settings saved successfully");
      await loadData();
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setPaymentSettings(originalSettings);
    setShowSaveDialog(false);
    toast.info("Changes discarded");
  };

  const handleCreateStripeAccount = async () => {
    if (!business) return;
    
    setCreatingAccount(true);
    try {
      toast.loading("Creating your Stripe account...");
      
      const { data, error } = await supabase.functions.invoke('create-stripe-account', {
        body: { businessId: business.id }
      });

      if (error) throw error;

      toast.dismiss();
      toast.success("Stripe account created! Complete onboarding to start accepting payments.");
      
      // Immediately start onboarding
      await handleStartOnboarding(data.accountId);
    } catch (error) {
      toast.dismiss();
      console.error('Error creating Stripe account:', error);
      toast.error("Failed to create Stripe account");
    } finally {
      setCreatingAccount(false);
    }
  };

  const handleStartOnboarding = async (accountId: string) => {
    try {
      const returnUrl = `${window.location.origin}/portal/payments?onboarding=complete`;
      const refreshUrl = `${window.location.origin}/portal/payments?onboarding=refresh`;

      const { data, error } = await supabase.functions.invoke('create-account-onboarding-link', {
        body: { 
          accountId: accountId || stripeAccount?.stripe_account_id,
          returnUrl,
          refreshUrl
        }
      });

      if (error) throw error;

      // Redirect to Stripe onboarding
      window.location.href = data.url;
    } catch (error) {
      console.error('Error starting onboarding:', error);
      toast.error("Failed to start onboarding");
    }
  };

  const handleOpenExpressDashboard = async () => {
    if (!stripeAccount?.stripe_account_id) return;

    try {
      const { data, error } = await supabase.functions.invoke('create-express-dashboard-link', {
        body: { accountId: stripeAccount.stripe_account_id }
      });

      if (error) throw error;

      // Open Express dashboard in new window
      window.open(data.url, '_blank');
    } catch (error) {
      console.error('Error opening Express dashboard:', error);
      toast.error("Failed to open dashboard");
    }
  };

  const handleDisconnectStripeAccount = async () => {
    if (!business) return;

    setDisconnecting(true);
    try {
      const { error } = await supabase
        .from('business_stripe')
        .delete()
        .eq('business_id', business.id);

      if (error) throw error;

      toast.success("Stripe account disconnected successfully");
      setShowDisconnectDialog(false);
      await loadData();
    } catch (error) {
      console.error('Error disconnecting Stripe account:', error);
      toast.error("Failed to disconnect Stripe account");
    } finally {
      setDisconnecting(false);
    }
  };

  useEffect(() => {
    // Handle onboarding completion/refresh
    const urlParams = new URLSearchParams(window.location.search);
    const onboarding = urlParams.get('onboarding');
    
    if (onboarding === 'complete') {
      toast.success("Onboarding completed! Your account is being reviewed.");
      loadData();
      window.history.replaceState({}, '', window.location.pathname);
    } else if (onboarding === 'refresh') {
      toast.info("Please complete the onboarding process.");
      window.history.replaceState({}, '', window.location.pathname);
    }
  }, []);

  const filteredPayments = payments.filter(payment => {
    if (statusFilter !== "all" && payment.status !== statusFilter) {
      return false;
    }

    if (periodFilter !== "all") {
      const paymentDate = new Date(payment.created_at);
      const now = new Date();
      
      switch (periodFilter) {
        case "today":
          return paymentDate.toDateString() === now.toDateString();
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return paymentDate >= weekAgo;
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return paymentDate >= monthAgo;
        default:
          return true;
      }
    }

    return true;
  });

  const getStats = () => {
    // Only include succeeded payments (deposit or full), exclude refunds
    const succeededPayments = filteredPayments.filter(p => 
      p.status === 'succeeded' && (p.kind === 'deposit' || p.kind === 'full')
    );
    
    const totalRevenue = succeededPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalPlatformFees = succeededPayments.reduce((sum, p) => sum + (p.platform_fee_amount || 0), 0);
    const netAmount = succeededPayments.reduce((sum, p) => sum + (p.net_amount_to_business || 0), 0);
    const transactionCount = succeededPayments.length;
    
    // Calculate Stripe fees: totalRevenue - platformFees - netAmount
    const totalStripeFees = totalRevenue - totalPlatformFees - netAmount;

    return { totalRevenue, totalPlatformFees, totalStripeFees, netAmount, transactionCount };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "succeeded":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      case "refunded":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getKindColor = (kind: string) => {
    switch (kind) {
      case "payment":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "refund":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "payout":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = getStats();
  const isStripeConnected = !!stripeAccount?.stripe_account_id;
  const plan = business?.subscription_plan?.toLowerCase() || 'basic';
  const hasPaidPlan = plan.includes('premium'); // Only Premium plan has Stripe access
  
  // Get onboarding status
  const { isOnboardingComplete, isLoading: onboardingLoading } = useOnboarding();
  const canChangePaymentMethod = isOnboardingComplete;

  return (
    <div className="w-full max-w-[1400px] mx-auto p-4 sm:p-6 space-y-4 sm:space-y-6 overflow-x-hidden">
      {/* Header */}
      <div className="flex flex-col gap-2 sm:gap-0 sm:flex-row sm:items-center sm:justify-between">
        <div>
          <h1 className="text-2xl sm:text-3xl font-bold text-brand-primary">Payments & Billing</h1>
          <p className="text-xs sm:text-sm text-muted-foreground">Manage payment methods and track transactions</p>
        </div>
      </div>

      {/* Stripe Account Management */}
      <Card className={`bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800 ${!hasPaidPlan && !isStripeConnected ? 'opacity-60' : ''}`}>
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div className="flex items-start gap-3">
              <div className={`p-2 rounded-lg flex-shrink-0 ${isStripeConnected ? 'bg-green-100 dark:bg-green-900/30' : 'bg-orange-100 dark:bg-orange-900/30'}`}>
                <CreditCard className={`w-5 h-5 sm:w-6 sm:h-6 ${isStripeConnected ? 'text-green-600 dark:text-green-400' : 'text-orange-600 dark:text-orange-400'}`} />
              </div>
              <div className="min-w-0 flex-1">
                <CardTitle className="flex flex-row items-center gap-2 text-base sm:text-lg">
                  <span>Stripe Account</span>
                  {isStripeConnected ? (
                    <Badge className="bg-green-100 text-green-700 dark:bg-green-900/30 dark:text-green-300 border-green-300 w-fit text-xs">
                      <CheckCircle2 className="w-3 h-3 mr-1" />
                      {stripeAccountStatus?.account?.chargesEnabled ? 'Active' : 'Setup Required'}
                    </Badge>
                  ) : (
                    <Badge className="bg-orange-100 text-orange-700 dark:bg-orange-900/30 dark:text-orange-300 border-orange-300 w-fit text-xs">
                      <XCircle className="w-3 h-3 mr-1" />
                      Not Created
                    </Badge>
                  )}
                </CardTitle>
                <CardDescription className="text-xs sm:text-sm mt-1">
                  {!hasPaidPlan && !isStripeConnected
                    ? "Online payments are a premium feature. Upgrade your plan to accept online payments."
                    : isStripeConnected 
                      ? stripeAccountStatus?.account?.chargesEnabled 
                        ? "Your Stripe account is active and ready to accept payments"
                        : "Complete onboarding to start accepting payments"
                      : "Create a Stripe account to accept online payments and deposits"
                  }
                </CardDescription>
              </div>
            </div>
            <div className="flex flex-wrap gap-2 justify-end sm:justify-start">
              {!isStripeConnected ? (
                !hasPaidPlan ? (
                  <Button 
                    onClick={() => window.location.href = '/portal/upgrade'}
                    variant="outline"
                    className="bg-background border-2 border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-600 text-xs sm:text-sm h-9"
                  >
                    <AlertCircle className="w-4 h-4 mr-1.5" />
                    Upgrade to Enable
                  </Button>
                ) : (
                  <Button 
                    onClick={handleCreateStripeAccount} 
                    disabled={creatingAccount}
                    className="bg-primary hover:bg-primary/90 text-xs sm:text-sm h-9"
                  >
                    <Building2 className="w-4 h-4 mr-1.5" />
                    {creatingAccount ? "Creating..." : "Create Account"}
                  </Button>
                )
              ) : !stripeAccountStatus?.account?.chargesEnabled ? (
                <Button 
                  onClick={() => handleStartOnboarding(stripeAccount.stripe_account_id)} 
                  className="bg-orange-600 hover:bg-orange-700 text-white text-xs sm:text-sm h-9"
                >
                  <AlertCircle className="w-4 h-4 mr-1.5" />
                  Complete Onboarding
                </Button>
              ) : (
                <Button 
                  onClick={handleOpenExpressDashboard} 
                  variant="outline"
                  className="border-blue-300 hover:bg-blue-50 text-xs sm:text-sm h-9"
                >
                  <ExternalLink className="w-4 h-4 mr-1.5" />
                  <span className="hidden sm:inline">Manage Account</span>
                  <span className="sm:hidden">Manage</span>
                </Button>
              )}
              {isStripeConnected && (
                <>
                  <Button 
                    onClick={() => loadStripeAccountStatus(stripeAccount.stripe_account_id)}
                    variant="outline"
                    size="icon"
                    className="h-9 w-9"
                  >
                    <RefreshCw className="w-4 h-4" />
                  </Button>
                  <Button 
                    onClick={() => setShowDisconnectDialog(true)}
                    variant="outline"
                    className="border-red-300 hover:bg-red-50 text-red-600 text-xs sm:text-sm h-9"
                  >
                    <Unplug className="w-4 h-4 mr-1.5" />
                    Disconnect
                  </Button>
                </>
              )}
            </div>
          </div>
        </CardHeader>
        {isStripeConnected && (
          <CardContent className="space-y-4">
            {/* Platform Fee Notice */}
            <div className="flex items-start gap-2 p-2 sm:p-3 bg-blue-50 dark:bg-blue-950/50 rounded-lg border border-blue-200 dark:border-blue-800">
              <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-blue-600 dark:text-blue-400 mt-0.5 flex-shrink-0" />
              <div className="text-xs sm:text-sm text-blue-700 dark:text-blue-300">
                <strong>Platform Fee:</strong> Reservet charges 1% on every online transaction. Payment processing fees also apply per Stripe's standard rates.
              </div>
            </div>

            {/* Account Status Details */}
            {stripeAccountStatus && (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-4">
                <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <Banknote className="w-4 h-4 text-emerald-600" />
                    <div className="text-xs text-muted-foreground">Available Balance</div>
                  </div>
                  <div className="text-lg font-bold text-emerald-600">
                    {stripeAccountStatus.balance?.available?.[0] 
                      ? `£${(stripeAccountStatus.balance.available[0].amount / 100).toFixed(2)}`
                      : '£0.00'}
                  </div>
                </div>

                <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <PoundSterling className="w-4 h-4 text-blue-600" />
                    <div className="text-xs text-muted-foreground">Pending Balance</div>
                  </div>
                  <div className="text-lg font-bold text-blue-600">
                    {stripeAccountStatus.balance?.pending?.[0] 
                      ? `£${(stripeAccountStatus.balance.pending[0].amount / 100).toFixed(2)}`
                      : '£0.00'}
                  </div>
                </div>

                <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <CreditCard className="w-4 h-4 text-purple-600" />
                    <div className="text-xs text-muted-foreground">Last Payout</div>
                  </div>
                  {stripeAccountStatus.lastPayout ? (
                    <>
                      <div className="text-lg font-bold text-purple-600">
                        £{(stripeAccountStatus.lastPayout.amount / 100).toFixed(2)}
                      </div>
                      <div className="text-xs text-muted-foreground mt-1">
                        {new Date(stripeAccountStatus.lastPayout.arrivalDate * 1000).toLocaleDateString('en-GB', {
                          day: 'numeric',
                          month: 'short',
                          year: 'numeric'
                        })}
                      </div>
                    </>
                  ) : (
                    <div className="text-sm text-muted-foreground">No payouts yet</div>
                  )}
                </div>

                <div className="p-3 bg-white dark:bg-gray-900 rounded-lg border">
                  <div className="flex items-center gap-2 mb-1">
                    <CheckCircle2 className="w-4 h-4 text-violet-600" />
                    <div className="text-xs text-muted-foreground">Account Status</div>
                  </div>
                  <div className="text-sm font-medium">
                    {stripeAccountStatus.account?.chargesEnabled && stripeAccountStatus.account?.payoutsEnabled 
                      ? <span className="text-green-600">Fully Active</span>
                      : stripeAccountStatus.account?.requirements?.currently_due?.length > 0
                      ? <span className="text-orange-600">Action Required</span>
                      : <span className="text-blue-600">Under Review</span>
                    }
                  </div>
                </div>
              </div>
            )}

            {/* Requirements Warning */}
            {stripeAccountStatus?.account?.requirements?.currently_due?.length > 0 && (
              <div className="flex items-start gap-2 p-3 bg-orange-50 dark:bg-orange-950/50 rounded-lg border border-orange-200 dark:border-orange-800">
                <AlertCircle className="w-5 h-5 text-orange-600 dark:text-orange-400 mt-0.5" />
                <div className="text-sm text-orange-700 dark:text-orange-300">
                  <strong>Action Required:</strong> Complete your account setup to enable payments. 
                  <Button 
                    variant="link"
                    className="p-0 h-auto ml-1 text-orange-700 underline"
                    onClick={() => handleStartOnboarding(stripeAccount.stripe_account_id)}
                  >
                    Complete now
                  </Button>
                </div>
              </div>
            )}
          </CardContent>
        )}
      </Card>

      {/* Payment Method Configuration */}
      <Card className={`bg-card border-card-border shadow-sm ${!canChangePaymentMethod ? 'opacity-75' : ''}`}>
        <CardHeader>
          <div>
            {/* Mobile: Badge on its own row, right-aligned, above title */}
            {!canChangePaymentMethod && (
              <div className="flex justify-end mb-2 sm:hidden">
                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-300">
                  <Lock className="w-3 h-3 mr-1" />
                  Complete Onboarding
                </Badge>
              </div>
            )}
            <CardTitle className="text-base sm:text-lg flex items-center gap-2">
              Payment Method
              {/* Desktop: Badge inline with title */}
              {!canChangePaymentMethod && (
                <Badge variant="outline" className="text-xs bg-amber-50 text-amber-700 border-amber-300 hidden sm:inline-flex">
                  <Lock className="w-3 h-3 mr-1" />
                  Complete Onboarding
                </Badge>
              )}
            </CardTitle>
            <CardDescription className="text-xs sm:text-sm">Choose how you want customers to pay for bookings</CardDescription>
            {!canChangePaymentMethod && (
              <div className="mt-2 flex items-center gap-2 p-2 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-800">
                <Lock className="w-4 h-4 text-amber-600 flex-shrink-0" />
                <p className="text-xs text-amber-800 dark:text-amber-300">
                  Complete your onboarding steps first to unlock payment method options. Currently locked to "Pay at Venue".
                </p>
              </div>
            )}
            {canChangePaymentMethod && !hasPaidPlan && (
              <div className="mt-2 flex items-center gap-2 p-2 bg-orange-50 dark:bg-orange-950/30 rounded-md border border-orange-200 dark:border-orange-800">
                <AlertCircle className="w-4 h-4 text-orange-600 flex-shrink-0" />
                <p className="text-xs text-orange-800 dark:text-orange-300">
                  Online payment options require a paid plan and Stripe account.
                </p>
              </div>
            )}
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <RadioGroup 
            value={paymentSettings.payment_method} 
            onValueChange={(value) => setPaymentSettings(prev => ({ ...prev, payment_method: value }))}
            disabled={!canChangePaymentMethod}
          >
            {/* Pay at Venue */}
            <div className="flex items-start space-x-3 p-3 sm:p-4 rounded-lg border-2 hover:bg-accent/50 transition-colors">
              <RadioGroupItem value="pay_at_venue" id="pay_at_venue" className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="pay_at_venue" className="text-sm sm:text-base font-semibold cursor-pointer">
                  Pay at Venue (Default)
                </Label>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Customers pay when they arrive. No online payment required. No Stripe connection needed.
                </p>
              </div>
            </div>

            {/* Deposit */}
            <div className={`flex items-start space-x-3 p-3 sm:p-4 rounded-lg border-2 hover:bg-accent/50 transition-colors ${(!isStripeConnected || !hasPaidPlan) && 'opacity-50'}`}>
              <RadioGroupItem value="deposit" id="deposit" disabled={!isStripeConnected || !hasPaidPlan} className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="deposit" className="text-sm sm:text-base font-semibold cursor-pointer flex items-center gap-2">
                  Deposit Required
                  {!isStripeConnected && <Badge variant="outline" className="text-xs">Requires Stripe</Badge>}
                  {!hasPaidPlan && <Badge variant="outline" className="text-xs bg-orange-100 text-orange-700 border-orange-300">Paid Plan</Badge>}
                </Label>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Customers pay a deposit online to secure their booking. Remaining balance paid at venue.
                </p>
                {paymentSettings.payment_method === 'deposit' && (
                  <div className="mt-4 flex items-center gap-3">
                    <div className="flex-1 max-w-xs">
                      <Label htmlFor="deposit_amount" className="text-sm">Deposit Amount (£)</Label>
                      <div className="flex items-center gap-2 mt-1">
                        <PoundSterling className="w-4 h-4 text-muted-foreground" />
                        <Input
                          id="deposit_amount"
                          type="number"
                          min="10"
                          step="1"
                          value={paymentSettings.deposit_amount}
                          onChange={(e) => setPaymentSettings(prev => ({ ...prev, deposit_amount: parseInt(e.target.value) }))}
                          className="flex-1"
                        />
                      </div>
                      <p className="text-xs text-muted-foreground mt-1">Minimum £10 required</p>
                    </div>
                  </div>
                )}
              </div>
            </div>

            {/* Full Payment */}
            <div className={`flex items-start space-x-3 p-3 sm:p-4 rounded-lg border-2 hover:bg-accent/50 transition-colors ${(!isStripeConnected || !hasPaidPlan) && 'opacity-50'}`}>
              <RadioGroupItem value="full_payment" id="full_payment" disabled={!isStripeConnected || !hasPaidPlan} className="mt-1" />
              <div className="flex-1">
                <Label htmlFor="full_payment" className="text-sm sm:text-base font-semibold cursor-pointer flex items-center gap-2">
                  Full Payment Online
                  {!isStripeConnected && <Badge variant="outline" className="text-xs">Requires Stripe</Badge>}
                  {!hasPaidPlan && <Badge variant="outline" className="text-xs bg-orange-100 text-orange-700 border-orange-300">Paid Plan</Badge>}
                </Label>
                <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                  Customers pay the full amount online when booking. No payment needed at venue.
                </p>
              </div>
            </div>
          </RadioGroup>
        </CardContent>
      </Card>

      {/* Transaction Stats */}
      <div className="grid grid-cols-1 md:grid-cols-5 gap-4">
        <Card className="bg-gradient-to-br from-emerald-50 to-teal-50 dark:from-emerald-950/20 dark:to-teal-950/20 border-emerald-200 dark:border-emerald-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-emerald-700 dark:text-emerald-300">
                  £{stats.totalRevenue.toFixed(2)}
                </div>
                <div className="text-sm text-emerald-600 dark:text-emerald-400">Total Revenue</div>
              </div>
              <div className="p-2 bg-emerald-100 dark:bg-emerald-900/30 rounded-lg">
                <TrendingUp className="w-6 h-6 text-emerald-600 dark:text-emerald-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-blue-50 to-indigo-50 dark:from-blue-950/20 dark:to-indigo-950/20 border-blue-200 dark:border-blue-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-700 dark:text-blue-300">
                  £{stats.netAmount.toFixed(2)}
                </div>
                <div className="text-sm text-blue-600 dark:text-blue-400">You Receive</div>
                <div className="text-xs text-blue-500 dark:text-blue-400/70">After all fees</div>
              </div>
              <div className="p-2 bg-blue-100 dark:bg-blue-900/30 rounded-lg">
                <PoundSterling className="w-6 h-6 text-blue-600 dark:text-blue-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 dark:from-orange-950/20 dark:to-amber-950/20 border-orange-200 dark:border-orange-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-700 dark:text-orange-300">
                  £{stats.totalPlatformFees.toFixed(2)}
                </div>
                <div className="text-sm text-orange-600 dark:text-orange-400">Reservet Fees</div>
                <div className="text-xs text-orange-500 dark:text-orange-400/70">1% platform fee</div>
              </div>
              <div className="p-2 bg-orange-100 dark:bg-orange-900/30 rounded-lg">
                <Percent className="w-6 h-6 text-orange-600 dark:text-orange-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-rose-50 to-pink-50 dark:from-rose-950/20 dark:to-pink-950/20 border-rose-200 dark:border-rose-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-rose-700 dark:text-rose-300">
                  £{stats.totalStripeFees.toFixed(2)}
                </div>
                <div className="text-sm text-rose-600 dark:text-rose-400">Stripe Fees</div>
                <div className="text-xs text-rose-500 dark:text-rose-400/70">Processing fees</div>
              </div>
              <div className="p-2 bg-rose-100 dark:bg-rose-900/30 rounded-lg">
                <CreditCard className="w-6 h-6 text-rose-600 dark:text-rose-400" />
              </div>
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-violet-50 to-purple-50 dark:from-violet-950/20 dark:to-purple-950/20 border-violet-200 dark:border-violet-800">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-violet-700 dark:text-violet-300">
                  {stats.transactionCount}
                </div>
                <div className="text-sm text-violet-600 dark:text-violet-400">Transactions</div>
              </div>
              <div className="p-2 bg-violet-100 dark:bg-violet-900/30 rounded-lg">
                <Calendar className="w-6 h-6 text-violet-600 dark:text-violet-400" />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Fee Breakdown Info */}
      <div className="flex items-start gap-2 p-2 sm:p-3 bg-muted/50 rounded-lg border">
        <AlertCircle className="w-4 h-4 sm:w-5 sm:h-5 text-muted-foreground mt-0.5 flex-shrink-0" />
        <div className="text-xs sm:text-sm text-muted-foreground">
          <strong>Fee Breakdown:</strong> Stripe charges standard processing fees (typically 1.5% + 20p per transaction in the UK). Reservet charges an additional 1% platform fee. Your net amount is the total revenue minus both fees.
        </div>
      </div>

      {/* Transaction History */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardHeader>
          <div className="flex flex-col gap-4">
            <div>
              <CardTitle className="text-base sm:text-lg">Transaction History</CardTitle>
              <CardDescription className="text-xs sm:text-sm">View and manage all payment transactions</CardDescription>
            </div>
            <div className="flex flex-wrap gap-2">
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="w-full sm:w-40 h-9 text-xs sm:text-sm">
                  <SelectValue placeholder="Status" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Statuses</SelectItem>
                  <SelectItem value="succeeded">Succeeded</SelectItem>
                  <SelectItem value="pending">Pending</SelectItem>
                  <SelectItem value="failed">Failed</SelectItem>
                  <SelectItem value="refunded">Refunded</SelectItem>
                </SelectContent>
              </Select>

              <Select value={periodFilter} onValueChange={setPeriodFilter}>
                <SelectTrigger className="w-full sm:w-40 h-9 text-xs sm:text-sm">
                  <SelectValue placeholder="Period" />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Time</SelectItem>
                  <SelectItem value="today">Today</SelectItem>
                  <SelectItem value="week">This Week</SelectItem>
                  <SelectItem value="month">This Month</SelectItem>
                </SelectContent>
              </Select>

              <Button variant="outline" className="w-full sm:w-auto h-9 text-xs sm:text-sm">
                <Download className="w-4 h-4 mr-1.5" />
                Export
              </Button>
            </div>
          </div>
        </CardHeader>

        <CardContent className="p-0">
          {filteredPayments.length > 0 ? (
            <>
              {/* Desktop Table View */}
              <div className="hidden lg:block overflow-x-auto">
                <Table>
                  <TableHeader>
                    <TableRow>
                      <TableHead className="whitespace-nowrap text-xs">Date</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Customer</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Service</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Type</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Amount</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Fees</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Net</TableHead>
                      <TableHead className="whitespace-nowrap text-xs">Status</TableHead>
                    </TableRow>
                  </TableHeader>
                  <TableBody>
                    {filteredPayments.map((payment) => (
                      <TableRow key={payment.id}>
                        <TableCell className="whitespace-nowrap text-xs">
                          {new Date(payment.created_at).toLocaleDateString()}
                        </TableCell>
                        <TableCell className="min-w-[150px]">
                          <div>
                            <div className="font-medium text-xs">
                              {payment.appointments?.customers?.full_name || 'N/A'}
                            </div>
                            <div className="text-xs text-muted-foreground truncate max-w-[150px]">
                              {payment.appointments?.customers?.email}
                            </div>
                          </div>
                        </TableCell>
                        <TableCell className="text-xs min-w-[120px]">
                          {payment.appointments?.services?.name || 'N/A'}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getKindColor(payment.kind)} text-xs whitespace-nowrap`}>
                            {payment.kind}
                          </Badge>
                        </TableCell>
                        <TableCell className="font-medium whitespace-nowrap text-xs">
                          £{payment.amount?.toFixed(2)}
                        </TableCell>
                        <TableCell className="text-orange-600 whitespace-nowrap text-xs">
                          -£{payment.platform_fee_amount?.toFixed(2)}
                        </TableCell>
                        <TableCell className="font-medium text-green-600 whitespace-nowrap text-xs">
                          £{payment.net_amount_to_business?.toFixed(2)}
                        </TableCell>
                        <TableCell>
                          <Badge className={`${getStatusColor(payment.status)} text-xs whitespace-nowrap`}>
                            {payment.status}
                          </Badge>
                        </TableCell>
                      </TableRow>
                    ))}
                  </TableBody>
                </Table>
              </div>

              {/* Mobile Card View */}
              <div className="lg:hidden space-y-3 p-4">
                {filteredPayments.map((payment) => (
                  <Card key={payment.id} className="border border-border">
                    <CardContent className="p-4 space-y-3">
                      {/* Header with status and type */}
                      <div className="flex items-start justify-between gap-2">
                        <div className="flex flex-wrap gap-2">
                          <Badge className={`${getStatusColor(payment.status)} text-xs`}>
                            {payment.status}
                          </Badge>
                          <Badge className={`${getKindColor(payment.kind)} text-xs`}>
                            {payment.kind}
                          </Badge>
                        </div>
                        <span className="text-xs text-muted-foreground whitespace-nowrap">
                          {new Date(payment.created_at).toLocaleDateString('en-GB', { 
                            day: '2-digit', 
                            month: 'short' 
                          })}
                        </span>
                      </div>

                      {/* Customer Info */}
                      <div>
                        <div className="text-sm font-medium">
                          {payment.appointments?.customers?.full_name || 'N/A'}
                        </div>
                        <div className="text-xs text-muted-foreground truncate">
                          {payment.appointments?.customers?.email}
                        </div>
                      </div>

                      {/* Service */}
                      <div className="text-xs text-muted-foreground">
                        {payment.appointments?.services?.name || 'N/A'}
                      </div>

                      {/* Amount Details */}
                      <div className="grid grid-cols-3 gap-2 pt-2 border-t">
                        <div>
                          <div className="text-xs text-muted-foreground">Amount</div>
                          <div className="text-sm font-semibold">
                            £{payment.amount?.toFixed(2)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Fees</div>
                          <div className="text-sm font-semibold text-orange-600">
                            -£{payment.platform_fee_amount?.toFixed(2)}
                          </div>
                        </div>
                        <div>
                          <div className="text-xs text-muted-foreground">Net</div>
                          <div className="text-sm font-semibold text-green-600">
                            £{payment.net_amount_to_business?.toFixed(2)}
                          </div>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                ))}
              </div>
            </>
          ) : (
            <div className="text-center py-8 px-4">
              <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-base sm:text-lg font-medium text-card-foreground mb-2">No payments found</h3>
              <p className="text-xs sm:text-sm text-muted-foreground">Your payment transactions will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Save Changes Dialog - Floating */}
      {showSaveDialog && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-3 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-900 dark:text-white font-semibold text-sm whitespace-nowrap">You have unsaved changes</h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">Save your changes</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  onClick={handleDiscardChanges}
                  disabled={saving}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 text-sm h-8 px-3 whitespace-nowrap"
                >
                  <X className="w-4 h-4 mr-1" />
                  Discard
                </Button>
                <Button
                  onClick={handleSaveSettings}
                  disabled={saving}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm h-8 px-3 whitespace-nowrap"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}

      {/* Disconnect Confirmation Dialog */}
      <AlertDialog open={showDisconnectDialog} onOpenChange={setShowDisconnectDialog}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Disconnect Stripe Account?</AlertDialogTitle>
            <AlertDialogDescription>
              This will remove your Stripe account connection. You won't be able to accept online payments until you reconnect a Stripe account.
              <br /><br />
              <strong>Note:</strong> This only removes the connection from your business portal. Your Stripe account itself will remain active and unchanged.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel disabled={disconnecting}>Cancel</AlertDialogCancel>
            <AlertDialogAction 
              onClick={handleDisconnectStripeAccount}
              disabled={disconnecting}
              className="bg-red-600 hover:bg-red-700"
            >
              {disconnecting ? "Disconnecting..." : "Disconnect"}
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}