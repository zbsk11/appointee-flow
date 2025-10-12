import { useState, useEffect } from "react";
import { Settings as SettingsIcon, Save, Bell, Clock, CreditCard, Shield } from "lucide-react";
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

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);
      
      if (businessData) {
        setSettings({
          booking_notice_min: businessData.booking_notice_min || 60,
          cancel_deadline_min: businessData.cancel_deadline_min || 1440,
          reschedule_deadline_min: businessData.reschedule_deadline_min || 0,
          deposit_required: businessData.deposit_required || false,
          deposit_amount: (businessData as any).deposit_amount || 10,
          booking_slot_min: businessData.booking_slot_min || 15
        });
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
      
      toast.success("Settings saved successfully");
    } catch (error) {
      console.error('Error saving settings:', error);
      toast.error("Failed to save settings");
    } finally {
      setSaving(false);
    }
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
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">Settings</h1>
          <p className="text-muted-foreground">Configure your business preferences and policies</p>
        </div>
        <Button 
          onClick={handleSave} 
          disabled={saving}
          className="bg-primary text-primary-foreground"
        >
          <Save className="w-4 h-4 mr-2" />
          {saving ? "Saving..." : "Save Settings"}
        </Button>
      </div>

      {/* Booking Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-0 md:px-6">
          <CardTitle className="flex items-center space-x-2">
            <Clock className="w-5 h-5" />
            <span>Booking Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 px-0 md:px-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="booking_notice_min">Minimum Booking Notice (minutes)</Label>
              <Input
                id="booking_notice_min"
                type="number"
                value={settings.booking_notice_min}
                onChange={(e) => updateSetting("booking_notice_min", parseInt(e.target.value))}
                min="0"
              />
              <p className="text-xs text-muted-foreground mt-1">
                How far in advance customers must book
              </p>
            </div>

            <div>
              <Label htmlFor="booking_slot_min">Booking Time Slot (minutes)</Label>
              <Select 
                value={settings.booking_slot_min.toString()} 
                onValueChange={(value) => updateSetting("booking_slot_min", parseInt(value))}
              >
                <SelectTrigger>
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="15">15 minutes</SelectItem>
                  <SelectItem value="30">30 minutes</SelectItem>
                  <SelectItem value="60">60 minutes</SelectItem>
                </SelectContent>
              </Select>
              <p className="text-xs text-muted-foreground mt-1">
                Time intervals for booking slots
              </p>
            </div>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div>
              <Label htmlFor="cancel_deadline_min">Cancellation Deadline (minutes)</Label>
              <Input
                id="cancel_deadline_min"
                type="number"
                value={settings.cancel_deadline_min}
                onChange={(e) => updateSetting("cancel_deadline_min", parseInt(e.target.value))}
                min="0"
              />
              <p className="text-xs text-muted-foreground mt-1">
                How far in advance customers can cancel
              </p>
            </div>

            <div>
              <Label htmlFor="reschedule_deadline_min">Reschedule Deadline (minutes)</Label>
              <Input
                id="reschedule_deadline_min"
                type="number"
                value={settings.reschedule_deadline_min}
                onChange={(e) => updateSetting("reschedule_deadline_min", parseInt(e.target.value))}
                min="0"
              />
              <p className="text-xs text-muted-foreground mt-1">
                How far in advance customers can reschedule
              </p>
            </div>
          </div>
        </CardContent>
      </Card>

      {/* Payment Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-0 md:px-6">
          <CardTitle className="flex items-center space-x-2">
            <CreditCard className="w-5 h-5" />
            <span>Payment Settings</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 px-0 md:px-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Require Deposit</Label>
              <p className="text-sm text-muted-foreground">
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
              <Label htmlFor="deposit_amount">Deposit Amount (£)</Label>
              <Input
                id="deposit_amount"
                type="number"
                value={settings.deposit_amount}
                onChange={(e) => updateSetting("deposit_amount", parseFloat(e.target.value))}
                min="10"
                step="1"
              />
              <p className="text-xs text-muted-foreground mt-1">
                Fixed deposit amount in GBP (minimum £10)
              </p>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Notification Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-0 md:px-6">
          <CardTitle className="flex items-center space-x-2">
            <Bell className="w-5 h-5" />
            <span>Notifications</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-0 md:px-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Email Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive email alerts for new bookings and changes
              </p>
            </div>
            <Switch defaultChecked />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>SMS Notifications</Label>
              <p className="text-sm text-muted-foreground">
                Receive SMS alerts for urgent updates
              </p>
            </div>
            <Switch />
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Customer Reminders</Label>
              <p className="text-sm text-muted-foreground">
                Send automatic reminder emails to customers
              </p>
            </div>
            <Switch defaultChecked />
          </div>
        </CardContent>
      </Card>

      {/* Security Settings */}
      <Card className="border-0 shadow-none">
        <CardHeader className="px-0 md:px-6">
          <CardTitle className="flex items-center space-x-2">
            <Shield className="w-5 h-5" />
            <span>Security</span>
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-4 px-0 md:px-6">
          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Two-Factor Authentication</Label>
              <p className="text-sm text-muted-foreground">
                Add an extra layer of security to your account
              </p>
            </div>
            <Button variant="outline" size="sm">
              Enable 2FA
            </Button>
          </div>

          <div className="flex items-center justify-between">
            <div className="space-y-0.5">
              <Label>Data Export</Label>
              <p className="text-sm text-muted-foreground">
                Download a copy of your business data
              </p>
            </div>
            <Button variant="outline" size="sm">
              Request Export
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}