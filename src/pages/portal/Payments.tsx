import { useState, useEffect } from "react";
import { CreditCard, TrendingUp, Calendar, Filter, Download } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Payments() {
  const [business, setBusiness] = useState<any>(null);
  const [payments, setPayments] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [statusFilter, setStatusFilter] = useState("all");
  const [periodFilter, setPeriodFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const { data: paymentsData } = await supabase
          .from('payments')
          .select(`
            *,
            appointments (
              id,
              start_at,
              customers (
                full_name,
                email
              ),
              services (
                name
              )
            )
          `)
          .eq('business_id', businessData.id)
          .order('created_at', { ascending: false });

        setPayments(paymentsData || []);
      }
    } catch (error) {
      console.error('Error loading payments:', error);
      toast.error("Failed to load payments");
    } finally {
      setLoading(false);
    }
  };

  const filteredPayments = payments.filter(payment => {
    if (statusFilter !== "all" && payment.status !== statusFilter) {
      return false;
    }

    if (periodFilter !== "all") {
      const paymentDate = new Date(payment.created_at);
      const now = new Date();
      
      switch (periodFilter) {
        case "today":
          return paymentDate.toDateString() === now.toDateString();
        case "week":
          const weekAgo = new Date(now.getTime() - 7 * 24 * 60 * 60 * 1000);
          return paymentDate >= weekAgo;
        case "month":
          const monthAgo = new Date(now.getTime() - 30 * 24 * 60 * 60 * 1000);
          return paymentDate >= monthAgo;
        default:
          return true;
      }
    }

    return true;
  });

  const getStats = () => {
    const totalRevenue = filteredPayments.reduce((sum, p) => sum + (p.amount || 0), 0);
    const totalFees = filteredPayments.reduce((sum, p) => sum + (p.platform_fee_amount || 0), 0);
    const netAmount = filteredPayments.reduce((sum, p) => sum + (p.net_amount_to_business || 0), 0);
    const transactionCount = filteredPayments.length;

    return { totalRevenue, totalFees, netAmount, transactionCount };
  };

  const getStatusColor = (status: string) => {
    switch (status) {
      case "succeeded":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "failed":
        return "bg-red-100 text-red-800 border-red-200";
      case "refunded":
        return "bg-gray-100 text-gray-800 border-gray-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  const getKindColor = (kind: string) => {
    switch (kind) {
      case "payment":
        return "bg-blue-100 text-blue-800 border-blue-200";
      case "refund":
        return "bg-orange-100 text-orange-800 border-orange-200";
      case "payout":
        return "bg-purple-100 text-purple-800 border-purple-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
            {Array.from({ length: 4 }).map((_, i) => (
              <div key={i} className="h-32 bg-muted rounded"></div>
            ))}
          </div>
        </div>
      </div>
    );
  }

  const stats = getStats();

  return (
    <div className="p-6 space-y-6">
      {/* Header */}
      <div className="flex items-center justify-between">
        <div>
          <h1 className="text-3xl font-bold text-brand-primary">Payments</h1>
          <p className="text-muted-foreground">Track your revenue and transaction history</p>
        </div>
        <Button variant="outline">
          <Download className="w-4 h-4 mr-2" />
          Export
        </Button>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-4 gap-4">
        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-green-600">
                  £{stats.totalRevenue.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Total Revenue</div>
              </div>
              <TrendingUp className="w-8 h-8 text-green-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-blue-600">
                  £{stats.netAmount.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Net Amount</div>
              </div>
              <CreditCard className="w-8 h-8 text-blue-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-orange-600">
                  £{stats.totalFees.toFixed(2)}
                </div>
                <div className="text-sm text-muted-foreground">Platform Fees</div>
              </div>
              <Filter className="w-8 h-8 text-orange-600" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-card border-card-border shadow-sm">
          <CardContent className="p-4">
            <div className="flex items-center justify-between">
              <div>
                <div className="text-2xl font-bold text-purple-600">
                  {stats.transactionCount}
                </div>
                <div className="text-sm text-muted-foreground">Transactions</div>
              </div>
              <Calendar className="w-8 h-8 text-purple-600" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Filters */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardContent className="p-4">
          <div className="flex flex-col md:flex-row gap-4">
            <Select value={statusFilter} onValueChange={setStatusFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by status" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Statuses</SelectItem>
                <SelectItem value="succeeded">Succeeded</SelectItem>
                <SelectItem value="pending">Pending</SelectItem>
                <SelectItem value="failed">Failed</SelectItem>
                <SelectItem value="refunded">Refunded</SelectItem>
              </SelectContent>
            </Select>

            <Select value={periodFilter} onValueChange={setPeriodFilter}>
              <SelectTrigger className="w-full md:w-48">
                <SelectValue placeholder="Filter by period" />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="all">All Time</SelectItem>
                <SelectItem value="today">Today</SelectItem>
                <SelectItem value="week">This Week</SelectItem>
                <SelectItem value="month">This Month</SelectItem>
              </SelectContent>
            </Select>
          </div>
        </CardContent>
      </Card>

      {/* Payments Table */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardHeader>
          <CardTitle>Transaction History ({filteredPayments.length})</CardTitle>
        </CardHeader>
        <CardContent>
          {filteredPayments.length > 0 ? (
            <Table>
              <TableHeader>
                <TableRow>
                  <TableHead>Date</TableHead>
                  <TableHead>Customer</TableHead>
                  <TableHead>Service</TableHead>
                  <TableHead>Type</TableHead>
                  <TableHead>Amount</TableHead>
                  <TableHead>Fees</TableHead>
                  <TableHead>Net</TableHead>
                  <TableHead>Status</TableHead>
                </TableRow>
              </TableHeader>
              <TableBody>
                {filteredPayments.map((payment) => (
                  <TableRow key={payment.id}>
                    <TableCell>
                      {new Date(payment.created_at).toLocaleDateString()}
                    </TableCell>
                    <TableCell>
                      <div>
                        <div className="font-medium">
                          {payment.appointments?.customers?.full_name || 'N/A'}
                        </div>
                        <div className="text-sm text-muted-foreground">
                          {payment.appointments?.customers?.email}
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      {payment.appointments?.services?.name || 'N/A'}
                    </TableCell>
                    <TableCell>
                      <Badge className={getKindColor(payment.kind)}>
                        {payment.kind}
                      </Badge>
                    </TableCell>
                    <TableCell className="font-medium">
                      £{payment.amount?.toFixed(2)}
                    </TableCell>
                    <TableCell className="text-orange-600">
                      -£{payment.platform_fee_amount?.toFixed(2)}
                    </TableCell>
                    <TableCell className="font-medium text-green-600">
                      £{payment.net_amount_to_business?.toFixed(2)}
                    </TableCell>
                    <TableCell>
                      <Badge className={getStatusColor(payment.status)}>
                        {payment.status}
                      </Badge>
                    </TableCell>
                  </TableRow>
                ))}
              </TableBody>
            </Table>
          ) : (
            <div className="text-center py-8">
              <CreditCard className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="text-lg font-medium text-card-foreground mb-2">No payments found</h3>
              <p className="text-muted-foreground">Your payment transactions will appear here.</p>
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}