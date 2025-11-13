import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save, Bell, Clock, CreditCard, Shield, X, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Settings() {
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [settings, setSettings] = useState({
    booking_notice_min: 60,
    cancel_deadline_min: 1440,
    reschedule_deadline_min: 0,
    deposit_required: false,
    deposit_amount: 10,
    booking_slot_min: 15
  });

  const [originalSettings, setOriginalSettings] = useState({
    booking_notice_min: 60,
    cancel_deadline_min: 1440,
    reschedule_deadline_min: 0,
    deposit_required: false,
    deposit_amount: 10,
    booking_slot_min: 15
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
          booking_notice_min: businessData.booking_notice_min || 60,
          cancel_deadline_min: businessData.cancel_deadline_min || 1440,
          reschedule_deadline_min: businessData.reschedule_deadline_min || 0,
          deposit_required: businessData.deposit_required || false,
          deposit_amount: (businessData as any).deposit_amount || 10,
          booking_slot_min: businessData.booking_slot_min || 15
        };
        setSettings(loadedSettings);
        setOriginalSettings(loadedSettings);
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
      const { error } = await supabase
        .from('businesses')
        .update(settings)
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

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-w-7xl mx-auto">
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
            <div>
              <Label htmlFor="booking_notice_min" className="text-xs md:text-sm">Minimum Booking Notice (minutes)</Label>
              <Input
                id="booking_notice_min"
                type="number"
                value={settings.booking_notice_min}
                onChange={(e) => updateSetting("booking_notice_min", parseInt(e.target.value))}
                min="0"
                className="h-9"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                How far in advance customers must book
              </p>
            </div>

            <div>
              <Label htmlFor="booking_slot_min" className="text-xs md:text-sm">Booking Time Slot (minutes)</Label>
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
                  <SelectItem value="60">60 minutes</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                Time intervals for booking slots
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            <div>
              <Label htmlFor="cancel_deadline_min" className="text-xs md:text-sm">Cancellation Deadline (minutes)</Label>
              <Input
                id="cancel_deadline_min"
                type="number"
                value={settings.cancel_deadline_min}
                onChange={(e) => updateSetting("cancel_deadline_min", parseInt(e.target.value))}
                min="0"
                className="h-9"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                How far in advance customers can cancel
              </p>
            </div>

            <div>
              <Label htmlFor="reschedule_deadline_min" className="text-xs md:text-sm">Reschedule Deadline (minutes)</Label>
              <Input
                id="reschedule_deadline_min"
                type="number"
                value={settings.reschedule_deadline_min}
                onChange={(e) => updateSetting("reschedule_deadline_min", parseInt(e.target.value))}
                min="0"
                className="h-9"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                How far in advance customers can reschedule
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <CreditCard className="w-4 h-4 md:w-5 md:h-5" />
            <span>Payment Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5 flex-1">
              <Label className="text-xs md:text-sm">Require Deposit</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Require customers to pay a deposit when booking
              </p>
            </div>
            <Switch
              checked={settings.deposit_required}
              onCheckedChange={(checked) => updateSetting("deposit_required", checked)}
            />
          </div>

          {settings.deposit_required && (
            <div>
              <Label htmlFor="deposit_amount" className="text-xs md:text-sm">Deposit Amount (£)</Label>
              <Input
                id="deposit_amount"
                type="number"
                value={settings.deposit_amount}
                onChange={(e) => updateSetting("deposit_amount", parseFloat(e.target.value))}
                min="10"
                step="1"
                className="h-9"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground mt-1">
                Fixed deposit amount in GBP (minimum £10)
              </p>
            </div>
          )}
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
              <Label className="text-xs md:text-sm">Email Notifications</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Receive email alerts for new bookings and changes
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">SMS Notifications</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Receive SMS alerts for urgent updates
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Customer Reminders</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Send automatic reminder emails to customers
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-4 md:px-6 pb-3">
          <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
            <Shield className="w-4 h-4 md:w-5 md:h-5" />
            <span>Security</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-3 md:space-y-4 px-4 md:px-6">
          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Two-Factor Authentication</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Button variant="outline" size="sm" className="h-8 text-xs whitespace-nowrap">
              Enable 2FA
            </Button>
          </div>

          <div className="flex items-center justify-between gap-4">
            <div className="space-y-0.5 flex-1 min-w-0">
              <Label className="text-xs md:text-sm">Data Export</Label>
              <p className="text-[10px] md:text-sm text-muted-foreground">
                Download a copy of your business data
              </p>
            </div>
            <Button variant="outline" size="sm" className="h-8 text-xs whitespace-nowrap">
              Request Export
            </Button>
          </div>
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