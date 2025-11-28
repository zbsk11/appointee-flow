import { useState, useEffect } from "react";
import { Plus, Trash2, Clock, Calendar, Zap, TrendingDown, TrendingUp, AlertCircle, Edit, PoundSterling } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Switch } from "@/components/ui/switch";
import { Label } from "@/components/ui/label";
import { Alert, AlertDescription } from "@/components/ui/alert";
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
  { value: 0, label: 'Sunday' },
  { value: 1, label: 'Monday' },
  { value: 2, label: 'Tuesday' },
  { value: 3, label: 'Wednesday' },
  { value: 4, label: 'Thursday' },
  { value: 5, label: 'Friday' },
  { value: 6, label: 'Saturday' },
];

const formatTime = (time: string): string => {
  const [hours, minutes] = time.split(':').map(Number);
  const period = hours >= 12 ? 'pm' : 'am';
  const displayHours = hours % 12 || 12;
  return `${displayHours}:${minutes.toString().padStart(2, '0')} ${period}`;
};

const generateDemoSlots = (rule: PricingRule) => {
  const slots = [];
  const basePrice = 50;
  
  // Determine the time range to show
  let startHour = 9;
  let endHour = 17;
  
  // If rule has specific times, center the preview around those times
  if (rule.start_time && rule.end_time) {
    const ruleStartHour = parseInt(rule.start_time.split(':')[0]);
    const ruleEndHour = parseInt(rule.end_time.split(':')[0]);
    
    // Show 1 hour before rule starts and 1 hour after it ends
    startHour = Math.max(9, ruleStartHour - 1);
    endHour = Math.min(17, ruleEndHour + 1);
    
    // Ensure we show at least a 4-hour window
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

      // Load services for display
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

  const plan = business?.subscription_plan?.toLowerCase() || 'basic';
  const hasAccess = plan.includes('standard') || plan.includes('premium') || plan.includes('advanced');
  const hasActiveRules = rules.some(rule => rule.active);

  // Show upgrade message if they don't have access (regardless of whether they have rules)
  if (!hasAccess) {
    return (
      <div className="p-6 md:p-8 space-y-6 max-w-4xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-foreground">Smart Pricing</h1>
            <p className="text-muted-foreground">Dynamic pricing rules for your services</p>
          </div>
          <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 font-medium">
            Beta
          </Badge>
        </div>

        <Card className="bg-gradient-to-br from-orange-50 to-amber-50 border-2 border-orange-200">
          <CardContent className="pt-6">
            <div className="flex items-start gap-4">
              <div className="w-12 h-12 bg-orange-100 rounded-full flex items-center justify-center flex-shrink-0">
                <AlertCircle className="w-6 h-6 text-orange-600" />
              </div>
              <div className="flex-1">
                <h3 className="font-semibold text-orange-900 mb-2">Premium Feature</h3>
                <p className="text-sm text-orange-800 mb-4">
                  Smart Pricing is available on Premium plans. Upgrade your plan to access dynamic pricing features and optimize your revenue with time-based pricing, day-of-week surcharges, and more.
                </p>
                {hasActiveRules && (
                  <div className="mb-4 p-3 bg-red-50 border border-red-200 rounded-md">
                    <p className="text-sm text-red-800 font-medium">
                      ⚠️ You have existing pricing rules that are currently inactive. Upgrade to reactivate them.
                    </p>
                  </div>
                )}
                <Button 
                  variant="outline"
                  className="bg-background border-2 border-orange-500 text-orange-600 hover:bg-orange-50 hover:text-orange-700 hover:border-orange-600"
                  onClick={() => navigate('/portal/upgrade')}
                >
                  Upgrade to Premium
                </Button>
              </div>
            </div>
          </CardContent>
        </Card>

      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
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
    <div className="p-6 md:p-8 space-y-6 max-w-7xl mx-auto">
      <div className="flex items-center justify-between">
        <div>
          <div className="flex items-center gap-2 sm:gap-3">
            <h1 className="text-2xl sm:text-3xl font-bold text-foreground">Smart Pricing</h1>
            <Badge variant="outline" className="bg-green-100 text-green-800 border-green-200 font-medium">
              Beta
            </Badge>
          </div>
          <p className="text-sm sm:text-base text-muted-foreground mt-1">Manage dynamic pricing rules for your services</p>
        </div>
        <Button onClick={() => navigate('/portal/pricing/add')}>
          <Plus className="w-4 h-4 mr-2" />
          Add Rule
        </Button>
      </div>

      <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
        <CardContent className="pt-6">
          <div className="flex items-center justify-between">
            <div>
              <Label className="text-sm sm:text-base font-semibold text-foreground">Enable Smart Pricing</Label>
              <p className="text-xs sm:text-sm text-muted-foreground mt-1">
                Apply dynamic pricing rules to your services
              </p>
            </div>
            <Switch checked={smartPricingEnabled} onCheckedChange={toggleGlobalSmartPricing} />
          </div>
        </CardContent>
      </Card>

      {rules.length === 0 ? (
        <Card className="border border-border rounded-2xl hover:shadow-lg transition-shadow bg-muted/30">
          <CardContent className="py-16 text-center">
            <div className="w-20 h-20 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
              <Zap className="w-10 h-10 text-muted-foreground" />
            </div>
            <h3 className="text-xl font-bold text-foreground mb-2">No pricing rules yet</h3>
            <p className="text-muted-foreground mb-6 max-w-md mx-auto">
              Create your first dynamic pricing rule to optimize revenue. Set up time-based pricing, day-of-week surcharges, last-minute discounts, and more.
            </p>
            <Button onClick={() => navigate('/portal/pricing/add')}>
              <Plus className="w-4 h-4 mr-2" />
              Create Your First Rule
            </Button>
          </CardContent>
        </Card>
      ) : (
        <div className="space-y-6">
          <h2 className="text-lg sm:text-xl font-bold text-foreground mb-2">Active Rules</h2>
          {rules.map((rule) => {
            const Icon = getRuleIcon(rule);
            const demoSlots = generateDemoSlots(rule);
            const { modifier, direction } = getRuleDescription(rule);
            const isExpanded = expandedRules.has(rule.id);
            const visibleSlots = isExpanded ? demoSlots : demoSlots.slice(0, 16);
            const hasMoreSlots = demoSlots.length > 16;
            
            return (
              <Card key={rule.id} className="border border-border rounded-2xl hover:shadow-lg transition-shadow">
                <CardContent className="p-6 md:p-8">
                  <div className="space-y-6">
                    <div className="flex flex-col sm:flex-row sm:items-start justify-between gap-6">
                      <div className="flex items-start gap-5 flex-1">
                        <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center flex-shrink-0">
                          <Icon className="w-5 h-5 text-primary" />
                        </div>
                        <div className="flex-1 min-w-0 space-y-4">
                          <div>
                            <div className="flex items-center gap-2 flex-wrap mb-3">
                              <Badge 
                                variant={rule.active ? "default" : "outline"} 
                                className="text-xs font-semibold"
                              >
                                {rule.active ? 'Active' : 'Inactive'}
                              </Badge>
                              <Badge 
                                variant="outline" 
                                className={`text-xs font-semibold ${
                                  direction === 'increase' 
                                    ? 'border-green-200 bg-green-50 text-green-700' 
                                    : 'border-orange-200 bg-orange-50 text-orange-700'
                                }`}
                              >
                                {direction === 'increase' ? '↑' : '↓'} {modifier}
                              </Badge>
                            </div>
                            <p className="text-sm sm:text-base font-bold text-foreground">
                              {getServiceName(rule.service_id)}
                            </p>
                          </div>
                          
                          {rule.start_time && rule.end_time && (
                            <div className="flex flex-wrap items-center gap-x-3 gap-y-2 text-xs sm:text-sm">
                              <div className="flex items-center gap-1.5 text-muted-foreground">
                                <Clock className="w-4 h-4" />
                                <span className="font-medium">
                                  {formatTime(rule.start_time)} - {formatTime(rule.end_time)}
                                </span>
                              </div>
                              {rule.day_of_week !== null && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <Calendar className="w-4 h-4" />
                                  <span className="font-medium">
                                    {DAYS_OF_WEEK.find(d => d.value === rule.day_of_week)?.label}
                                  </span>
                                </div>
                              )}
                              {rule.day_of_week === null && (
                                <div className="flex items-center gap-1.5 text-muted-foreground">
                                  <Calendar className="w-4 h-4" />
                                  <span className="font-medium">All days</span>
                                </div>
                              )}
                            </div>
                          )}
                        </div>
                      </div>
                      <div className="flex items-center gap-3 flex-shrink-0">
                        <Switch
                          checked={rule.active}
                          onCheckedChange={() => toggleRuleActive(rule.id, rule.active)}
                        />
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => navigate(`/portal/pricing/add?id=${rule.id}`)}
                        >
                          <Edit className="w-4 h-4 text-muted-foreground" />
                        </Button>
                        <Button
                          variant="ghost"
                          size="sm"
                          onClick={() => handleDeleteClick(rule.id)}
                        >
                          <Trash2 className="w-4 h-4 text-muted-foreground" />
                        </Button>
                      </div>
                    </div>

                    {rule.start_time && rule.end_time && (
                      <div className="bg-gradient-to-br from-muted/30 to-muted/50 rounded-xl p-3 sm:p-6">
                        <div className="flex items-center justify-between mb-4">
                          <div className="flex items-center gap-2">
                            <div className="w-2 h-2 rounded-full bg-primary animate-pulse" />
                            <p className="text-sm font-semibold text-foreground">Live Preview</p>
                          </div>
                          {hasMoreSlots && (
                            <Button
                              variant="ghost"
                              size="sm"
                              onClick={() => toggleExpandRule(rule.id)}
                              className="text-xs"
                            >
                              {isExpanded ? 'Show Less' : `Show All ${demoSlots.length} Slots`}
                            </Button>
                          )}
                        </div>
                        <div className="grid grid-cols-3 sm:grid-cols-4 md:grid-cols-6 lg:grid-cols-8 gap-2 sm:gap-3">
                          {visibleSlots.map((slot, idx) => (
                            <div
                              key={idx}
                              className={`relative text-center p-2 sm:p-2.5 rounded-lg transition-all ${
                                slot.isAffected
                                  ? 'bg-background border-2 border-orange-500 shadow-sm'
                                  : 'bg-muted border border-border'
                              }`}
                            >
                              <div className="text-[10px] sm:text-xs font-semibold text-foreground">
                                {formatTime(slot.time)}
                              </div>
                              {slot.isAffected && slot.adjustment && (
                                <div className="absolute -top-1.5 -right-1.5 bg-orange-500 text-white text-[8px] sm:text-[10px] font-bold px-1 sm:px-1.5 py-0.5 rounded-full shadow-md">
                                  {slot.adjustment}
                                </div>
                              )}
                            </div>
                          ))}
                        </div>
                        <p className="text-[10px] sm:text-xs text-muted-foreground mt-2 sm:mt-3 text-center">
                          {demoSlots.filter(s => s.isAffected).length} slot(s) affected • Base price: £50
                        </p>
                      </div>
                    )}
                  </div>
                </CardContent>
              </Card>
            );
          })}
        </div>
      )}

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
