import { useState, useEffect } from "react";
import { Plus, Trash2, Clock, Calendar, Zap, TrendingDown, TrendingUp, AlertCircle, Edit } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useNavigate } from "react-router-dom";
import { useIsMobile } from "@/hooks/use-mobile";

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

const DAYS_OF_WEEK = [
  { value: 0, label: 'Sunday', short: 'Sun' },
  { value: 1, label: 'Monday', short: 'Mon' },
  { value: 2, label: 'Tuesday', short: 'Tue' },
  { value: 3, label: 'Wednesday', short: 'Wed' },
  { value: 4, label: 'Thursday', short: 'Thu' },
  { value: 5, label: 'Friday', short: 'Fri' },
  { value: 6, label: 'Saturday', short: 'Sat' },
];

const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')}${period}`;
};

const generateDemoSlots = (rule: PricingRule) => {
  const slots = [];
  const basePrice = 50;
  
  let startHour = 9;
  let endHour = 17;
  
  if (rule.start_time && rule.end_time) {
    const ruleStartHour = parseInt(rule.start_time.split(':')[0]);
    const ruleEndHour = parseInt(rule.end_time.split(':')[0]);
    
    startHour = Math.max(9, ruleStartHour - 1);
    endHour = Math.min(17, ruleEndHour + 1);
    
    if (endHour - startHour < 4) {
      endHour = Math.min(17, startHour + 4);
    }
  }
  
  for (let hour = startHour; hour <= endHour; hour++) {
    for (let minute = 0; minute < 60; minute += 15) {
      const time = `${hour.toString().padStart(2, '0')}:${minute.toString().padStart(2, '0')}`;
      let isAffected = false;
      
      if (rule.start_time && rule.end_time) {
        const slotHour = hour;
        const slotMinute = minute;
        const [startHour, startMinute] = rule.start_time.split(':').map(Number);
        const [endHour, endMinute] = rule.end_time.split(':').map(Number);
        
        const slotTotalMinutes = slotHour * 60 + slotMinute;
        const startTotalMinutes = startHour * 60 + startMinute;
        const endTotalMinutes = endHour * 60 + endMinute;
        
        isAffected = slotTotalMinutes >= startTotalMinutes && slotTotalMinutes < endTotalMinutes;
      }
      
      let price = basePrice;
      let adjustmentAmount = 0;
      if (isAffected) {
        if (rule.price_modifier_type === 'percentage') {
          adjustmentAmount = (basePrice * rule.price_modifier_value / 100);
          price = basePrice + adjustmentAmount;
        } else {
          adjustmentAmount = rule.price_modifier_value;
          price = basePrice + adjustmentAmount;
        }
      }
      
      slots.push({
        time,
        price: price.toFixed(2),
        isAffected,
        originalPrice: basePrice.toFixed(2),
        adjustment: adjustmentAmount > 0 ? `+£${Math.round(adjustmentAmount)}` : adjustmentAmount < 0 ? `-£${Math.abs(Math.round(adjustmentAmount))}` : ''
      });
    }
  }
  
  return slots;
};

export default function SmartPricing() {
  const navigate = useNavigate();
  const isMobile = useIsMobile();
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [rules, setRules] = useState<PricingRule[]>([]);
  const [services, setServices] = useState<any[]>([]);
  const [smartPricingEnabled, setSmartPricingEnabled] = useState(false);
  const [deleteDialogOpen, setDeleteDialogOpen] = useState(false);
  const [ruleToDelete, setRuleToDelete] = useState<string | null>(null);
  const [expandedRules, setExpandedRules] = useState<Set<string>>(new Set());

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      const plan = businessData?.subscription_plan?.toLowerCase() || 'basic';
      const hasAccess = plan.includes('standard') || plan.includes('premium') || plan.includes('advanced');
      
      if (!hasAccess) {
        setLoading(false);
        return;
      }

      const { data: servicesData } = await supabase
        .from('services')
        .select('id, name')
        .eq('business_id', businessData.id)
        .eq('active', true);
      
      setServices(servicesData || []);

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

  const handleDeleteClick = (ruleId: string) => {
    setRuleToDelete(ruleId);
    setDeleteDialogOpen(true);
  };

  const confirmDelete = async () => {
    if (!ruleToDelete) return;

    try {
      const { error } = await supabase
        .from('pricing_rules')
        .delete()
        .eq('id', ruleToDelete);

      if (error) throw error;

      setRules(rules.filter(r => r.id !== ruleToDelete));
      toast.success("Rule deleted successfully");
    } catch (error) {
      console.error('Error deleting rule:', error);
      toast.error("Failed to delete rule");
    } finally {
      setDeleteDialogOpen(false);
      setRuleToDelete(null);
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
      : `${rule.price_modifier_value > 0 ? '+' : ''}£${Math.abs(rule.price_modifier_value)}`;

    const direction = rule.price_modifier_value > 0 ? 'increase' : 'decrease';

    return { modifier, direction };
  };

  const getServiceName = (serviceId: string | null) => {
    if (!serviceId) return 'All Services';
    const service = services.find(s => s.id === serviceId);
    return service?.name || 'Unknown Service';
  };

  const toggleExpandRule = (ruleId: string) => {
    setExpandedRules(prev => {
      const newSet = new Set(prev);
      if (newSet.has(ruleId)) {
        newSet.delete(ruleId);
      } else {
        newSet.add(ruleId);
      }
      return newSet;
    });
  };

  if (loading) {
    return (
      <div className={isMobile ? "p-4 space-y-4" : "p-6 space-y-6"}>
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="space-y-4">
            {Array.from({ length: 3 }).map((_, i) => (
              <div key={i} className="h-24 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const plan = business?.subscription_plan?.toLowerCase() || 'basic';
  const hasAccess = plan.includes('premium');
  const hasActiveRules = rules.some(rule => rule.active);

  if (!hasAccess) {
    return (
      <div className={isMobile ? "w-full pb-8" : "p-6 w-full"}>
        <div className="max-w-3xl mx-auto space-y-4">
          <div className={`flex items-center justify-between ${isMobile ? 'px-4 pt-4' : ''}`}>
            <div>
              <div className="flex items-center gap-2">
                <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>Smart Pricing</h1>
                <Badge variant="secondary" className="text-[10px] h-5">Beta</Badge>
              </div>
              <p className="text-sm text-muted-foreground mt-0.5">Dynamic pricing rules</p>
            </div>
          </div>

          <div className={isMobile ? 'px-4 space-y-4' : 'space-y-4'}>
            <Card className="border-border bg-muted/30">
              <CardContent className="p-4">
                <div className="flex gap-3">
                  <div className="w-10 h-10 bg-primary/10 rounded-lg flex items-center justify-center shrink-0">
                    <AlertCircle className="w-5 h-5 text-primary" />
                  </div>
                  <div className="flex-1 min-w-0">
                    <h3 className="font-medium text-sm mb-1">Premium Feature</h3>
                    <p className="text-xs text-muted-foreground mb-3">
                      Upgrade to Premium to access dynamic pricing and optimize your revenue.
                    </p>
                    <Button size="sm" onClick={() => navigate('/portal/upgrade')}>
                      Upgrade to Premium
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>

            <Card className="border-border">
              <CardHeader className="pb-3">
                <CardTitle className="text-sm font-medium">What is Smart Pricing?</CardTitle>
              </CardHeader>
              <CardContent className="pt-0 space-y-2">
                {[
                  { icon: Clock, label: 'Time-Based', desc: 'Peak hour pricing' },
                  { icon: Calendar, label: 'Day-of-Week', desc: 'Weekend surcharges' },
                  { icon: Zap, label: 'Last-Minute', desc: 'Fill empty slots' },
                  { icon: TrendingUp, label: 'Demand-Based', desc: 'Auto surge pricing' },
                  { icon: TrendingDown, label: 'Off-Peak', desc: 'Quiet time discounts' },
                ].map(({ icon: Icon, label, desc }) => (
                  <div key={label} className="flex items-center gap-2.5 text-xs">
                    <Icon className="w-3.5 h-3.5 text-muted-foreground" />
                    <span className="font-medium">{label}:</span>
                    <span className="text-muted-foreground">{desc}</span>
                  </div>
                ))}
              </CardContent>
            </Card>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className={isMobile ? "w-full pb-8" : "p-6 w-full"}>
      <div className="max-w-3xl mx-auto space-y-4">
        {/* Header */}
        <div className={`flex items-center justify-between gap-2 ${isMobile ? 'px-4 pt-4' : ''}`}>
          <div className="min-w-0">
            <div className="flex items-center gap-2">
              <h1 className={isMobile ? "text-xl font-bold" : "text-2xl font-bold"}>Smart Pricing</h1>
              <Badge className="text-[10px] h-5 bg-emerald-100 text-emerald-700 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-400 dark:border-emerald-800">Beta</Badge>
            </div>
            <p className="text-sm text-muted-foreground mt-0.5">Manage dynamic pricing rules</p>
          </div>
          <Button size={isMobile ? "sm" : "default"} onClick={() => navigate('/portal/pricing/add')}>
            <Plus className="w-4 h-4 mr-1.5" />
            Add
          </Button>
        </div>

        <div className={`space-y-3 ${isMobile ? 'px-4' : ''}`}>
          {/* Global Toggle */}
          <Card className="border-border">
            <CardContent className="p-3">
              <div className="flex items-center justify-between">
                <div className="min-w-0">
                  <Label className="text-sm font-medium">Enable Smart Pricing</Label>
                  <p className="text-xs text-muted-foreground">Apply rules to your services</p>
                </div>
                <Switch checked={smartPricingEnabled} onCheckedChange={toggleGlobalSmartPricing} />
              </div>
            </CardContent>
          </Card>

          {/* Rules List */}
          {rules.length === 0 ? (
            <Card className="border-dashed">
              <CardContent className="py-10 text-center">
                <div className="w-12 h-12 mx-auto mb-3 bg-muted rounded-full flex items-center justify-center">
                  <Zap className="w-6 h-6 text-muted-foreground" />
                </div>
                <h3 className="text-base font-medium mb-1">No pricing rules yet</h3>
                <p className="text-sm text-muted-foreground mb-4">
                  Create your first dynamic pricing rule
                </p>
                <Button size="sm" onClick={() => navigate('/portal/pricing/add')}>
                  <Plus className="w-4 h-4 mr-1.5" />
                  Create Rule
                </Button>
              </CardContent>
            </Card>
          ) : (
            <div className="space-y-2">
              <h2 className="text-xs font-medium text-muted-foreground uppercase tracking-wide">
                Rules ({rules.length})
              </h2>
              {rules.map((rule) => {
                const Icon = getRuleIcon(rule);
                const demoSlots = generateDemoSlots(rule);
                const { modifier, direction } = getRuleDescription(rule);
                const isExpanded = expandedRules.has(rule.id);
                const visibleSlots = isExpanded ? demoSlots : demoSlots.slice(0, isMobile ? 8 : 16);
                const hasMoreSlots = demoSlots.length > (isMobile ? 8 : 16);
                
                return (
                  <Card key={rule.id} className="border-amber-200 dark:border-amber-800">
                    <CardContent className={isMobile ? "p-3" : "p-4"}>
                      <div className="space-y-3">
                        {/* Rule Header */}
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex items-start gap-2.5 flex-1 min-w-0">
                            <div className={`${isMobile ? 'w-8 h-8' : 'w-9 h-9'} rounded-lg bg-amber-100 dark:bg-amber-900/30 flex items-center justify-center shrink-0`}>
                              <Icon className={`${isMobile ? 'w-4 h-4' : 'w-4.5 h-4.5'} text-amber-600 dark:text-amber-400`} />
                            </div>
                            <div className="flex-1 min-w-0">
                              <div className="flex items-center gap-1.5 flex-wrap mb-1">
                                <Badge 
                                  variant="outline" 
                                  className={`text-[10px] h-5 ${
                                    direction === 'increase' 
                                      ? 'border-emerald-200 bg-emerald-50 text-emerald-700 dark:border-emerald-800 dark:bg-emerald-900/30 dark:text-emerald-400' 
                                      : 'border-red-200 bg-red-50 text-red-700 dark:border-red-800 dark:bg-red-900/30 dark:text-red-400'
                                  }`}
                                >
                                  {modifier}
                                </Badge>
                              </div>
                              <p className="text-sm font-medium truncate">
                                {getServiceName(rule.service_id)}
                              </p>
                              {rule.start_time && rule.end_time && (
                                <div className="flex items-center justify-between mt-1.5 text-xs text-muted-foreground w-full">
                                  <span>{formatTime(rule.start_time)} - {formatTime(rule.end_time)}</span>
                                  <span>
                                    {rule.day_of_week !== null 
                                      ? DAYS_OF_WEEK.find(d => d.value === rule.day_of_week)?.label
                                      : 'All days'
                                    }
                                  </span>
                                </div>
                              )}
                            </div>
                          </div>
                          
                          <Switch
                            checked={rule.active}
                            onCheckedChange={() => toggleRuleActive(rule.id, rule.active)}
                          />
                        </div>

                        {/* Preview Grid */}
                        {rule.start_time && rule.end_time && (
                          <div className="bg-muted/50 rounded-lg p-2.5">
                            <div className="flex items-center justify-between mb-2">
                              <div className="flex items-center gap-1.5">
                                <div className="w-1.5 h-1.5 rounded-full bg-primary animate-pulse" />
                                <span className="text-[10px] font-medium text-muted-foreground">Preview</span>
                              </div>
                              {hasMoreSlots && (
                                <button
                                  onClick={() => toggleExpandRule(rule.id)}
                                  className="text-[10px] text-primary hover:underline"
                                >
                                  {isExpanded ? 'Less' : `All ${demoSlots.length}`}
                                </button>
                              )}
                            </div>
                            <div className={`grid gap-1.5 ${isMobile ? 'grid-cols-4' : 'grid-cols-8'}`}>
                              {visibleSlots.map((slot, idx) => (
                                <div
                                  key={idx}
                                  className={`relative text-center py-1.5 px-1 rounded transition-all ${
                                    slot.isAffected
                                      ? 'bg-background border border-amber-400 dark:border-amber-500'
                                      : 'bg-background/50 border border-transparent'
                                  }`}
                                >
                                  <div className="text-[10px] font-medium">
                                    {formatTime(slot.time)}
                                  </div>
                                  {slot.isAffected && slot.adjustment && (
                                    <div className="absolute -top-1 -right-1 bg-amber-500 text-white text-[8px] font-bold px-1 rounded-full">
                                      {slot.adjustment}
                                    </div>
                                  )}
                                </div>
                              ))}
                            </div>
                            <p className="text-[10px] text-muted-foreground mt-2 text-center">
                              {demoSlots.filter(s => s.isAffected).length} slots affected
                            </p>
                          </div>
                        )}

                        {/* Actions */}
                        <div className="flex items-center justify-end gap-1 pt-1 border-t border-border">
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => navigate(`/portal/pricing/add?id=${rule.id}`)}
                            className="h-8 text-xs text-muted-foreground"
                          >
                            <Edit className="w-3.5 h-3.5 mr-1" />
                            Edit
                          </Button>
                          <Button
                            variant="ghost"
                            size="sm"
                            onClick={() => handleDeleteClick(rule.id)}
                            className="h-8 text-xs text-muted-foreground hover:text-destructive"
                          >
                            <Trash2 className="w-3.5 h-3.5 mr-1" />
                            Delete
                          </Button>
                        </div>
                      </div>
                    </CardContent>
                  </Card>
                );
              })}
            </div>
          )}
        </div>
      </div>

      <AlertDialog open={deleteDialogOpen} onOpenChange={setDeleteDialogOpen}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Pricing Rule</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this pricing rule? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={confirmDelete} className="bg-destructive text-destructive-foreground hover:bg-destructive/90">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
