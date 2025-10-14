import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Save } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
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
    service_id: 'all',
    modifier_type: 'percentage',
    modifier_value: 0,
    start_time: '09:00',
    end_time: '17:00',
    days: [] as number[],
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

      const { data: servicesData } = await supabase
        .from('services')
        .select('*')
        .eq('business_id', businessData.id)
        .eq('active', true)
        .order('name');
      
      setServices(servicesData || []);

      if (ruleId) {
        const { data: ruleData } = await supabase
          .from('pricing_rules')
          .select('*')
          .eq('id', ruleId)
          .single();

        if (ruleData) {
          setFormData({
            type: 'time_based',
            service_id: ruleData.service_id || 'all',
            modifier_type: ruleData.price_modifier_type,
            modifier_value: ruleData.price_modifier_value,
            start_time: ruleData.start_time || '09:00',
            end_time: ruleData.end_time || '17:00',
            days: ruleData.day_of_week !== null ? [ruleData.day_of_week] : [],
            start_date: ruleData.start_date || '',
            end_date: ruleData.end_date || '',
            last_minute_hours: 2,
            demand_threshold: 80,
          });
        }
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load data");
    } finally {
      setLoading(false);
    }
  };

  const saveRule = async () => {
    setSaving(true);
    try {
      const ruleData: any = {
        business_id: business.id,
        service_id: formData.service_id === 'all' ? null : formData.service_id,
        price_modifier_type: formData.modifier_type,
        price_modifier_value: formData.modifier_value,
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

      <Card className="border-0 shadow-none">
        <CardHeader className="px-0 md:px-6">
          <CardTitle>Rule Configuration</CardTitle>
        </CardHeader>
        <CardContent className="space-y-6 px-0 md:px-6">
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

          <div>
            <Label>Apply To</Label>
            <Select value={formData.service_id} onValueChange={(value) => setFormData({ ...formData, service_id: value })}>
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
                <Label>Days (optional - leave empty for all days)</Label>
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
