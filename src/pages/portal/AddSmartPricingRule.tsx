import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Clock, Calendar, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Checkbox } from "@/components/ui/checkbox";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { Badge } from "@/components/ui/badge";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

export default function AddSmartPricingRule() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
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
    const rulesToCheck = existingRules.filter(r => r.id !== ruleId);

    for (const existingRule of rulesToCheck) {
      const appliesToSameServices = 
        (selectAllServices && !existingRule.service_id) ||
        (!selectAllServices && !existingRule.service_id) ||
        (selectAllServices && existingRule.service_id) ||
        (!selectAllServices && existingRule.service_id && formData.service_ids.includes(existingRule.service_id));

      if (!appliesToSameServices) continue;

      if (formData.type === 'time_based' || formData.type === 'off_peak') {
        if (existingRule.start_time && existingRule.end_time) {
          const daysOverlap = 
            (formData.days.length === 0 && !existingRule.day_of_week) ||
            (formData.days.length === 0 && existingRule.day_of_week !== null) ||
            (formData.days.length > 0 && !existingRule.day_of_week) ||
            (formData.days.includes(existingRule.day_of_week));

          if (daysOverlap) {
            const newStart = formData.start_time;
            const newEnd = formData.end_time;
            const existingStart = existingRule.start_time;
            const existingEnd = existingRule.end_time;

            if (newStart < existingEnd && newEnd > existingStart) {
              const dayName = existingRule.day_of_week !== null 
                ? DAYS_OF_WEEK.find(d => d.value === existingRule.day_of_week)?.label
                : 'all days';
              return `Overlaps with existing rule on ${dayName} (${existingStart}-${existingEnd})`;
            }
          }
        }
      }

      if (formData.type === 'day_of_week') {
        if (existingRule.day_of_week !== null && formData.days.includes(existingRule.day_of_week)) {
          const dayName = DAYS_OF_WEEK.find(d => d.value === existingRule.day_of_week)?.label;
          return `Overlaps with existing rule for ${dayName}`;
        }
      }
    }

    return null;
  };

  const saveRule = async () => {
    if (formData.service_ids.length === 0 && !selectAllServices) {
      toast.error("Please select at least one service");
      return;
    }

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
        toast.success("Rule updated");
      } else {
        const { error } = await supabase
          .from('pricing_rules')
          .insert(ruleData);

        if (error) throw error;
        toast.success("Rule created");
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
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-64 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? "w-full pb-32" : "p-6 w-full"}>
      <div className="max-w-2xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center gap-3 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate('/portal/pricing')}
            className="h-9 w-9"
          >
            <ArrowLeft className="w-4 h-4" />
          </Button>
          <div>
            <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>
              {ruleId ? 'Edit Rule' : 'New Rule'}
            </h1>
            <p className="text-sm text-muted-foreground">Configure pricing adjustment</p>
          </div>
        </div>

        {/* Error Alert */}
        {overlapError && (
          <div className={`${isMobile ? 'px-4' : ''}`}>
            <div className="flex items-start gap-2 p-3 bg-destructive/10 border border-destructive/20 rounded-lg text-sm">
              <AlertCircle className="w-4 h-4 text-destructive shrink-0 mt-0.5" />
              <span className="text-destructive">{overlapError}</span>
            </div>
          </div>
        )}

        <div className={`space-y-4 ${isMobile ? 'px-4' : ''}`}>
          {/* Rule Type */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-3">
              <Label className="text-sm font-medium">Rule Type</Label>
              <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
                <SelectTrigger className="h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="time_based">Time-Based Pricing</SelectItem>
                  <SelectItem value="day_of_week">Day-of-Week Pricing</SelectItem>
                  <SelectItem value="last_minute">Last-Minute Discounts</SelectItem>
                  <SelectItem value="demand_based">Demand-Based Pricing</SelectItem>
                  <SelectItem value="off_peak">Off-Peak Discounts</SelectItem>
                </SelectContent>
              </Select>
            </CardContent>
          </Card>

          {/* Services */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-3">
              <Label className="text-sm font-medium">Apply to</Label>
              <div className="space-y-2 max-h-48 overflow-y-auto">
                <label className="flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/50 cursor-pointer">
                  <Checkbox
                    checked={selectAllServices}
                    onCheckedChange={(checked) => {
                      setSelectAllServices(!!checked);
                      if (checked) setFormData({ ...formData, service_ids: [] });
                    }}
                  />
                  <span className="text-sm font-medium">All Services</span>
                </label>
                {services.map((service) => (
                  <label 
                    key={service.id} 
                    className={`flex items-center gap-2.5 p-2 rounded-lg hover:bg-muted/50 cursor-pointer ${selectAllServices ? 'opacity-50' : ''}`}
                  >
                    <Checkbox
                      checked={formData.service_ids.includes(service.id)}
                      disabled={selectAllServices}
                      onCheckedChange={(checked) => {
                        if (checked) {
                          setFormData({ ...formData, service_ids: [...formData.service_ids, service.id] });
                        } else {
                          setFormData({ ...formData, service_ids: formData.service_ids.filter(id => id !== service.id) });
                        }
                      }}
                    />
                    <div className="flex-1 min-w-0">
                      <span className="text-sm">{service.name}</span>
                      <span className="text-xs text-muted-foreground ml-2">£{parseFloat(service.price).toFixed(2)}</span>
                    </div>
                  </label>
                ))}
              </div>
            </CardContent>
          </Card>

          {/* Adjustment */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <Label className="text-sm font-medium">Price Adjustment</Label>
              
              <RadioGroup
                value={formData.modifier_direction}
                onValueChange={(value) => setFormData({ ...formData, modifier_direction: value })}
                className="grid grid-cols-2 gap-2"
              >
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.modifier_direction === 'increase' ? 'border-emerald-400 bg-emerald-50 dark:bg-emerald-900/20' : 'border-border'
                }`}>
                  <RadioGroupItem value="increase" id="increase" />
                  <div>
                    <div className="text-sm font-medium">Increase</div>
                    <Badge className="mt-1 text-[10px] h-4 bg-emerald-100 text-emerald-700 border-emerald-200">+£</Badge>
                  </div>
                </label>
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer transition-colors ${
                  formData.modifier_direction === 'decrease' ? 'border-red-400 bg-red-50 dark:bg-red-900/20' : 'border-border'
                }`}>
                  <RadioGroupItem value="decrease" id="decrease" />
                  <div>
                    <div className="text-sm font-medium">Decrease</div>
                    <Badge className="mt-1 text-[10px] h-4 bg-red-100 text-red-700 border-red-200">-£</Badge>
                  </div>
                </label>
              </RadioGroup>

              <div className="grid grid-cols-2 gap-3">
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">Type</Label>
                  <Select value={formData.modifier_type} onValueChange={(value: any) => setFormData({ ...formData, modifier_type: value })}>
                    <SelectTrigger className="h-10">
                      <SelectValue />
                    </SelectTrigger>
                    <SelectContent>
                      <SelectItem value="percentage">Percentage (%)</SelectItem>
                      <SelectItem value="fixed">Fixed (£)</SelectItem>
                    </SelectContent>
                  </Select>
                </div>
                <div>
                  <Label className="text-xs text-muted-foreground mb-1.5 block">Amount</Label>
                  <div className="relative">
                    <Input
                      type="number"
                      min="0"
                      value={formData.modifier_value}
                      onChange={(e) => setFormData({ ...formData, modifier_value: parseFloat(e.target.value) || 0 })}
                      className="h-10 pr-8"
                    />
                    <span className="absolute right-3 top-1/2 -translate-y-1/2 text-xs text-muted-foreground">
                      {formData.modifier_type === 'percentage' ? '%' : '£'}
                    </span>
                  </div>
                </div>
              </div>

              {formData.modifier_value > 0 && (
                <div className="text-xs text-muted-foreground bg-muted/50 p-2 rounded">
                  Example: £50 → £{(50 + (formData.modifier_direction === 'increase' ? 1 : -1) * 
                    (formData.modifier_type === 'percentage' ? (50 * formData.modifier_value / 100) : formData.modifier_value)).toFixed(2)}
                </div>
              )}
            </CardContent>
          </Card>

          {/* Schedule */}
          <Card className="border-border">
            <CardContent className="p-4 space-y-4">
              <Label className="text-sm font-medium">Schedule</Label>
              
              <RadioGroup
                value={formData.is_recurring ? 'recurring' : 'single'}
                onValueChange={(value) => setFormData({ ...formData, is_recurring: value === 'recurring' })}
                className="grid grid-cols-2 gap-2"
              >
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${
                  formData.is_recurring ? 'border-primary bg-primary/5' : 'border-border'
                }`}>
                  <RadioGroupItem value="recurring" id="recurring" />
                  <span className="text-sm">Recurring</span>
                </label>
                <label className={`flex items-center gap-2 p-3 border rounded-lg cursor-pointer ${
                  !formData.is_recurring ? 'border-primary bg-primary/5' : 'border-border'
                }`}>
                  <RadioGroupItem value="single" id="single" />
                  <span className="text-sm">Specific dates</span>
                </label>
              </RadioGroup>

              {!formData.is_recurring && (
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">Start date</Label>
                    <Input
                      type="date"
                      value={formData.start_date}
                      onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">End date</Label>
                    <Input
                      type="date"
                      value={formData.end_date}
                      onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                      min={formData.start_date}
                      className="h-10"
                    />
                  </div>
                </div>
              )}
            </CardContent>
          </Card>

          {/* Time Window - for time_based and off_peak */}
          {(formData.type === 'time_based' || formData.type === 'off_peak') && (
            <Card className="border-border">
              <CardContent className="p-4 space-y-4">
                <div className="flex items-center gap-2">
                  <Clock className="w-4 h-4 text-muted-foreground" />
                  <Label className="text-sm font-medium">Time Window</Label>
                </div>
                
                <div className="grid grid-cols-2 gap-3">
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">Start time</Label>
                    <Input
                      type="time"
                      value={formData.start_time}
                      onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                      className="h-10"
                    />
                  </div>
                  <div>
                    <Label className="text-xs text-muted-foreground mb-1.5 block">End time</Label>
                    <Input
                      type="time"
                      value={formData.end_time}
                      onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                      className="h-10"
                    />
                  </div>
                </div>

                {formData.is_recurring && (
                  <div>
                    <Label className="text-xs text-muted-foreground mb-2 block">Days (leave empty for all)</Label>
                    <div className="flex flex-wrap gap-1.5">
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
                          className="h-8 px-2.5 text-xs"
                        >
                          {day.short}
                        </Button>
                      ))}
                    </div>
                  </div>
                )}
              </CardContent>
            </Card>
          )}

          {/* Day Selection - for day_of_week */}
          {formData.type === 'day_of_week' && formData.is_recurring && (
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                <div className="flex items-center gap-2">
                  <Calendar className="w-4 h-4 text-muted-foreground" />
                  <Label className="text-sm font-medium">Select Days</Label>
                </div>
                <div className="flex flex-wrap gap-1.5">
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
                      className="h-8 px-3 text-xs"
                    >
                      {day.short}
                    </Button>
                  ))}
                </div>
              </CardContent>
            </Card>
          )}

          {/* Last Minute */}
          {formData.type === 'last_minute' && (
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                <Label className="text-sm font-medium">Hours before appointment</Label>
                <Input
                  type="number"
                  value={formData.last_minute_hours}
                  onChange={(e) => setFormData({ ...formData, last_minute_hours: parseInt(e.target.value) })}
                  min="1"
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Applies when booking within {formData.last_minute_hours}h of appointment
                </p>
              </CardContent>
            </Card>
          )}

          {/* Demand Based */}
          {formData.type === 'demand_based' && (
            <Card className="border-border">
              <CardContent className="p-4 space-y-3">
                <Label className="text-sm font-medium">Demand threshold (%)</Label>
                <Input
                  type="number"
                  value={formData.demand_threshold}
                  onChange={(e) => setFormData({ ...formData, demand_threshold: parseInt(e.target.value) })}
                  min="0"
                  max="100"
                  className="h-10"
                />
                <p className="text-xs text-muted-foreground">
                  Surge activates when {formData.demand_threshold}% of slots are booked
                </p>
              </CardContent>
            </Card>
          )}
        </div>

        {/* Actions */}
        {isMobile ? (
          <div className="fixed bottom-14 left-0 right-0 p-4 bg-background border-t border-border">
            <div className="flex gap-3">
              <Button
                type="button"
                variant="outline"
                onClick={() => navigate('/portal/pricing')}
                className="flex-1 h-10"
              >
                Cancel
              </Button>
              <Button 
                type="button" 
                onClick={saveRule} 
                disabled={saving} 
                className="flex-1 h-10"
              >
                {saving ? 'Saving...' : ruleId ? 'Update' : 'Create'}
              </Button>
            </div>
          </div>
        ) : (
          <div className="flex justify-start gap-3 pt-2">
            <Button
              type="button"
              variant="outline"
              onClick={() => navigate('/portal/pricing')}
            >
              Cancel
            </Button>
            <Button type="button" onClick={saveRule} disabled={saving}>
              {saving ? 'Saving...' : ruleId ? 'Update Rule' : 'Create Rule'}
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
