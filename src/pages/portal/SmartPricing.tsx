import { useState, useEffect } from "react";
import { Plus, Trash2, Clock, Calendar, Zap, TrendingDown, TrendingUp, AlertCircle } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogTrigger } from "@/components/ui/dialog";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";

interface PricingRule {
  id: string;
  business_id: string;
  service_id: string | null;
  price_modifier_type: string;
  price_modifier_value: number;
  start_time: string | null;
  end_time: string | null;
  day_of_week: number | null;
  start_date: string | null;
  end_date: string | null;
  active: boolean;
  created_at: string;
}

interface RuleFormData {
  type: 'time_based' | 'day_of_week' | 'last_minute' | 'demand_based' | 'off_peak';
  service_id: string | null;
  modifier_type: 'percentage' | 'fixed';
  modifier_value: number;
  start_time: string;
  end_time: string;
  days: number[];
  start_date: string;
  end_date: string;
  last_minute_hours: number;
  demand_threshold: number;
}

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function SmartPricing() {
  const navigate = useNavigate();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [smartPricingEnabled, setSmartPricingEnabled] = useState(false);
  const [dialogOpen, setDialogOpen] = useState(false);
  const [editingRule, setEditingRule] = useState<PricingRule | null>(null);
  
  const [formData, setFormData] = useState<RuleFormData>({
    type: 'time_based',
    service_id: null,
    modifier_type: 'percentage',
    modifier_value: 0,
    start_time: '09:00',
    end_time: '17:00',
    days: [],
    start_date: '',
    end_date: '',
    last_minute_hours: 2,
    demand_threshold: 80,
  });

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      // Check if user has access to Smart Pricing
      const plan = businessData?.subscription_plan?.toLowerCase() || 'basic';
      const hasAccess = plan.includes('standard') || plan.includes('premium') || plan.includes('advanced');
      
      if (!hasAccess) {
        return; // Will show upgrade notice
      }

      // Load services
      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', businessData.id)
        .eq('active', true)
        .order('name');
      
      setServices(servicesData || []);

      // Load pricing rules
      const { data: rulesData } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('business_id', businessData.id)
        .order('created_at', { ascending: false });
      
      setRules(rulesData || []);
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load pricing data");
    } finally {
      setLoading(false);
    }
  };

  const toggleGlobalSmartPricing = () => {
    setSmartPricingEnabled(!smartPricingEnabled);
    toast.success(smartPricingEnabled ? "Smart Pricing disabled" : "Smart Pricing enabled");
  };

  const toggleRuleActive = async (ruleId: string, currentActive: boolean) => {
    try {
      const { error } = await supabase
        .from('pricing_rules')
        .update({ active: !currentActive })
        .eq('id', ruleId);

      if (error) throw error;

      setRules(rules.map(r => r.id === ruleId ? { ...r, active: !currentActive } : r));
      toast.success(!currentActive ? "Rule activated" : "Rule deactivated");
    } catch (error) {
      console.error('Error toggling rule:', error);
      toast.error("Failed to update rule");
    }
  };

  const deleteRule = async (ruleId: string) => {
    if (!confirm('Are you sure you want to delete this pricing rule?')) return;

    try {
      const { error } = await supabase
        .from('pricing_rules')
        .delete()
        .eq('id', ruleId);

      if (error) throw error;

      setRules(rules.filter(r => r.id !== ruleId));
      toast.success("Rule deleted successfully");
    } catch (error) {
      console.error('Error deleting rule:', error);
      toast.error("Failed to delete rule");
    }
  };

  const saveRule = async () => {
    try {
      const ruleData: any = {
        business_id: business.id,
        service_id: formData.service_id === 'all' ? null : formData.service_id,
        price_modifier_type: formData.modifier_type,
        price_modifier_value: formData.modifier_value,
        active: true,
      };

      // Add type-specific fields
      if (formData.type === 'time_based' || formData.type === 'off_peak') {
        ruleData.start_time = formData.start_time;
        ruleData.end_time = formData.end_time;
        if (formData.days.length > 0) {
          ruleData.day_of_week = formData.days[0]; // Store first day for simplicity
        }
      }

      if (formData.type === 'day_of_week') {
        if (formData.days.length > 0) {
          ruleData.day_of_week = formData.days[0];
        }
      }

      if (editingRule) {
        const { error } = await supabase
          .from('pricing_rules')
          .update(ruleData)
          .eq('id', editingRule.id);

        if (error) throw error;
        toast.success("Rule updated successfully");
      } else {
        const { error } = await supabase
          .from('pricing_rules')
          .insert(ruleData);

        if (error) throw error;
        toast.success("Rule created successfully");
      }

      setDialogOpen(false);
      setEditingRule(null);
      loadData();
    } catch (error) {
      console.error('Error saving rule:', error);
      toast.error("Failed to save rule");
    }
  };

  const getRuleIcon = (rule: PricingRule) => {
    if (rule.start_time && rule.end_time) return Clock;
    if (rule.day_of_week !== null) return Calendar;
    return Zap;
  };

  const getRuleDescription = (rule: PricingRule) => {
    const modifier = rule.price_modifier_type === 'percentage' 
      ? `${rule.price_modifier_value > 0 ? '+' : ''}${rule.price_modifier_value}%`
      : `${rule.price_modifier_value > 0 ? '+' : ''}£${rule.price_modifier_value}`;

    if (rule.start_time && rule.end_time) {
      const day = rule.day_of_week !== null ? DAYS_OF_WEEK.find(d => d.value === rule.day_of_week)?.label : 'Every day';
      return `${day}: ${rule.start_time} - ${rule.end_time} → ${modifier}`;
    }

    if (rule.day_of_week !== null) {
      const day = DAYS_OF_WEEK.find(d => d.value === rule.day_of_week)?.label;
      return `${day} → ${modifier}`;
    }

    return `Apply ${modifier}`;
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-6">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  // Check if user has access
  const plan = business?.subscription_plan?.toLowerCase() || 'basic';
  const hasAccess = plan.includes('standard') || plan.includes('premium') || plan.includes('advanced');

  if (!hasAccess) {
    return (
      <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Smart Pricing</h1>
            <p className="text-muted-foreground">Dynamic pricing rules for your services</p>
          </div>
          <Badge variant="outline" className="bg-muted text-foreground font-medium">
            Beta
          </Badge>
        </div>

        <Alert>
          <AlertCircle className="h-4 w-4" />
          <AlertDescription className="ml-2">
            <strong className="font-semibold">Upgrade Required</strong>
            <p className="mt-1">
              Smart Pricing is available on Standard and Premium plans. Upgrade your plan to access dynamic pricing features.
            </p>
            <Button 
              variant="default" 
              size="sm" 
              className="mt-3"
              onClick={() => navigate('/portal/subscription')}
            >
              View Plans
            </Button>
          </AlertDescription>
        </Alert>

        <Card className="border-0 shadow-none bg-muted/30">
          <CardHeader>
            <CardTitle className="text-lg font-semibold">What is Smart Pricing?</CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 text-sm text-muted-foreground">
            <p>Smart Pricing allows you to automatically adjust service prices based on various factors:</p>
            <ul className="space-y-2 ml-4">
              <li className="flex items-start gap-2">
                <Clock className="w-4 h-4 mt-0.5 text-foreground" />
                <span><strong className="text-foreground">Time-Based:</strong> Charge more during peak hours</span>
              </li>
              <li className="flex items-start gap-2">
                <Calendar className="w-4 h-4 mt-0.5 text-foreground" />
                <span><strong className="text-foreground">Day-of-Week:</strong> Weekend surcharges or weekday discounts</span>
              </li>
              <li className="flex items-start gap-2">
                <Zap className="w-4 h-4 mt-0.5 text-foreground" />
                <span><strong className="text-foreground">Last-Minute:</strong> Discounts to fill empty slots</span>
              </li>
              <li className="flex items-start gap-2">
                <TrendingUp className="w-4 h-4 mt-0.5 text-foreground" />
                <span><strong className="text-foreground">Demand-Based:</strong> Auto surge pricing when busy</span>
              </li>
              <li className="flex items-start gap-2">
                <TrendingDown className="w-4 h-4 mt-0.5 text-foreground" />
                <span><strong className="text-foreground">Off-Peak:</strong> Attract customers during quiet times</span>
              </li>
            </ul>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-5xl mx-auto">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-3">
            <h1 className="text-3xl font-bold text-foreground">Smart Pricing</h1>
            <Badge variant="outline" className="bg-muted text-foreground font-medium">
              Beta
            </Badge>
          </div>
          <p className="text-muted-foreground mt-1">Manage dynamic pricing rules for your services</p>
        </div>
        <Dialog open={dialogOpen} onOpenChange={setDialogOpen}>
          <DialogTrigger asChild>
            <Button onClick={() => setEditingRule(null)}>
              <Plus className="w-4 h-4 mr-2" />
              Add Rule
            </Button>
          </DialogTrigger>
          <DialogContent className="max-w-2xl max-h-[90vh] overflow-y-auto">
            <DialogHeader>
              <DialogTitle>{editingRule ? 'Edit' : 'Create'} Pricing Rule</DialogTitle>
            </DialogHeader>
            <div className="space-y-6 py-4">
              {/* Rule Type */}
              <div>
                <Label>Rule Type</Label>
                <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="time_based">🕒 Time-Based Pricing</SelectItem>
                    <SelectItem value="day_of_week">📅 Day-of-Week Pricing</SelectItem>
                    <SelectItem value="last_minute">⏱ Last-Minute Pricing</SelectItem>
                    <SelectItem value="demand_based">📈 Demand-Based (Auto Surge)</SelectItem>
                    <SelectItem value="off_peak">🌧 Off-Peak Discounts</SelectItem>
                  </SelectContent>
                </Select>
              </div>

              {/* Service Selection */}
              <div>
                <Label>Apply To</Label>
                <Select value={formData.service_id || 'all'} onValueChange={(value) => setFormData({ ...formData, service_id: value === 'all' ? null : value })}>
                  <SelectTrigger>
                    <SelectValue />
                  </SelectTrigger>
                  <SelectContent>
                    <SelectItem value="all">All Services</SelectItem>
                    {services.map(service => (
                      <SelectItem key={service.id} value={service.id}>{service.name}</SelectItem>
                    ))}
                  </SelectContent>
                </Select>
              </div>

              {/* Modifier Type & Value */}
              <div className="grid grid-cols-2 gap-4">
                <div>
                  <Label>Modifier Type</Label>
                  <Select value={formData.modifier_type} onValueChange={(value: any) => setFormData({ ...formData, modifier_type: value })}>
                    <SelectTrigger>
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed Amount (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label>Value</Label>
                  <Input
                    type="number"
                    value={formData.modifier_value}
                    onChange={(e) => setFormData({ ...formData, modifier_value: parseFloat(e.target.value) })}
                    placeholder={formData.modifier_type === 'percentage' ? 'e.g. 10' : 'e.g. 5.00'}
                  />
                </div>
              </div>

              {/* Time-Based & Off-Peak Fields */}
              {(formData.type === 'time_based' || formData.type === 'off_peak') && (
                <>
                  <div className="grid grid-cols-2 gap-4">
                    <div>
                      <Label>Start Time</Label>
                      <Input
                        type="time"
                        value={formData.start_time}
                        onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      />
                    </div>
                    <div>
                      <Label>End Time</Label>
                      <Input
                        type="time"
                        value={formData.end_time}
                        onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                      />
                    </div>
                  </div>
                  <div>
                    <Label>Days (optional)</Label>
                    <div className="flex flex-wrap gap-2 mt-2">
                      {DAYS_OF_WEEK.map(day => (
                        <Button
                          key={day.value}
                          type="button"
                          size="sm"
                          variant={formData.days.includes(day.value) ? "default" : "outline"}
                          onClick={() => {
                            const newDays = formData.days.includes(day.value)
                              ? formData.days.filter(d => d !== day.value)
                              : [...formData.days, day.value];
                            setFormData({ ...formData, days: newDays });
                          }}
                        >
                          {day.label.substring(0, 3)}
                        </Button>
                      ))}
                    </div>
                  </div>
                </>
              )}

              {/* Day-of-Week Fields */}
              {formData.type === 'day_of_week' && (
                <div>
                  <Label>Days</Label>
                  <div className="flex flex-wrap gap-2 mt-2">
                    {DAYS_OF_WEEK.map(day => (
                      <Button
                        key={day.value}
                        type="button"
                        size="sm"
                        variant={formData.days.includes(day.value) ? "default" : "outline"}
                        onClick={() => {
                          const newDays = formData.days.includes(day.value)
                            ? formData.days.filter(d => d !== day.value)
                            : [...formData.days, day.value];
                          setFormData({ ...formData, days: newDays });
                        }}
                      >
                        {day.label}
                      </Button>
                    ))}
                  </div>
                </div>
              )}

              {/* Last-Minute Fields */}
              {formData.type === 'last_minute' && (
                <div>
                  <Label>Hours Before Appointment</Label>
                  <Input
                    type="number"
                    value={formData.last_minute_hours}
                    onChange={(e) => setFormData({ ...formData, last_minute_hours: parseInt(e.target.value) })}
                    placeholder="e.g. 2"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Apply discount when booking within this many hours
                  </p>
                </div>
              )}

              {/* Demand-Based Fields */}
              {formData.type === 'demand_based' && (
                <div>
                  <Label>Demand Threshold (%)</Label>
                  <Input
                    type="number"
                    value={formData.demand_threshold}
                    onChange={(e) => setFormData({ ...formData, demand_threshold: parseInt(e.target.value) })}
                    placeholder="e.g. 80"
                    min="0"
                    max="100"
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    Apply surge pricing when this % of daily slots are booked
                  </p>
                </div>
              )}

              <div className="flex justify-end gap-3">
                <Button type="button" variant="outline" onClick={() => setDialogOpen(false)}>
                  Cancel
                </Button>
                <Button type="button" onClick={saveRule}>
                  {editingRule ? 'Update' : 'Create'} Rule
                </Button>
              </div>
            </div>
          </DialogContent>
        </Dialog>
      </div>

      {/* Global Toggle */}
      <Card className="border-0 shadow-none">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-base font-semibold text-foreground">Enable Smart Pricing</Label>
              <p className="text-sm text-muted-foreground mt-1">
                Apply dynamic pricing rules to your services
              </p>
            </div>
            <Switch checked={smartPricingEnabled} onCheckedChange={toggleGlobalSmartPricing} />
          </div>
        </CardContent>
      </Card>

      {/* Rules List */}
      <div className="space-y-3">
        <h2 className="text-xl font-bold text-foreground">Active Rules</h2>
        {rules.length === 0 ? (
          <Card className="border-0 shadow-none bg-muted/30">
            <CardContent className="py-12 text-center">
              <Zap className="w-12 h-12 text-muted-foreground mx-auto mb-3" />
              <h3 className="text-lg font-semibold text-foreground mb-2">No pricing rules yet</h3>
              <p className="text-muted-foreground mb-4">
                Create your first dynamic pricing rule to optimize your revenue
              </p>
            </CardContent>
          </Card>
        ) : (
          rules.map((rule) => {
            const Icon = getRuleIcon(rule);
            return (
              <Card key={rule.id} className="border-0 shadow-none">
                <CardContent className="py-4">
                  <div className="flex items-center justify-between">
                    <div className="flex items-center gap-4 flex-1">
                      <div className="w-10 h-10 rounded-lg bg-muted flex items-center justify-center">
                        <Icon className="w-5 h-5 text-foreground" />
                      </div>
                      <div className="flex-1">
                        <div className="flex items-center gap-2">
                          <p className="font-semibold text-foreground">{getRuleDescription(rule)}</p>
                          <Badge variant={rule.active ? "default" : "outline"} className="text-xs">
                            {rule.active ? 'Active' : 'Inactive'}
                          </Badge>
                        </div>
                        <p className="text-sm text-muted-foreground">
                          {rule.service_id ? 'Applied to specific service' : 'Applied to all services'}
                        </p>
                      </div>
                    </div>
                    <div className="flex items-center gap-2">
                      <Switch
                        checked={rule.active}
                        onCheckedChange={() => toggleRuleActive(rule.id, rule.active)}
                      />
                      <Button
                        variant="ghost"
                        size="sm"
                        onClick={() => deleteRule(rule.id)}
                      >
                        <Trash2 className="w-4 h-4 text-muted-foreground" />
                      </Button>
                    </div>
                  </div>
                </CardContent>
              </Card>
            );
          })
        )}
      </div>
    </div>
  );
}
