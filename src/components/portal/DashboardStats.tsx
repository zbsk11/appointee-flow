import { useState, useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { MoreHorizontal } from "lucide-react";
import { Button } from "@/components/ui/button";
import { getWeeklyRevenue, getTopServices, getRecentCustomers } from "@/lib/portal-queries";

interface DashboardStatsProps {
  businessId: string;
  currency?: string;
}

// Pastel colors for the charts
const CHART_COLORS = {
  completed: 'hsl(var(--chart-1))',
  pending: 'hsl(var(--chart-2))',
  bars: [
    'hsl(262, 80%, 70%)', // purple
    'hsl(200, 80%, 60%)', // blue
    'hsl(35, 90%, 60%)',  // amber
    'hsl(150, 60%, 55%)', // emerald
  ]
};

export function DashboardStats({ businessId, currency = '£' }: DashboardStatsProps) {
  const navigate = useNavigate();
  const [weeklyRevenue, setWeeklyRevenue] = useState<any[]>([]);
  const [topServices, setTopServices] = useState<any[]>([]);
  const [recentCustomers, setRecentCustomers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadData = async () => {
      try {
        const [revenue, services, customers] = await Promise.all([
          getWeeklyRevenue(businessId),
          getTopServices(businessId, 4),
          getRecentCustomers(businessId, 4)
        ]);
        setWeeklyRevenue(revenue);
        setTopServices(services);
        setRecentCustomers(customers);
      } catch (error) {
        console.error('Error loading dashboard stats:', error);
      } finally {
        setLoading(false);
      }
    };

    loadData();
  }, [businessId]);

  if (loading) {
    return (
      <div className="grid md:grid-cols-3 gap-4 md:gap-6">
        {[1, 2, 3].map((i) => (
          <div key={i} className="bg-card border border-border rounded-2xl p-6 animate-pulse">
            <div className="h-4 bg-muted rounded w-1/3 mb-2" />
            <div className="h-40 bg-muted rounded mt-4" />
          </div>
        ))}
      </div>
    );
  }

  // Calculate max revenue for chart scaling
  const maxRevenue = Math.max(...weeklyRevenue.map(d => d.total), 1);
  const totalWeeklyRevenue = weeklyRevenue.reduce((sum, d) => sum + d.total, 0);
  const totalCompleted = weeklyRevenue.reduce((sum, d) => sum + d.completed, 0);
  const totalPending = weeklyRevenue.reduce((sum, d) => sum + d.pending, 0);

  // Format currency for chart labels
  const formatChartValue = (value: number) => {
    if (value >= 1000) return `${currency}${(value / 1000).toFixed(0)}k`;
    return `${currency}${value.toFixed(0)}`;
  };

  return (
    <div className="grid md:grid-cols-3 gap-4 md:gap-6">
      {/* Total Revenue Card */}
      <div className="bg-card border border-border rounded-2xl p-5 md:p-6">
        <h3 className="text-base md:text-lg font-semibold text-foreground mb-5">Total Revenue</h3>
        
        {/* Bar Chart */}
        <div className="h-40 flex items-end justify-between gap-2 md:gap-3">
          {weeklyRevenue.map((day, idx) => {
            const heightPercent = maxRevenue > 0 ? (day.total / maxRevenue) * 100 : 0;
            const completedPercent = day.total > 0 ? (day.completed / day.total) * heightPercent : 0;
            const pendingPercent = day.total > 0 ? (day.pending / day.total) * heightPercent : 0;
            
            return (
              <div key={day.day} className="flex-1 flex flex-col items-center gap-1.5">
                <div className="w-full h-32 flex items-end justify-center gap-0.5">
                  {/* Completed bar */}
                  <div 
                    className="w-[45%] rounded-t-sm transition-all duration-300"
                    style={{ 
                      height: `${completedPercent}%`,
                      backgroundColor: 'hsl(200, 80%, 60%)',
                      minHeight: day.completed > 0 ? '4px' : '0'
                    }}
                  />
                  {/* Pending bar */}
                  <div 
                    className="w-[45%] rounded-t-sm transition-all duration-300"
                    style={{ 
                      height: `${pendingPercent}%`,
                      backgroundColor: 'hsl(160, 70%, 55%)',
                      minHeight: day.pending > 0 ? '4px' : '0'
                    }}
                  />
                </div>
                <span className="text-[10px] md:text-xs text-muted-foreground">{day.day}</span>
              </div>
            );
          })}
        </div>

        {/* Legend */}
        <div className="flex items-center justify-center gap-4 mt-4 pt-4 border-t border-border">
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'hsl(200, 80%, 60%)' }} />
            <span className="text-[10px] md:text-xs text-muted-foreground">Completed</span>
          </div>
          <div className="flex items-center gap-1.5">
            <div className="w-2.5 h-2.5 rounded-full" style={{ backgroundColor: 'hsl(160, 70%, 55%)' }} />
            <span className="text-[10px] md:text-xs text-muted-foreground">Pending</span>
          </div>
        </div>
      </div>

      {/* Top Services Card */}
      <div className="bg-card border border-border rounded-2xl p-5 md:p-6">
        <h3 className="text-base md:text-lg font-semibold text-foreground mb-5">Top Services</h3>
        
        {topServices.length > 0 ? (
          <div className="space-y-4">
            {/* Table Header */}
            <div className="flex items-center text-[10px] md:text-xs text-muted-foreground pb-2">
              <span className="w-6">#</span>
              <span className="flex-1">Name</span>
              <span className="w-24 text-center">Popularity</span>
              <span className="w-12 text-right">Sales</span>
            </div>

            {/* Service Rows */}
            {topServices.map((service, idx) => (
              <div key={service.id} className="flex items-center gap-2">
                <span className="w-6 text-xs md:text-sm text-muted-foreground">
                  {String(service.rank).padStart(2, '0')}
                </span>
                <span className="flex-1 text-xs md:text-sm font-medium text-foreground truncate">
                  {service.name}
                </span>
                <div className="w-24 flex items-center gap-2">
                  <div className="flex-1 h-2 bg-muted rounded-full overflow-hidden">
                    <div 
                      className="h-full rounded-full transition-all duration-500"
                      style={{ 
                        width: `${service.percentage}%`,
                        backgroundColor: CHART_COLORS.bars[idx % CHART_COLORS.bars.length]
                      }}
                    />
                  </div>
                </div>
                <span 
                  className="w-12 text-right text-[10px] md:text-xs font-medium px-1.5 py-0.5 rounded"
                  style={{ 
                    backgroundColor: `${CHART_COLORS.bars[idx % CHART_COLORS.bars.length]}20`,
                    color: CHART_COLORS.bars[idx % CHART_COLORS.bars.length]
                  }}
                >
                  {service.percentage}%
                </span>
              </div>
            ))}
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No bookings this month</p>
          </div>
        )}

        <div className="pt-4 mt-4 border-t border-border">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs w-full"
            onClick={() => navigate("/portal/services")}
          >
            View all services
          </Button>
        </div>
      </div>

      {/* Recent Customers Card */}
      <div className="bg-card border border-border rounded-2xl p-5 md:p-6">
        <div className="flex items-center justify-between mb-5">
          <div>
            <h3 className="text-base md:text-lg font-semibold text-foreground">New Customers</h3>
            <p className="text-[10px] md:text-xs text-muted-foreground">
              You have {recentCustomers.filter(c => c.isNew).length} new this month
            </p>
          </div>
        </div>
        
        {recentCustomers.length > 0 ? (
          <div className="space-y-3">
            {recentCustomers.map((customer) => (
              <div key={customer.id} className="flex items-center gap-3">
                {/* Avatar */}
                <div className="w-9 h-9 md:w-10 md:h-10 rounded-full bg-gradient-to-br from-primary/20 to-primary/40 flex items-center justify-center shrink-0">
                  <span className="text-xs md:text-sm font-semibold text-primary">
                    {customer.name.split(' ').map((n: string) => n[0]).join('').toUpperCase().slice(0, 2)}
                  </span>
                </div>
                
                {/* Info */}
                <div className="flex-1 min-w-0">
                  <p className="text-xs md:text-sm font-medium text-foreground truncate">
                    {customer.name}
                  </p>
                  <p className="text-[10px] md:text-xs text-muted-foreground truncate">
                    {customer.bookingCount} booking{customer.bookingCount !== 1 ? 's' : ''} • {currency}{customer.totalSpent.toFixed(0)}
                  </p>
                </div>
                
                {/* Status Badge */}
                {customer.isNew ? (
                  <span className="px-2 py-0.5 text-[10px] font-medium bg-emerald-100 dark:bg-emerald-900/30 text-emerald-700 dark:text-emerald-400 rounded-full">
                    New
                  </span>
                ) : (
                  <button className="p-1.5 rounded-full hover:bg-muted transition-colors">
                    <MoreHorizontal className="w-4 h-4 text-muted-foreground" />
                  </button>
                )}
              </div>
            ))}
          </div>
        ) : (
          <div className="h-40 flex items-center justify-center">
            <p className="text-sm text-muted-foreground">No customers yet</p>
          </div>
        )}

        <div className="pt-4 mt-4 border-t border-border">
          <Button 
            variant="ghost" 
            size="sm" 
            className="text-xs w-full"
            onClick={() => navigate("/portal/bookings")}
          >
            View all customers
          </Button>
        </div>
      </div>
    </div>
  );
}