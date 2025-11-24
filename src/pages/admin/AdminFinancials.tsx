import { useQuery } from "@tanstack/react-query";
import { getBusinessFinancials } from "@/lib/admin-queries";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import {
  Table,
  TableBody,
  TableCell,
  TableHead,
  TableHeader,
  TableRow,
} from "@/components/ui/table";
import { Badge } from "@/components/ui/badge";
import { Loader2, TrendingUp, DollarSign, Users, Calendar } from "lucide-react";
import { format } from "date-fns";

export default function AdminFinancials() {
  const { data: financials, isLoading } = useQuery({
    queryKey: ["admin-financials"],
    queryFn: getBusinessFinancials,
  });

  if (isLoading) {
    return (
      <div className="flex items-center justify-center h-96">
        <Loader2 className="h-8 w-8 animate-spin" />
      </div>
    );
  }

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-3xl font-bold tracking-tight">Financial Overview</h2>
        <p className="text-muted-foreground">
          Platform revenue, payments, and business subscriptions
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Total Revenue</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              £{(financials?.totalRevenue || 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              From {financials?.totalPayments || 0} payments
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Platform Fees</CardTitle>
            <TrendingUp className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              £{(financials?.platformFees || 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Commission earned
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Using Deposits</CardTitle>
            <Users className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">{financials?.usingDeposits || 0}</div>
            <p className="text-xs text-muted-foreground">
              {financials?.notUsingDeposits || 0} not using deposits
            </p>
          </CardContent>
        </Card>

        <Card>
          <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
            <CardTitle className="text-sm font-medium">Net to Business</CardTitle>
            <DollarSign className="h-4 w-4 text-muted-foreground" />
          </CardHeader>
          <CardContent>
            <div className="text-2xl font-bold">
              £{(financials?.netToBusinesses || 0).toFixed(2)}
            </div>
            <p className="text-xs text-muted-foreground">
              Paid to businesses
            </p>
          </CardContent>
        </Card>
      </div>

      <Card>
        <CardHeader>
          <CardTitle>Business Subscriptions</CardTitle>
          <CardDescription>
            Manage business plans and subscription status
          </CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Business Name</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Deposits</TableHead>
                <TableHead>Deposit Amount</TableHead>
                <TableHead>Created</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {financials?.businesses?.map((business: any) => (
                <TableRow key={business.id}>
                  <TableCell className="font-medium">{business.name}</TableCell>
                  <TableCell>
                    <Badge variant="outline">
                      {business.subscription_plan || "basic_monthly"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        business.subscription_status === "active"
                          ? "bg-green-500"
                          : "bg-red-500"
                      }
                    >
                      {business.subscription_status || "active"}
                    </Badge>
                  </TableCell>
                  <TableCell>
                    {business.deposit_required ? (
                      <Badge className="bg-blue-500">Enabled</Badge>
                    ) : (
                      <Badge variant="outline">Disabled</Badge>
                    )}
                  </TableCell>
                  <TableCell>
                    {business.deposit_required
                      ? `£${business.deposit_amount || 0}`
                      : "-"}
                  </TableCell>
                  <TableCell>
                    <div className="flex items-center gap-2">
                      <Calendar className="h-4 w-4 text-muted-foreground" />
                      {format(new Date(business.created_at), "MMM dd, yyyy")}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>

      <Card>
        <CardHeader>
          <CardTitle>Recent Payments</CardTitle>
          <CardDescription>Latest payment transactions</CardDescription>
        </CardHeader>
        <CardContent>
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead>Date</TableHead>
                <TableHead>Business</TableHead>
                <TableHead>Type</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Platform Fee</TableHead>
                <TableHead>Net to Business</TableHead>
                <TableHead>Status</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {financials?.payments?.slice(0, 20).map((payment: any) => (
                <TableRow key={payment.id}>
                  <TableCell>
                    {format(new Date(payment.created_at), "MMM dd, yyyy HH:mm")}
                  </TableCell>
                  <TableCell className="font-medium">
                    {payment.businesses?.name || "N/A"}
                  </TableCell>
                  <TableCell>
                    <Badge variant="outline">{payment.kind}</Badge>
                  </TableCell>
                  <TableCell>£{Number(payment.amount).toFixed(2)}</TableCell>
                  <TableCell className="text-muted-foreground">
                    £{Number(payment.platform_fee_amount).toFixed(2)}
                  </TableCell>
                  <TableCell className="font-medium">
                    £{Number(payment.net_amount_to_business).toFixed(2)}
                  </TableCell>
                  <TableCell>
                    <Badge
                      className={
                        payment.status === "succeeded"
                          ? "bg-green-500"
                          : "bg-yellow-500"
                      }
                    >
                      {payment.status}
                    </Badge>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </CardContent>
      </Card>
    </div>
  );
}
