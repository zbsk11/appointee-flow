import { useState } from "react";
import { 
  TrendingUp, 
  Calendar, 
  DollarSign, 
  Star,
  Users,
  Clock,
  Plus,
  ArrowUp,
  ArrowDown,
  MoreHorizontal
} from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

const statsCards = [
  {
    title: "Total Bookings",
    value: "127",
    change: "+12%",
    changeType: "increase" as const,
    period: "vs last month",
    icon: Calendar,
    gradient: "from-blue-500 to-blue-600"
  },
  {
    title: "Revenue",
    value: "£2,456",
    change: "+8%",
    changeType: "increase" as const,
    period: "vs last month",
    icon: DollarSign,
    gradient: "from-green-500 to-green-600"
  },
  {
    title: "New Customers",
    value: "23",
    change: "+15%",
    changeType: "increase" as const,
    period: "vs last month",
    icon: Users,
    gradient: "from-purple-500 to-purple-600"
  },
  {
    title: "Average Rating",
    value: "4.8",
    change: "+0.2",
    changeType: "increase" as const,
    period: "vs last month",
    icon: Star,
    gradient: "from-yellow-500 to-orange-500"
  }
];

const recentBookings = [
  {
    id: 1,
    customer: "Sarah Johnson",
    service: "Hair Cut & Style",
    time: "10:00 AM",
    date: "Today",
    status: "confirmed" as const,
    avatar: ""
  },
  {
    id: 2,
    customer: "Mike Chen",
    service: "Beard Trim",
    time: "2:30 PM",
    date: "Today",
    status: "pending" as const,
    avatar: ""
  },
  {
    id: 3,
    customer: "Emma Wilson",
    service: "Full Color",
    time: "11:00 AM",
    date: "Tomorrow",
    status: "confirmed" as const,
    avatar: ""
  },
  {
    id: 4,
    customer: "James Brown",
    service: "Men's Cut",
    time: "3:00 PM",
    date: "Tomorrow",
    status: "confirmed" as const,
    avatar: ""
  }
];

const quickActions = [
  { label: "Add New Service", icon: Plus, action: () => console.log("Add service") },
  { label: "Update Hours", icon: Clock, action: () => console.log("Update hours") },
  { label: "View Analytics", icon: TrendingUp, action: () => console.log("View analytics") }
];

export default function Dashboard() {
  const [timeRange, setTimeRange] = useState("month");

  const getStatusColor = (status: string) => {
    switch (status) {
      case "confirmed":
        return "bg-green-100 text-green-800 border-green-200";
      case "pending":
        return "bg-yellow-100 text-yellow-800 border-yellow-200";
      case "cancelled":
        return "bg-red-100 text-red-800 border-red-200";
      default:
        return "bg-gray-100 text-gray-800 border-gray-200";
    }
  };

  return (
    <div className="p-6 space-y-6">
      {/* Welcome Header */}
      <div className="space-y-2">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-3xl font-bold text-brand-primary">
              Good morning, John! 👋
            </h1>
            <p className="text-muted-foreground">
              Here's what's happening with your business today.
            </p>
          </div>
          <div className="flex items-center space-x-2">
            <Button variant="outline" size="sm">
              Export Data
            </Button>
            <Button className="bg-primary text-primary-foreground">
              <Plus className="w-4 h-4 mr-2" />
              New Booking
            </Button>
          </div>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
        {statsCards.map((stat, index) => {
          const Icon = stat.icon;
          const isIncrease = stat.changeType === "increase";
          
          return (
            <Card key={index} className="bg-card border-card-border shadow-sm hover:shadow-md transition-shadow">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="space-y-2">
                    <p className="text-sm font-medium text-muted-foreground">
                      {stat.title}
                    </p>
                    <div className="space-y-1">
                      <p className="text-2xl font-bold text-card-foreground">
                        {stat.value}
                      </p>
                      <div className="flex items-center space-x-1">
                        {isIncrease ? (
                          <ArrowUp className="w-3 h-3 text-green-500" />
                        ) : (
                          <ArrowDown className="w-3 h-3 text-red-500" />
                        )}
                        <span className={`text-xs font-medium ${
                          isIncrease ? "text-green-600" : "text-red-600"
                        }`}>
                          {stat.change}
                        </span>
                        <span className="text-xs text-muted-foreground">
                          {stat.period}
                        </span>
                      </div>
                    </div>
                  </div>
                  <div className={`w-12 h-12 rounded-xl bg-gradient-to-br ${stat.gradient} flex items-center justify-center`}>
                    <Icon className="w-6 h-6 text-white" />
                  </div>
                </div>
              </CardContent>
            </Card>
          );
        })}
      </div>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        {/* Recent Bookings */}
        <Card className="lg:col-span-2 bg-card border-card-border shadow-sm">
          <CardHeader className="pb-4">
            <div className="flex items-center justify-between">
              <CardTitle className="text-xl font-semibold text-card-foreground">
                Recent Bookings
              </CardTitle>
              <Button variant="ghost" size="sm">
                View All
              </Button>
            </div>
          </CardHeader>
          <CardContent className="space-y-4">
            {recentBookings.map((booking) => (
              <div key={booking.id} className="flex items-center justify-between p-4 rounded-lg bg-muted/30 hover:bg-muted/50 transition-colors">
                <div className="flex items-center space-x-4">
                  <Avatar className="w-10 h-10">
                    <AvatarImage src={booking.avatar} />
                    <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                      {booking.customer.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <p className="font-medium text-card-foreground">
                      {booking.customer}
                    </p>
                    <p className="text-sm text-muted-foreground">
                      {booking.service}
                    </p>
                  </div>
                </div>
                <div className="flex items-center space-x-4">
                  <div className="text-right">
                    <p className="text-sm font-medium text-card-foreground">
                      {booking.time}
                    </p>
                    <p className="text-xs text-muted-foreground">
                      {booking.date}
                    </p>
                  </div>
                  <Badge className={getStatusColor(booking.status)}>
                    {booking.status}
                  </Badge>
                  <Button variant="ghost" size="sm">
                    <MoreHorizontal className="w-4 h-4" />
                  </Button>
                </div>
              </div>
            ))}
          </CardContent>
        </Card>

        {/* Quick Actions */}
        <Card className="bg-card border-card-border shadow-sm">
          <CardHeader className="pb-4">
            <CardTitle className="text-xl font-semibold text-card-foreground">
              Quick Actions
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-3">
            {quickActions.map((action, index) => {
              const Icon = action.icon;
              return (
                <Button
                  key={index}
                  variant="ghost"
                  className="w-full justify-start h-auto p-4 hover:bg-muted/50"
                  onClick={action.action}
                >
                  <div className="flex items-center space-x-3">
                    <div className="w-10 h-10 rounded-lg bg-primary/10 flex items-center justify-center">
                      <Icon className="w-5 h-5 text-primary" />
                    </div>
                    <span className="font-medium">{action.label}</span>
                  </div>
                </Button>
              );
            })}
          </CardContent>
        </Card>
      </div>

      {/* Popular Services */}
      <Card className="bg-card border-card-border shadow-sm">
        <CardHeader className="pb-4">
          <CardTitle className="text-xl font-semibold text-card-foreground">
            Popular Services This Month
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            {[
              { name: "Hair Cut & Style", bookings: 45, revenue: "£675" },
              { name: "Full Color", bookings: 23, revenue: "£1,150" },
              { name: "Beard Trim", bookings: 32, revenue: "£320" }
            ].map((service, index) => (
              <div key={index} className="p-4 rounded-lg bg-muted/30">
                <h4 className="font-medium text-card-foreground mb-2">
                  {service.name}
                </h4>
                <div className="space-y-1">
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Bookings:</span>
                    <span className="font-medium">{service.bookings}</span>
                  </div>
                  <div className="flex justify-between text-sm">
                    <span className="text-muted-foreground">Revenue:</span>
                    <span className="font-medium text-green-600">{service.revenue}</span>
                  </div>
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}