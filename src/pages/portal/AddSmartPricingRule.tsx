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
    <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button variant="ghost" size="icon" onClick={() => navigate('/portal/pricing')}>
          <ArrowLeft className="w-5 h-5" />
        </Button>
        <div>
          <h1 className="text-3xl font-bold text-foreground">
            {ruleId ? 'Edit' : 'Add'} Pricing Rule
          </h1>
          <p className="text-muted-foreground mt-1">Configure dynamic pricing for your services</p>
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

      {/* Rule Type Section */}
      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-blue-50/50 to-purple-50/50">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-primary/10 flex items-center justify-center">
              <Zap className="w-5 h-5 text-primary" />
            </div>
            <div>
              <CardTitle className="text-lg">Rule Type</CardTitle>
              <p className="text-sm text-muted-foreground">Choose how you want to adjust prices</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <Select value={formData.type} onValueChange={(value: any) => setFormData({ ...formData, type: value })}>
            <SelectTrigger className="h-12">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              <SelectItem value="time_based">
                <div className="flex items-center gap-3 py-1">
                  <Clock className="w-4 h-4 text-blue-600" />
                  <div>
                    <div className="font-medium">Time-Based Pricing</div>
                    <div className="text-xs text-muted-foreground">Adjust prices during specific hours</div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="day_of_week">
                <div className="flex items-center gap-3 py-1">
                  <Calendar className="w-4 h-4 text-purple-600" />
                  <div>
                    <div className="font-medium">Day-of-Week Pricing</div>
                    <div className="text-xs text-muted-foreground">Weekend surcharges or weekday discounts</div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="last_minute">
                <div className="flex items-center gap-3 py-1">
                  <Zap className="w-4 h-4 text-yellow-600" />
                  <div>
                    <div className="font-medium">Last-Minute Pricing</div>
                    <div className="text-xs text-muted-foreground">Discounts for last-minute bookings</div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="demand_based">
                <div className="flex items-center gap-3 py-1">
                  <TrendingUp className="w-4 h-4 text-green-600" />
                  <div>
                    <div className="font-medium">Demand-Based Pricing</div>
                    <div className="text-xs text-muted-foreground">Auto surge when bookings are high</div>
                  </div>
                </div>
              </SelectItem>
              <SelectItem value="off_peak">
                <div className="flex items-center gap-3 py-1">
                  <CloudRain className="w-4 h-4 text-gray-600" />
                  <div>
                    <div className="font-medium">Off-Peak Discounts</div>
                    <div className="text-xs text-muted-foreground">Attract customers during quiet times</div>
                  </div>
                </div>
              </SelectItem>
            </SelectContent>
          </Select>
        </CardContent>
      </Card>

      {/* Services Section */}
      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-amber-100 flex items-center justify-center">
              <PoundSterling className="w-5 h-5 text-amber-700" />
            </div>
            <div>
              <CardTitle className="text-lg">Apply To Services</CardTitle>
              <p className="text-sm text-muted-foreground">Select which services get this pricing</p>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <div className="space-y-3 border rounded-xl p-4 bg-muted/30 max-h-72 overflow-y-auto">
            <div className="flex items-start space-x-3 pb-3 border-b border-border/50">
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
              <div key={service.id} className="flex items-start space-x-3 py-2.5 hover:bg-background/50 rounded-lg px-2 transition-colors">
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
                    <span className="font-semibold text-foreground">£{parseFloat(service.price).toFixed(2)}</span>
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
              <div className="text-center py-8">
                <p className="text-sm text-muted-foreground">
                  No services available. Please create services first.
                </p>
              </div>
            )}
          </div>
        </CardContent>
      </Card>

      {/* Pricing Adjustment Section */}
      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-orange-100 flex items-center justify-center">
              <TrendingUp className="w-5 h-5 text-orange-700" />
            </div>
            <div>
              <CardTitle className="text-lg">Pricing Adjustment</CardTitle>
              <p className="text-sm text-muted-foreground">Define how much to adjust the price</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-6">
          <div>
            <Label className="text-sm font-semibold mb-3 block">Direction</Label>
            <RadioGroup
              value={formData.modifier_direction}
              onValueChange={(value) => setFormData({ ...formData, modifier_direction: value })}
              className="grid grid-cols-1 sm:grid-cols-2 gap-4"
            >
              <div className={`flex items-center space-x-3 border-2 rounded-xl p-4 transition-all ${
                formData.modifier_direction === 'increase' 
                  ? 'border-green-500 bg-green-50' 
                  : 'border-border hover:border-green-200'
              }`}>
                <RadioGroupItem value="increase" id="increase" />
                <label htmlFor="increase" className="cursor-pointer flex-1">
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-green-600" />
                    Increase Price
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Charge more during this period</p>
                </label>
              </div>
              <div className={`flex items-center space-x-3 border-2 rounded-xl p-4 transition-all ${
                formData.modifier_direction === 'decrease' 
                  ? 'border-orange-500 bg-orange-50' 
                  : 'border-border hover:border-orange-200'
              }`}>
                <RadioGroupItem value="decrease" id="decrease" />
                <label htmlFor="decrease" className="cursor-pointer flex-1">
                  <div className="font-semibold text-sm flex items-center gap-2">
                    <TrendingUp className="w-4 h-4 text-orange-600 rotate-180" />
                    Decrease Price
                  </div>
                  <p className="text-xs text-muted-foreground mt-1">Offer a discount to attract bookings</p>
                </label>
              </div>
            </RadioGroup>
          </div>

          <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
            <div>
              <Label className="text-sm font-semibold mb-2 block">Adjustment Type</Label>
              <Select value={formData.modifier_type} onValueChange={(value: any) => setFormData({ ...formData, modifier_type: value })}>
                <SelectTrigger className="h-11">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="percentage">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Percentage</span>
                      <span className="text-xs text-muted-foreground">(%)</span>
                    </div>
                  </SelectItem>
                  <SelectItem value="fixed">
                    <div className="flex items-center gap-2">
                      <span className="font-medium">Fixed Amount</span>
                      <span className="text-xs text-muted-foreground">(£)</span>
                    </div>
                  </SelectItem>
                </SelectContent>
              </Select>
            </div>
            <div>
              <Label className="text-sm font-semibold mb-2 block">Amount</Label>
              <div className="relative">
                <Input
                  type="number"
                  min="0"
                  step={formData.modifier_type === 'percentage' ? '1' : '0.01'}
                  value={formData.modifier_value}
                  onChange={(e) => setFormData({ ...formData, modifier_value: parseFloat(e.target.value) || 0 })}
                  placeholder={formData.modifier_type === 'percentage' ? 'e.g. 10' : 'e.g. 5.00'}
                  className="h-11"
                />
                <span className="absolute right-3 top-1/2 -translate-y-1/2 text-sm text-muted-foreground">
                  {formData.modifier_type === 'percentage' ? '%' : '£'}
                </span>
              </div>
            </div>
          </div>

          <Alert className="bg-blue-50 border-blue-200">
            <AlertCircle className="h-4 w-4 text-blue-600" />
            <AlertDescription className="text-sm text-blue-900">
              <strong>Example:</strong> A {formData.modifier_direction === 'increase' ? '+' : '-'}{formData.modifier_value}
              {formData.modifier_type === 'percentage' ? '%' : '£'} adjustment on a £50 service = 
              <strong className="ml-1">
                £{(50 + (formData.modifier_direction === 'increase' ? 1 : -1) * 
                  (formData.modifier_type === 'percentage' ? (50 * formData.modifier_value / 100) : formData.modifier_value)).toFixed(2)}
              </strong>
            </AlertDescription>
          </Alert>
        </CardContent>
      </Card>

      {/* Schedule Section */}
      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
        <CardHeader className="pb-4">
          <div className="flex items-center gap-3">
            <div className="w-10 h-10 rounded-full bg-purple-100 flex items-center justify-center">
              <Calendar className="w-5 h-5 text-purple-700" />
            </div>
            <div>
              <CardTitle className="text-lg">Schedule</CardTitle>
              <p className="text-sm text-muted-foreground">Set when this rule is active</p>
            </div>
          </div>
        </CardHeader>
        <CardContent className="space-y-4">
          <RadioGroup
            value={formData.is_recurring ? 'recurring' : 'single'}
            onValueChange={(value) => setFormData({ ...formData, is_recurring: value === 'recurring' })}
            className="grid grid-cols-1 sm:grid-cols-2 gap-4"
          >
            <div className={`flex items-start space-x-3 border-2 rounded-xl p-4 transition-all ${
              formData.is_recurring ? 'border-purple-500 bg-purple-50' : 'border-border hover:border-purple-200'
            }`}>
              <RadioGroupItem value="recurring" id="recurring" className="mt-0.5" />
              <div className="flex-1">
                <label htmlFor="recurring" className="text-sm font-semibold cursor-pointer block">
                  Recurring Rule
                </label>
                <p className="text-xs text-muted-foreground mt-1">Applies every week on selected days</p>
              </div>
            </div>
            <div className={`flex items-start space-x-3 border-2 rounded-xl p-4 transition-all ${
              !formData.is_recurring ? 'border-purple-500 bg-purple-50' : 'border-border hover:border-purple-200'
            }`}>
              <RadioGroupItem value="single" id="single" className="mt-0.5" />
              <div className="flex-1">
                <label htmlFor="single" className="text-sm font-semibold cursor-pointer block">
                  Specific Dates
                </label>
                <p className="text-xs text-muted-foreground mt-1">One-time or date range only</p>
              </div>
            </div>
          </RadioGroup>

          {!formData.is_recurring && (
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4 pt-2">
              <div>
                <Label className="text-sm font-semibold mb-2 block">Start Date *</Label>
                <Input
                  type="date"
                  value={formData.start_date}
                  onChange={(e) => setFormData({ ...formData, start_date: e.target.value })}
                  className="h-11"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">End Date (Optional)</Label>
                <Input
                  type="date"
                  value={formData.end_date}
                  onChange={(e) => setFormData({ ...formData, end_date: e.target.value })}
                  min={formData.start_date}
                  className="h-11"
                />
              </div>
            </div>
          )}
        </CardContent>
      </Card>

      {/* Time Window Section - Conditional */}
      {(formData.type === 'time_based' || formData.type === 'off_peak') && (
        <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-cyan-50/50 to-blue-50/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-cyan-100 flex items-center justify-center">
                <Clock className="w-5 h-5 text-cyan-700" />
              </div>
              <div>
                <CardTitle className="text-lg">Time Window</CardTitle>
                <p className="text-sm text-muted-foreground">Set the active hours for this rule</p>
              </div>
            </div>
          </CardHeader>
          <CardContent className="space-y-5">
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-4">
              <div>
                <Label className="text-sm font-semibold mb-2 block">Start Time *</Label>
                <Input
                  type="time"
                  value={formData.start_time}
                  onChange={(e) => setFormData({ ...formData, start_time: e.target.value })}
                  className="h-11"
                />
              </div>
              <div>
                <Label className="text-sm font-semibold mb-2 block">End Time *</Label>
                <Input
                  type="time"
                  value={formData.end_time}
                  onChange={(e) => setFormData({ ...formData, end_time: e.target.value })}
                  className="h-11"
                />
              </div>
            </div>
            {formData.is_recurring && (
              <div>
                <Label className="text-sm font-semibold mb-3 block">Active Days (optional)</Label>
                <p className="text-xs text-muted-foreground mb-3">Leave empty to apply to all days of the week</p>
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
                      className="min-w-[60px]"
                    >
                      {day.label.substring(0, 3)}
                    </Button>
                  ))}
                </div>
              </div>
            )}
          </CardContent>
        </Card>
      )}

      {/* Day of Week Section - Conditional */}
      {formData.type === 'day_of_week' && formData.is_recurring && (
        <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-violet-50/50 to-purple-50/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-violet-100 flex items-center justify-center">
                <Calendar className="w-5 h-5 text-violet-700" />
              </div>
              <div>
                <CardTitle className="text-lg">Select Days</CardTitle>
                <p className="text-sm text-muted-foreground">Choose which days this pricing applies</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <div className="flex flex-wrap gap-3">
              {DAYS_OF_WEEK.map(day => (
                <Button
                  key={day.value}
                  type="button"
                  size="default"
                  variant={formData.days.includes(day.value) ? "default" : "outline"}
                  onClick={() => {
                    const newDays = formData.days.includes(day.value)
                      ? formData.days.filter(d => d !== day.value)
                      : [...formData.days, day.value];
                    setFormData({ ...formData, days: newDays });
                  }}
                  className="flex-1 min-w-[100px]"
                >
                  {day.label}
                </Button>
              ))}
            </div>
          </CardContent>
        </Card>
      )}

      {/* Last Minute Section - Conditional */}
      {formData.type === 'last_minute' && (
        <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-yellow-50/50 to-amber-50/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-yellow-100 flex items-center justify-center">
                <Zap className="w-5 h-5 text-yellow-700" />
              </div>
              <div>
                <CardTitle className="text-lg">Last-Minute Settings</CardTitle>
                <p className="text-sm text-muted-foreground">Configure booking window</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Label className="text-sm font-semibold mb-2 block">Hours Before Appointment *</Label>
            <Input
              type="number"
              value={formData.last_minute_hours}
              onChange={(e) => setFormData({ ...formData, last_minute_hours: parseInt(e.target.value) })}
              placeholder="e.g. 2"
              className="h-11"
              min="1"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Discount applies when customers book within {formData.last_minute_hours} hour(s) of the appointment
            </p>
          </CardContent>
        </Card>
      )}

      {/* Demand Based Section - Conditional */}
      {formData.type === 'demand_based' && (
        <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-gradient-to-br from-green-50/50 to-emerald-50/50">
          <CardHeader className="pb-4">
            <div className="flex items-center gap-3">
              <div className="w-10 h-10 rounded-full bg-green-100 flex items-center justify-center">
                <TrendingUp className="w-5 h-5 text-green-700" />
              </div>
              <div>
                <CardTitle className="text-lg">Demand Settings</CardTitle>
                <p className="text-sm text-muted-foreground">Configure auto surge pricing</p>
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <Label className="text-sm font-semibold mb-2 block">Demand Threshold (%) *</Label>
            <Input
              type="number"
              value={formData.demand_threshold}
              onChange={(e) => setFormData({ ...formData, demand_threshold: parseInt(e.target.value) })}
              placeholder="e.g. 80"
              min="0"
              max="100"
              className="h-11"
            />
            <p className="text-xs text-muted-foreground mt-2">
              Surge pricing activates when {formData.demand_threshold}% of daily slots are booked
            </p>
          </CardContent>
        </Card>
      )}

      {/* Action Buttons */}
      <div className="flex justify-end gap-3 pt-2">
        <Button type="button" variant="outline" onClick={() => navigate('/portal/pricing')} size="lg">
          Cancel
        </Button>
        <Button type="button" onClick={saveRule} disabled={saving} size="lg">
          <Save className="w-4 h-4 mr-2" />
          {saving ? 'Saving...' : ruleId ? 'Update Rule' : 'Create Rule'}
        </Button>
      </div>
    </div>
  );
}
