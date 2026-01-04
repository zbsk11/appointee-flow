import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save, Bell, Clock, Shield, X, AlertCircle, Store, Trash2, Crown, Zap, CreditCard, Loader2, AlertTriangle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Badge } from "@/components/ui/badge";
import { AlertDialog, AlertDialogAction, AlertDialogCancel, AlertDialogContent, AlertDialogDescription, AlertDialogFooter, AlertDialogHeader, AlertDialogTitle, AlertDialogTrigger } from "@/components/ui/alert-dialog";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import OnboardingGuide from "@/components/portal/OnboardingGuide";
import { useOnboarding } from "@/hooks/useOnboarding";

export default function Settings() {
  const navigate = useNavigate();
  const { markStepComplete } = useOnboarding();
  const [business, setBusiness] = useState<any>(null);
  const [shop, setShop] = useState<any>(null);
  const [shopMembersCount, setShopMembersCount] = useState(0);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [closingShop, setClosingShop] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [openingBillingPortal, setOpeningBillingPortal] = useState(false);
  
  const [settings, setSettings] = useState({
    booking_notice_hours: 0,
    booking_notice_minutes: 60,
    cancel_deadline_hours: 24,
    cancel_deadline_minutes: 0,
    reschedule_deadline_hours: 0,
    reschedule_deadline_minutes: 0,
    deposit_required: false,
    deposit_amount: 10,
    booking_slot_min: 15,
    business_email_notifications: true,
    booking_window_type: 'rolling' as 'rolling' | 'slot_release',
    booking_window_days: 30,
    slot_release_frequency: 'weekly' as 'weekly' | 'monthly',
    slot_release_day: 1,
    slot_release_weeks: 4
  });

  const [originalSettings, setOriginalSettings] = useState({
    booking_notice_hours: 0,
    booking_notice_minutes: 60,
    cancel_deadline_hours: 24,
    cancel_deadline_minutes: 0,
    reschedule_deadline_hours: 0,
    reschedule_deadline_minutes: 0,
    deposit_required: false,
    deposit_amount: 10,
    booking_slot_min: 15,
    business_email_notifications: true,
    booking_window_type: 'rolling' as 'rolling' | 'slot_release',
    booking_window_days: 30,
    slot_release_frequency: 'weekly' as 'weekly' | 'monthly',
    slot_release_day: 1,
    slot_release_weeks: 4
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    loadData();
  }, []);

  // Detect unsaved changes
  useEffect(() => {
    const hasChanges = JSON.stringify(settings) !== JSON.stringify(originalSettings);
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  }, [settings, originalSettings]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);
      
      if (businessData) {
        const loadedSettings = {
          booking_notice_hours: (businessData as any).booking_notice_hours ?? Math.floor((businessData.booking_notice_min || 60) / 60),
          booking_notice_minutes: (businessData as any).booking_notice_minutes ?? ((businessData.booking_notice_min || 60) % 60),
          cancel_deadline_hours: (businessData as any).cancel_deadline_hours ?? Math.floor((businessData.cancel_deadline_min || 1440) / 60),
          cancel_deadline_minutes: (businessData as any).cancel_deadline_minutes ?? ((businessData.cancel_deadline_min || 1440) % 60),
          reschedule_deadline_hours: (businessData as any).reschedule_deadline_hours ?? Math.floor((businessData.reschedule_deadline_min || 0) / 60),
          reschedule_deadline_minutes: (businessData as any).reschedule_deadline_minutes ?? ((businessData.reschedule_deadline_min || 0) % 60),
          deposit_required: businessData.deposit_required || false,
          deposit_amount: (businessData as any).deposit_amount || 10,
          booking_slot_min: businessData.booking_slot_min || 15,
          business_email_notifications: (businessData as any).business_email_notifications ?? true,
          booking_window_type: ((businessData as any).booking_window_type || 'rolling') as 'rolling' | 'slot_release',
          booking_window_days: (businessData as any).booking_window_days ?? 30,
          slot_release_frequency: ((businessData as any).slot_release_frequency || 'weekly') as 'weekly' | 'monthly',
          slot_release_day: (businessData as any).slot_release_day ?? 1,
          slot_release_weeks: (businessData as any).slot_release_weeks ?? 4
        };
        setSettings(loadedSettings);
        setOriginalSettings(loadedSettings);

        // Check if business owns a shop
        const { data: ownedShop, error: shopError } = await supabase
          .from('shops')
          .select('*')
          .eq('owner_business_id', businessData.id)
          .single();

        if (!shopError && ownedShop) {
          setShop(ownedShop);

          // Count shop members (excluding the owner)
          const { count } = await supabase
            .from('shop_members')
            .select('*', { count: 'exact', head: true })
            .eq('shop_id', ownedShop.id)
            .neq('business_id', businessData.id);

          setShopMembersCount(count || 0);
        }
      }
    } catch (error) {
      console.error('Error loading settings:', error);
      toast.error("Failed to load settings");
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      // Calculate total minutes from hours and minutes for backward compatibility
      const updateData = {
        ...settings,
        booking_notice_min: (settings.booking_notice_hours * 60) + settings.booking_notice_minutes,
        cancel_deadline_min: (settings.cancel_deadline_hours * 60) + settings.cancel_deadline_minutes,
        reschedule_deadline_min: (settings.reschedule_deadline_hours * 60) + settings.reschedule_deadline_minutes
      };

      const { error } = await supabase
        .from('businesses')
        .update(updateData)
        .eq('id', business.id);

      if (error) throw error;
      
      setOriginalSettings(settings);
      setShowSaveDialog(false);
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setSettings(originalSettings);
    setShowSaveDialog(false);
    toast.info("Changes discarded");
  };

  const updateSetting = (key: string, value: any) => {
    setSettings(prev => ({ ...prev, [key]: value }));
  };

  const handleCloseShop = async () => {
    if (!shop) return;

    setClosingShop(true);
    try {
      // Delete the shop - cascade deletes will handle shop_members, shop_locations, shop_images, etc.
      const { error } = await supabase
        .from('shops')
        .delete()
        .eq('id', shop.id);

      if (error) throw error;

      toast.success("Shop closed successfully");
      setDeleteDialogOpen(false);
      setShop(null);
      setShopMembersCount(0);
      
      // Reload data to reflect changes
      await loadData();
    } catch (error: any) {
      console.error('Error closing shop:', error);
      toast.error(error.message || "Failed to close shop");
    } finally {
      setClosingShop(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Determine plan tier and billing status
  const isPremium = business?.subscription_plan?.toLowerCase().includes("premium");
  const isStandard = business?.subscription_plan?.toLowerCase().includes("standard") || business?.subscription_plan?.toLowerCase().includes("advanced");
  const hasBillingIssue = business?.subscription_status === 'past_due' || business?.subscription_status === 'incomplete';

  const openBillingPortal = async () => {
    setOpeningBillingPortal(true);
    try {
      const { data, error } = await supabase.functions.invoke('create-billing-portal-session', {
        body: { returnUrl: `${window.location.origin}/portal/settings` }
      });

      if (error) throw error;

      if (data?.url) {
        window.location.href = data.url;
      } else {
        throw new Error("No portal URL returned");
      }
    } catch (error: any) {
      console.error('Error opening billing portal:', error);
      toast.error(error.message || "Failed to open billing portal. Please try again.");
    } finally {
      setOpeningBillingPortal(false);
    }
  };
  
  // Plan colors and icons
  const planIcon = isPremium ? Crown : isStandard ? Zap : Crown;
  const planIconColor = isPremium 
    ? "text-purple-600 dark:text-purple-400" 
    : isStandard 
    ? "text-orange-600 dark:text-orange-400" 
    : "text-purple-600 dark:text-purple-400";
  const planCardBg = isPremium
    ? "bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20 border-purple-200 dark:border-purple-700"
    : isStandard
    ? "bg-gradient-to-br from-orange-50 to-orange-100 dark:from-orange-950/20 dark:to-orange-900/20 border-orange-200 dark:border-orange-700"
    : "bg-gradient-to-br from-purple-50 to-purple-100 dark:from-purple-950/20 dark:to-purple-900/20 border-purple-200 dark:border-purple-700";
  const planBorderColor = isPremium
    ? "border-purple-300 dark:border-purple-700"
    : isStandard
    ? "border-orange-300 dark:border-orange-700"
    : "border-purple-300 dark:border-purple-700";
  const planBgHover = isPremium
    ? "hover:bg-purple-50 dark:hover:bg-purple-950/30"
    : isStandard
    ? "hover:bg-orange-50 dark:hover:bg-orange-950/30"
    : "hover:bg-purple-50 dark:hover:bg-purple-950/30";
  const PlanIcon = planIcon;

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-w-7xl mx-auto">
      {/* Onboarding Guide */}
      <div data-onboarding="confirm-settings">
        <OnboardingGuide 
          stepId="booking-settings" 
          showConfirmButton 
          confirmButtonText="Confirm Settings"
        >
          <p>Review your booking settings below: minimum notice period, time slot intervals, and cancellation/reschedule deadlines. These are set to sensible defaults. Adjust if needed, then confirm to proceed.</p>
        </OnboardingGuide>
      </div>

      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-primary">Settings</h1>
          <p className="text-xs md:text-sm text-muted-foreground">Configure your business preferences and policies</p>
        </div>
      </div>

      {/* Booking Settings */}
      <Card className="bg-gradient-to-br from-blue-50/50 to-indigo-50/50 dark:from-blue-950/10 dark:to-indigo-950/10 border-blue-100 dark:border-blue-900/30">
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <Clock className="w-4 h-4 md:w-5 md:h-5 text-blue-600 dark:text-blue-400" />
            <span>Booking Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <Label className="text-xs md:text-sm">Minimum Booking Notice</Label>
              <p className="text-[10px] md:text-xs text-muted-foreground">
                Set how far in advance customers must book an appointment. This prevents last-minute bookings.
              </p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.booking_notice_hours}
                      onChange={(e) => updateSetting("booking_notice_hours", parseInt(e.target.value) || 0)}
                      min="0"
                      className="h-9 pr-14"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">hours</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.booking_notice_minutes}
                      onChange={(e) => updateSetting("booking_notice_minutes", parseInt(e.target.value) || 0)}
                      min="0"
                      max="59"
                      className="h-9 pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">mins</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="booking_slot_min" className="text-xs md:text-sm">Booking Time Slot</Label>
              <p className="text-[10px] md:text-xs text-muted-foreground">
                Choose the time intervals shown in your booking calendar for available slots.
              </p>
              <Select 
                value={settings.booking_slot_min.toString()} 
                onValueChange={(value) => updateSetting("booking_slot_min", parseInt(value))}
              >
                <SelectTrigger className="h-9">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="45">45 minutes</SelectItem>
                  <SelectItem value="60">1 hour</SelectItem>
                  <SelectItem value="120">2 hours</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div className="space-y-2">
              <Label className="text-xs md:text-sm">Cancellation Deadline</Label>
              <p className="text-[10px] md:text-xs text-muted-foreground">
                Set the minimum time before an appointment that customers can cancel without penalty.
              </p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.cancel_deadline_hours}
                      onChange={(e) => updateSetting("cancel_deadline_hours", parseInt(e.target.value) || 0)}
                      min="0"
                      className="h-9 pr-14"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">hours</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.cancel_deadline_minutes}
                      onChange={(e) => updateSetting("cancel_deadline_minutes", parseInt(e.target.value) || 0)}
                      min="0"
                      max="59"
                      className="h-9 pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">mins</span>
                  </div>
                </div>
              </div>
            </div>

            <div className="space-y-2">
              <Label className="text-xs md:text-sm">Reschedule Deadline</Label>
              <p className="text-[10px] md:text-xs text-muted-foreground">
                Set the minimum time before an appointment that customers can request to reschedule.
              </p>
              <div className="flex gap-2">
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.reschedule_deadline_hours}
                      onChange={(e) => updateSetting("reschedule_deadline_hours", parseInt(e.target.value) || 0)}
                      min="0"
                      className="h-9 pr-14"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">hours</span>
                  </div>
                </div>
                <div className="flex-1">
                  <div className="relative">
                    <Input
                      type="number"
                      value={settings.reschedule_deadline_minutes}
                      onChange={(e) => updateSetting("reschedule_deadline_minutes", parseInt(e.target.value) || 0)}
                      min="0"
                      max="59"
                      className="h-9 pr-12"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">mins</span>
                  </div>
                </div>
              </div>
            </div>
          </div>

          {/* Booking Window Section */}
          <div className="border-t border-border pt-4 md:pt-6 space-y-4">
            <div>
              <Label className="text-xs md:text-sm font-medium">Advance Booking Window</Label>
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                Control how far in advance customers can book appointments. Choose between a rolling window (always X days ahead) or scheduled slot releases.
              </p>
            </div>

            <div className="flex flex-col sm:flex-row gap-3">
              <button
                type="button"
                onClick={() => updateSetting("booking_window_type", "rolling")}
                className={`flex-1 p-3 rounded-lg border-2 text-left transition-all ${
                  settings.booking_window_type === 'rolling'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className="font-medium text-xs md:text-sm">Rolling Window</div>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                  Customers can always book up to X days in advance
                </p>
              </button>
              <button
                type="button"
                onClick={() => updateSetting("booking_window_type", "slot_release")}
                className={`flex-1 p-3 rounded-lg border-2 text-left transition-all ${
                  settings.booking_window_type === 'slot_release'
                    ? 'border-primary bg-primary/5'
                    : 'border-border hover:border-muted-foreground/30'
                }`}
              >
                <div className="font-medium text-xs md:text-sm">Scheduled Release</div>
                <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                  New slots open on a specific day each week/month
                </p>
              </button>
            </div>

            {settings.booking_window_type === 'rolling' ? (
              <div className="bg-muted/30 rounded-lg p-4 space-y-3">
                <Label className="text-xs md:text-sm">Maximum Days in Advance</Label>
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  Customers can book appointments up to this many days from today.
                </p>
                <div className="relative w-32">
                  <Input
                    type="number"
                    value={settings.booking_window_days}
                    onChange={(e) => updateSetting("booking_window_days", Math.min(90, Math.max(1, parseInt(e.target.value) || 1)))}
                    min="1"
                    max="90"
                    className="h-9 pr-12"
                  />
                  <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">days</span>
                </div>
              </div>
            ) : (
              <div className="bg-muted/30 rounded-lg p-4 space-y-4">
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm">Release Frequency</Label>
                    <p className="text-[10px] md:text-xs text-muted-foreground">
                      How often new slots become available.
                    </p>
                    <Select
                      value={settings.slot_release_frequency}
                      onValueChange={(value: 'weekly' | 'monthly') => {
                        updateSetting("slot_release_frequency", value);
                        // Reset day to valid value when switching
                        if (value === 'weekly' && settings.slot_release_day > 6) {
                          updateSetting("slot_release_day", 1);
                        }
                      }}
                    >
                      <SelectTrigger className="h-9">
                        <SelectValue />
                      </SelectTrigger>
                      <SelectContent>
                        <SelectItem value="weekly">Weekly</SelectItem>
                        <SelectItem value="monthly">Monthly</SelectItem>
                      </SelectContent>
                    </Select>
                  </div>

                  <div className="space-y-2">
                    <Label className="text-xs md:text-sm">
                      {settings.slot_release_frequency === 'weekly' ? 'Release Day' : 'Release Date'}
                    </Label>
                    <p className="text-[10px] md:text-xs text-muted-foreground">
                      {settings.slot_release_frequency === 'weekly' 
                        ? 'Which day of the week slots are released.' 
                        : 'Which day of the month slots are released.'}
                    </p>
                    {settings.slot_release_frequency === 'weekly' ? (
                      <Select
                        value={settings.slot_release_day.toString()}
                        onValueChange={(value) => updateSetting("slot_release_day", parseInt(value))}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          <SelectItem value="0">Sunday</SelectItem>
                          <SelectItem value="1">Monday</SelectItem>
                          <SelectItem value="2">Tuesday</SelectItem>
                          <SelectItem value="3">Wednesday</SelectItem>
                          <SelectItem value="4">Thursday</SelectItem>
                          <SelectItem value="5">Friday</SelectItem>
                          <SelectItem value="6">Saturday</SelectItem>
                        </SelectContent>
                      </Select>
                    ) : (
                      <Select
                        value={settings.slot_release_day.toString()}
                        onValueChange={(value) => updateSetting("slot_release_day", parseInt(value))}
                      >
                        <SelectTrigger className="h-9">
                          <SelectValue />
                        </SelectTrigger>
                        <SelectContent>
                          {Array.from({ length: 28 }, (_, i) => (
                            <SelectItem key={i + 1} value={(i + 1).toString()}>
                              {i + 1}{i === 0 ? 'st' : i === 1 ? 'nd' : i === 2 ? 'rd' : 'th'}
                            </SelectItem>
                          ))}
                        </SelectContent>
                      </Select>
                    )}
                  </div>
                </div>

                <div className="space-y-2">
                  <Label className="text-xs md:text-sm">Weeks to Release</Label>
                  <p className="text-[10px] md:text-xs text-muted-foreground">
                    How many weeks of availability to open when slots are released.
                  </p>
                  <div className="relative w-32">
                    <Input
                      type="number"
                      value={settings.slot_release_weeks}
                      onChange={(e) => updateSetting("slot_release_weeks", Math.min(12, Math.max(1, parseInt(e.target.value) || 1)))}
                      min="1"
                      max="12"
                      className="h-9 pr-14"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground pointer-events-none">weeks</span>
                  </div>
                </div>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/10 dark:to-teal-950/10 border-emerald-100 dark:border-emerald-900/30">
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <Bell className="w-4 h-4 md:w-5 md:h-5 text-emerald-600 dark:text-emerald-400" />
            <span>Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4 px-4 md:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Business Email Notifications</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Receive email alerts when customers book appointments
              </p>
            </div>
            <Switch 
              checked={settings.business_email_notifications}
              onCheckedChange={(checked) => updateSetting("business_email_notifications", checked)}
            />
          </div>

          <div className="flex items-center justify-between gap-4 opacity-50">
            <div className="space-y-0.5 flex-1 min-w-0">
              <div className="flex items-center gap-2">
                <Label className="text-xs md:text-sm">SMS Notifications</Label>
                <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-300">Coming Soon</Badge>
              </div>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Receive SMS alerts for urgent updates
              </p>
            </div>
            <Switch disabled />
          </div>

          <div className="flex items-center justify-between gap-4 opacity-60 cursor-not-allowed">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Customer Email Notifications</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Customers always receive booking confirmations and reminders
              </p>
            </div>
            <Switch checked disabled />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <Shield className="w-4 h-4 md:w-5 md:h-5" />
            <span>Security</span>
            <Badge variant="outline" className="text-[10px] bg-amber-50 text-amber-700 border-amber-300">Coming Soon</Badge>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4 px-4 md:px-6">
          <div className="flex items-center justify-between gap-4 opacity-50">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Two-Factor Authentication</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Button variant="outline" size="sm" className="h-8 text-xs whitespace-nowrap" disabled>
              Enable 2FA
            </Button>
          </div>

          <div className="flex items-center justify-between gap-4 opacity-50">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Data Export</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Download a copy of your business data
              </p>
            </div>
            <Button variant="outline" size="sm" className="h-8 text-xs whitespace-nowrap" disabled>
              Request Export
            </Button>
          </div>
        </CardContent>
      </Card>

      {/* Close Shop Section */}
      {shop && (
        <Card className="bg-gradient-to-br from-red-50/50 to-orange-50/50 dark:from-red-950/10 dark:to-orange-950/10 border-red-200 dark:border-red-900/30">
          <CardHeader className="px-4 md:px-6 pb-3">
            <CardTitle className="flex items-center space-x-2 text-base md:text-lg text-red-600 dark:text-red-400">
              <Store className="w-4 h-4 md:w-5 md:h-5" />
              <span>Danger Zone</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3 md:space-y-4 px-4 md:px-6">
            <div className="flex items-center justify-between gap-4">
              <div className="space-y-0.5 flex-1 min-w-0">
                <Label className="text-xs md:text-sm text-red-700 dark:text-red-400">Close Shop</Label>
                <p className="text-[10px] md:text-sm text-red-600 dark:text-red-400">
                  Permanently delete your shop "{shop.name}". This action cannot be undone.
                </p>
                {shopMembersCount > 0 && (
                  <div className="flex items-center gap-2 mt-2 p-2 bg-red-100 dark:bg-red-950/30 rounded-md border border-red-200 dark:border-red-900">
                    <AlertCircle className="w-4 h-4 text-red-600 dark:text-red-400 flex-shrink-0" />
                    <p className="text-[10px] md:text-xs text-red-700 dark:text-red-400">
                      {shopMembersCount} {shopMembersCount === 1 ? 'member' : 'members'} will be removed from this shop
                    </p>
                  </div>
                )}
              </div>
              <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
                <AlertDialogTrigger asChild>
                  <Button 
                    variant="destructive" 
                    size="sm" 
                    className="h-8 text-xs whitespace-nowrap"
                  >
                    <Trash2 className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                    Close Shop
                  </Button>
                </AlertDialogTrigger>
                <AlertDialogContent>
                  <AlertDialogHeader>
                    <AlertDialogTitle className="flex items-center gap-2">
                      <AlertCircle className="w-5 h-5 text-red-600" />
                      Close Shop - Are you absolutely sure?
                    </AlertDialogTitle>
                    <AlertDialogDescription className="space-y-3">
                      <p>
                        This action cannot be undone. This will permanently delete your shop <strong>"{shop.name}"</strong> and all associated data.
                      </p>
                      {shopMembersCount > 0 && (
                        <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-md border border-red-200 dark:border-red-900">
                          <p className="text-sm font-semibold text-red-900 dark:text-red-300 mb-1">
                            Warning: Shop Members Will Be Removed
                          </p>
                          <p className="text-xs text-red-700 dark:text-red-400">
                            <strong>{shopMembersCount}</strong> {shopMembersCount === 1 ? 'member' : 'members'} will be removed from this shop. They will lose access to this shop immediately.
                          </p>
                        </div>
                      )}
                      <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-900">
                        <p className="text-xs text-amber-900 dark:text-amber-300">
                          After closing the shop, you will be able to create a new shop if you have an active premium subscription.
                        </p>
                      </div>
                    </AlertDialogDescription>
                  </AlertDialogHeader>
                  <AlertDialogFooter>
                    <AlertDialogCancel disabled={closingShop}>Cancel</AlertDialogCancel>
                    <AlertDialogAction
                      onClick={handleCloseShop}
                      disabled={closingShop}
                      className="bg-red-600 hover:bg-red-700"
                    >
                      {closingShop ? (
                        <>
                          <span className="animate-spin mr-2">⏳</span>
                          Closing...
                        </>
                      ) : (
                        <>
                          <Trash2 className="w-4 h-4 mr-2" />
                          Yes, Close Shop
                        </>
                      )}
                    </AlertDialogAction>
                  </AlertDialogFooter>
                </AlertDialogContent>
              </AlertDialog>
            </div>
          </CardContent>
        </Card>
      )}

      {/* Manage Plan Section */}
      <Card className={planCardBg}>
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <PlanIcon className={`w-4 h-4 md:w-5 md:h-5 ${planIconColor}`} />
            <span>Subscription</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4 px-4 md:px-6">
          {/* Billing Issue Warning */}
          {isPremium && hasBillingIssue && (
            <div className="flex items-start gap-3 p-3 bg-red-50 dark:bg-red-950/30 border border-red-200 dark:border-red-800 rounded-lg">
              <AlertTriangle className="w-5 h-5 text-red-600 dark:text-red-400 flex-shrink-0 mt-0.5" />
              <div className="flex-1 min-w-0">
                <p className="text-sm font-semibold text-red-700 dark:text-red-300">Payment Issue</p>
                <p className="text-xs text-red-600 dark:text-red-400">
                  Your last payment failed. Please update your payment details to avoid service interruption.
                </p>
              </div>
              <Button 
                variant="outline" 
                size="sm" 
                onClick={openBillingPortal}
                disabled={openingBillingPortal}
                className="h-8 text-xs whitespace-nowrap border-red-300 text-red-600 hover:bg-red-100 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-950/50"
              >
                {openingBillingPortal ? (
                  <Loader2 className="w-3 h-3 animate-spin" />
                ) : (
                  "Update Payment"
                )}
              </Button>
            </div>
          )}

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Manage Your Plan</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                View your current plan, upgrade, or manage your subscription
              </p>
            </div>
            <Button 
              variant="outline" 
              size="sm" 
              className={`h-8 text-xs whitespace-nowrap ${planBorderColor} ${planBgHover}`}
              onClick={() => navigate("/portal/upgrade")}
            >
              <PlanIcon className="w-3 h-3 md:w-4 md:h-4 mr-1" />
              Manage Plan
            </Button>
          </div>
          
          {(isPremium || isStandard) && business?.stripe_customer_id && (
            <>
              <div className="border-t pt-3 mt-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <Label className="text-xs md:text-sm">Billing & Payments</Label>
                    <p className="text-[10px] md:text-sm text-muted-foreground">
                      Update payment method, view invoices, and manage billing
                    </p>
                  </div>
                  <Button 
                    variant="outline" 
                    size="sm" 
                    onClick={openBillingPortal}
                    disabled={openingBillingPortal}
                    className={`h-8 text-xs whitespace-nowrap ${planBorderColor} ${planBgHover}`}
                  >
                    {openingBillingPortal ? (
                      <Loader2 className="w-3 h-3 mr-1 animate-spin" />
                    ) : (
                      <CreditCard className="w-3 h-3 md:w-4 md:h-4 mr-1" />
                    )}
                    Manage Billing
                  </Button>
                </div>
              </div>
            </>
          )}
          
          {(isPremium || isStandard) && business?.stripe_subscription_id && (
            <>
              <div className="border-t pt-3 mt-3">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <Label className="text-xs md:text-sm text-red-700 dark:text-red-400">Cancel Subscription</Label>
                    <p className="text-[10px] md:text-sm text-red-600 dark:text-red-400">
                      End your subscription and downgrade to the free plan
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button 
                        variant="outline" 
                        size="sm" 
                        className="h-8 text-xs whitespace-nowrap border-red-300 text-red-600 hover:bg-red-50 hover:text-red-700 dark:border-red-700 dark:text-red-400 dark:hover:bg-red-950/30"
                      >
                        Cancel Plan
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle className="flex items-center gap-2">
                          <AlertCircle className="w-5 h-5 text-red-600" />
                          Cancel Subscription - Are you sure?
                        </AlertDialogTitle>
                        <AlertDialogDescription className="space-y-3">
                          <p>
                            You are about to cancel your <strong>{isPremium ? 'Premium' : 'Standard'}</strong> subscription. This action will:
                          </p>
                          <div className="p-3 bg-red-50 dark:bg-red-950/30 rounded-md border border-red-200 dark:border-red-900 space-y-2">
                            {shop && (
                              <div className="flex items-start gap-2">
                                <X className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                                <p className="text-sm text-red-900 dark:text-red-300">
                                  <strong>Remove you from your shop:</strong> You will be removed from "{shop.name}" and lose all shop access.
                                </p>
                              </div>
                            )}
                            <div className="flex items-start gap-2">
                              <X className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-red-900 dark:text-red-300">
                                <strong>Disable Smart Pricing:</strong> All your dynamic pricing rules will be deactivated.
                              </p>
                            </div>
                            <div className="flex items-start gap-2">
                              <X className="w-4 h-4 text-red-600 mt-0.5 flex-shrink-0" />
                              <p className="text-sm text-red-900 dark:text-red-300">
                                <strong>Lose Premium features:</strong> Access to advanced features will be removed.
                              </p>
                            </div>
                          </div>
                          <div className="p-3 bg-amber-50 dark:bg-amber-950/30 rounded-md border border-amber-200 dark:border-amber-900">
                            <p className="text-xs text-amber-900 dark:text-amber-300">
                              You can resubscribe at any time to regain access to premium features, but your previous settings may not be restored.
                            </p>
                          </div>
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel>Go Back</AlertDialogCancel>
                        <AlertDialogAction
                          onClick={async () => {
                            try {
                              const { error } = await supabase.functions.invoke('cancel-stripe-subscription', {
                                body: { subscriptionId: business.stripe_subscription_id }
                              });
                              
                              if (error) throw error;
                              
                              toast.success("Subscription canceled successfully");
                              setTimeout(() => window.location.reload(), 1500);
                            } catch (error: any) {
                              console.error('Error canceling subscription:', error);
                              toast.error(error.message || "Failed to cancel subscription");
                            }
                          }}
                          className="bg-red-600 hover:bg-red-700"
                        >
                          Yes, Cancel Subscription
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </div>
            </>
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
                  onClick={handleSave}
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
    </div>
  );
}