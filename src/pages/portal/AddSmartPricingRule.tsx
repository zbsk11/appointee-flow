import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save, Clock, Calendar, Zap, TrendingUp, CloudRain, AlertCircle, PoundSterling } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Alert, AlertDescription } from "@/components/ui/alert";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

export default function AddSmartPricingRule() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const ruleId = searchParams.get('id');
  const [business, setBusiness] = useState<any>(null);
  const [services, setServices] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  
  const [formData, setFormData] = useState({
    type: 'time_based',
    service_ids: [] as string[],
    modifier_direction: 'increase',
    modifier_type: 'percentage',
    modifier_value: 0,
    start_time: '09:00',
    end_time: '17:00',
    days: [] as number[],
    is_recurring: true,
    start_date: '',
    end_date: '',
    last_minute_hours: 2,
    demand_threshold: 80,
  });

  const [selectAllServices, setSelectAllServices] = useState(false);
  const [overlapError, setOverlapError] = useState<string | null>(null);
  const [existingRules, setExistingRules] = useState<any[]>([]);

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', businessData.id)
        .eq('active', true)
        .order('name');
      
      setServices(servicesData || []);

      // Load existing rules for overlap checking
      const { data: rulesData } = await supabase
        .from('pricing_rules')
        .select('*')
        .eq('business_id', businessData.id);
      
      setExistingRules(rulesData || []);

      if (ruleId) {
        const { data: ruleData } = await supabase
          .from('pricing_rules')
          .select('*')
          .eq('id', ruleId)
          .single();

        if (ruleData) {
          const modifierValue = Math.abs(ruleData.price_modifier_value);
          const modifierDirection = ruleData.price_modifier_value < 0 ? 'decrease' : 'increase';
          
          setFormData({
            type: 'time_based',
            service_ids: ruleData.service_id ? [ruleData.service_id] : [],
            modifier_direction: modifierDirection,
            modifier_type: ruleData.price_modifier_type,
            modifier_value: modifierValue,
            start_time: ruleData.start_time || '09:00',
            end_time: ruleData.end_time || '17:00',
            days: ruleData.day_of_week !== null ? [ruleData.day_of_week] : [],
            is_recurring: true,
            start_date: ruleData.start_date || '',
            end_date: ruleData.end_date || '',
            last_minute_hours: 2,
            demand_threshold: 80,
          });
          
          setSelectAllServices(!ruleData.service_id);
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const checkForOverlaps = () => {
    // Check if the current rule would overlap with existing rules
    const rulesToCheck = existingRules.filter(r => r.id !== ruleId); // Exclude current rule if editing

    for (const existingRule of rulesToCheck) {
      // Check if they apply to the same services
      const appliesToSameServices = 
        (selectAllServices && !existingRule.service_id) || // Both apply to all services
        (!selectAllServices && !existingRule.service_id) || // New applies to specific, existing to all
        (selectAllServices && existingRule.service_id) || // New applies to all, existing to specific
        (!selectAllServices && existingRule.service_id && formData.service_ids.includes(existingRule.service_id));

      if (!appliesToSameServices) continue;

      // Check for time/date overlaps
      if (formData.type === 'time_based' || formData.type === 'off_peak') {
        if (existingRule.start_time && existingRule.end_time) {
          // Check if days overlap
          const daysOverlap = 
            (formData.days.length === 0 && !existingRule.day_of_week) || // Both apply to all days
            (formData.days.length === 0 && existingRule.day_of_week !== null) || // New applies to all days
            (formData.days.length > 0 && !existingRule.day_of_week) || // Existing applies to all days
            (formData.days.includes(existingRule.day_of_week));

          if (daysOverlap) {
            // Check if times overlap
            const newStart = formData.start_time;
            const newEnd = formData.end_time;
            const existingStart = existingRule.start_time;
            const existingEnd = existingRule.end_time;

            if (newStart < existingEnd && newEnd > existingStart) {
              const dayName = existingRule.day_of_week !== null 
                ? DAYS_OF_WEEK.find(d => d.value === existingRule.day_of_week)?.label
                : 'all days';
              return `This rule overlaps with an existing rule on ${dayName} from ${existingStart} to ${existingEnd}`;
            }
          }
        }
      }

      if (formData.type === 'day_of_week') {
        if (existingRule.day_of_week !== null && formData.days.includes(existingRule.day_of_week)) {
          const dayName = DAYS_OF_WEEK.find(d => d.value === existingRule.day_of_week)?.label;
          return `This rule overlaps with an existing rule for ${dayName}`;
        }
      }

      // Check for date range overlaps if not recurring
      if (!formData.is_recurring && formData.start_date && existingRule.start_date) {
        const newStart = new Date(formData.start_date);
        const newEnd = formData.end_date ? new Date(formData.end_date) : newStart;
        const existingStart = new Date(existingRule.start_date);
        const existingEnd = existingRule.end_date ? new Date(existingRule.end_date) : existingStart;

        if (newStart <= existingEnd && newEnd >= existingStart) {
          return `This rule overlaps with an existing rule from ${existingRule.start_date} to ${existingRule.end_date || existingRule.start_date}`;
        }
      }
    }

    return null;
  };

  const saveRule = async () => {
    if (formData.service_ids.length === 0 && !selectAllServices) {
      toast.error("Please select at least one service or 'All Services'");
      return;
    }

    // Check for overlaps
    const overlap = checkForOverlaps();
    if (overlap) {
      setOverlapError(overlap);
      return;
    }

    setOverlapError(null);
    setSaving(true);
    try {
      const finalModifierValue = formData.modifier_direction === 'decrease' 
        ? -Math.abs(formData.modifier_value)
        : Math.abs(formData.modifier_value);

      const ruleData: any = {
        business_id: business.id,
        service_id: selectAllServices ? null : (formData.service_ids[0] || null),
        price_modifier_type: formData.modifier_type,
        price_modifier_value: finalModifierValue,
        active: true,
      };

      if (formData.type === 'time_based' || formData.type === 'off_peak') {
        ruleData.start_time = formData.start_time;
        ruleData.end_time = formData.end_time;
        if (formData.days.length > 0) {
          ruleData.day_of_week = formData.days[0];
        }
      }

      if (formData.type === 'day_of_week') {
        if (formData.days.length > 0) {
          ruleData.day_of_week = formData.days[0];
        }
      }

      if (!formData.is_recurring && formData.start_date) {
        ruleData.start_date = formData.start_date;
        ruleData.end_date = formData.end_date || formData.start_date;
      }

      if (ruleId) {
        const { error } = await supabase
          .from('pricing_rules')
          .update(ruleData)
          .eq('id', ruleId);

        if (error) throw error;
        toast.success("Rule updated successfully");
      } else {
        const { error } = await supabase
          .from('pricing_rules')
          .insert(ruleData);

        if (error) throw error;
        toast.success("Rule created successfully");
      }

      navigate('/portal/pricing');
    } catch (error) {
      console.error('Error saving rule:', error);
      toast.error("Failed to save rule");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-6 md:p-8 space-y-6 max-w-3xl mx-auto">
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/portal/pricing')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {ruleId ? 'Edit' : 'Add'} Pricing Rule
          </h1>
          <p className="text-muted-foreground">Configure dynamic pricing for your services</p>
        </div>
      </div>

      {overlapError && (
        <Alert variant="destructive">
          <AlertCircle className="h-4 w-4" />
          <AlertDescription>
            <strong>Overlap Detected:</strong> {overlapError}
          </AlertDescription>
        </Alert>
      )}

      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
        <CardHeader className="px-4 md:px-6">
          <CardTitle className="flex items-center gap-2">
            <PoundSterling className="w-5 h-5 text-primary" />
            Rule Configuration
          </CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 px-4 md:px-6">
          <div>
            <Label className="text-base font-semibold">Rule Type</Label>
            <p className="text-sm text-muted-foreground mb-3">Choose the type of dynamic pricing rule</p>
            <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
              <SelectTrigger>
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="time_based">
                  <div className="flex items-center gap-2">
                    <Clock className="w-4 h-4" />
                    <span>Time-Based Pricing</span>
                  </div>
                </SelectItem>
                <SelectItem value="day_of_week">
                  <div className="flex items-center gap-2">
                    <Calendar className="w-4 h-4" />
                    <span>Day-of-Week Pricing</span>
                  </div>
                </SelectItem>
                <SelectItem value="last_minute">
                  <div className="flex items-center gap-2">
                    <Zap className="w-4 h-4" />
                    <span>Last-Minute Pricing</span>
                  </div>
                </SelectItem>
                <SelectItem value="demand_based">
                  <div className="flex items-center gap-2">
                    <TrendingUp className="w-4 h-4" />
                    <span>Demand-Based (Auto Surge)</span>
                  </div>
                </SelectItem>
                <SelectItem value="off_peak">
                  <div className="flex items-center gap-2">
                    <CloudRain className="w-4 h-4" />
                    <span>Off-Peak Discounts</span>
                  </div>
                </SelectItem>
              </SelectContent>
            </Select>
          </div>

          <div>
            <Label className="text-base font-semibold">Apply To Services</Label>
            <p className="text-sm text-muted-foreground mb-3">Select which services this rule applies to</p>
            <div className="space-y-2 border rounded-lg p-4 max-h-64 overflow-y-auto">
              <div className="flex items-start space-x-3 pb-3 border-b">
                <Checkbox
                  id="all-services"
                  checked={selectAllServices}
                  onCheckedChange={(checked) => {
                    setSelectAllServices(!!checked);
                    if (checked) {
                      setFormData({ ...formData, service_ids: [] });
                    }
                  }}
                />
                <div className="grid gap-1.5 leading-none flex-1">
                  <label
                    htmlFor="all-services"
                    className="font-semibold text-sm cursor-pointer"
                  >
                    All Services
                  </label>
                  <p className="text-xs text-muted-foreground">
                    Apply this rule to all current and future services
                  </p>
                </div>
              </div>

              {services.map((service) => (
                <div key={service.id} className="flex items-start space-x-3 py-2">
                  <Checkbox
                    id={service.id}
                    checked={formData.service_ids.includes(service.id)}
                    disabled={selectAllServices}
                    onCheckedChange={(checked) => {
                      if (checked) {
                        setFormData({
                          ...formData,
                          service_ids: [...formData.service_ids, service.id]
                        });
                      } else {
                        setFormData({
                          ...formData,
                          service_ids: formData.service_ids.filter(id => id !== service.id)
                        });
                      }
                    }}
                  />
                  <div className="grid gap-1 leading-none flex-1">
                    <label
                      htmlFor={service.id}
                      className={`text-sm font-medium cursor-pointer ${selectAllServices ? 'opacity-50' : ''}`}
                    >
                      {service.name}
                    </label>
                    <div className="flex items-center gap-3 text-xs text-muted-foreground">
                      <span>£{parseFloat(service.price).toFixed(2)}</span>
                      <span>•</span>
                      <span>{service.duration_min} min</span>
                      {service.description && (
                        <>
                          <span>•</span>
                          <span className="line-clamp-1">{service.description}</span>
                        </>
                      )}
                    </div>
                  </div>
                </div>
              ))}

              {services.length === 0 && (
                <p className="text-sm text-muted-foreground text-center py-4">
                  No services available. Please create services first.
                </p>
              )}
            </div>
          </div>

          <div>
            <Label className="text-base font-semibold">Pricing Adjustment</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Choose whether to increase or decrease prices
            </p>
            <RadioGroup
              value={formData.modifier_direction}
              onValueChange={(value) => setFormData({ ...formData, modifier_direction: value })}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4 mb-4"
            >
              <div className="flex items-center space-x-2 border border-border rounded-lg p-3">
                <RadioGroupItem value="increase" id="increase" />
                <label htmlFor="increase" className="text-sm font-medium cursor-pointer flex-1">
                  Increase Price
                </label>
              </div>
              <div className="flex items-center space-x-2 border border-border rounded-lg p-3">
                <RadioGroupItem value="decrease" id="decrease" />
                <label htmlFor="decrease" className="text-sm font-medium cursor-pointer flex-1">
                  Decrease Price
                </label>
              </div>
            </RadioGroup>

            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-medium">Modifier Type *</Label>
                <p className="text-xs text-muted-foreground mb-2">How to adjust the price</p>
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
                <Label className="text-sm font-medium">Value *</Label>
                <p className="text-xs text-muted-foreground mb-2">Amount to adjust by</p>
                <Input
                  type="number"
                  min="0"
                  step={formData.modifier_type === 'percentage' ? '1' : '0.01'}
                  value={formData.modifier_value}
                  onChange={(e) => setFormData({ ...formData, modifier_value: parseFloat(e.target.value) || 0 })}
                  placeholder={formData.modifier_type === 'percentage' ? 'e.g. 10' : 'e.g. 5.00'}
                />
              </div>
            </div>
          </div>

          <div>
            <Label className="text-base font-semibold">Schedule</Label>
            <p className="text-sm text-muted-foreground mb-3">
              Set if this rule repeats or applies to specific dates only
            </p>
            <RadioGroup
              value={formData.is_recurring ? 'recurring' : 'single'}
              onValueChange={(value) => setFormData({ ...formData, is_recurring: value === 'recurring' })}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className="flex items-center space-x-2 border border-border rounded-lg p-3">
                <RadioGroupItem value="recurring" id="recurring" />
                <div>
                  <label htmlFor="recurring" className="text-sm font-medium cursor-pointer block">
                    Recurring
                  </label>
                  <p className="text-xs text-muted-foreground">Repeats weekly</p>
                </div>
              </div>
              <div className="flex items-center space-x-2 border border-border rounded-lg p-3">
                <RadioGroupItem value="single" id="single" />
                <div>
                  <label htmlFor="single" className="text-sm font-medium cursor-pointer block">
                    Specific Dates
                  </label>
                  <p className="text-xs text-muted-foreground">One-time only</p>
                </div>
              </div>
            </RadioGroup>

            {!formData.is_recurring && (
              <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 mt-4">
                <div>
                  <Label className="text-sm font-medium">Start Date *</Label>
                  <p className="text-xs text-muted-foreground mb-2">When rule begins</p>
                  <Input
                    type="date"
                    value={formData.start_date}
                    onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  />
                </div>
                <div>
                  <Label className="text-sm font-medium">End Date (Optional)</Label>
                  <p className="text-xs text-muted-foreground mb-2">When rule ends</p>
                  <Input
                    type="date"
                    value={formData.end_date}
                    onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                    min={formData.start_date}
                  />
                </div>
              </div>
            )}
          </div>

          {(formData.type === 'time_based' || formData.type === 'off_peak') && (
            <>
              <div>
                <Label className="text-base font-semibold">Time Window</Label>
                <p className="text-sm text-muted-foreground mb-3">
                  Define the time period when this rule applies
                </p>
                <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
                  <div>
                    <Label className="text-sm font-medium">Start Time *</Label>
                    <p className="text-xs text-muted-foreground mb-2">When pricing starts</p>
                    <Input
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                    />
                  </div>
                  <div>
                    <Label className="text-sm font-medium">End Time *</Label>
                    <p className="text-xs text-muted-foreground mb-2">When pricing ends</p>
                    <Input
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                    />
                  </div>
                </div>
              </div>
              {formData.is_recurring && (
                <div>
                  <Label className="text-base font-semibold">Active Days</Label>
                  <p className="text-sm text-muted-foreground mb-3">
                    Select which days this rule applies to (leave empty for all days)
                  </p>
                  <div className="flex flex-wrap gap-2">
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
              )}
            </>
          )}

          {formData.type === 'day_of_week' && formData.is_recurring && (
            <div>
              <Label className="text-base font-semibold">Active Days</Label>
              <p className="text-sm text-muted-foreground mb-3">
                Select which days of the week this pricing applies to
              </p>
              <div className="flex flex-wrap gap-2">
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

          {formData.type === 'last_minute' && (
            <div>
              <Label className="text-base font-semibold">Hours Before Appointment *</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Apply discount when booking within this many hours
              </p>
              <Input
                type="number"
                value={formData.last_minute_hours}
                onChange={(e) => setFormData({ ...formData, last_minute_hours: parseInt(e.target.value) })}
                placeholder="e.g. 2"
              />
            </div>
          )}

          {formData.type === 'demand_based' && (
            <div>
              <Label className="text-base font-semibold">Demand Threshold (%) *</Label>
              <p className="text-sm text-muted-foreground mb-2">
                Apply surge pricing when this % of daily slots are booked
              </p>
              <Input
                type="number"
                value={formData.demand_threshold}
                onChange={(e) => setFormData({ ...formData, demand_threshold: parseInt(e.target.value) })}
                placeholder="e.g. 80"
                min="0"
                max="100"
              />
            </div>
          )}

          <div className="flex justify-end gap-3 pt-4">
            <Button type="button" variant="outline" onClick={() => navigate('/portal/pricing')}>
              Cancel
            </Button>
            <Button type="button" onClick={saveRule} disabled={saving}>
              <Save className="w-4 h-4 mr-2" />
              {saving ? 'Saving...' : ruleId ? 'Update Rule' : 'Create Rule'}
            </Button>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
