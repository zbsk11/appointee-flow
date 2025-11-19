import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Phone, Check, CheckCircle2 } from "lucide-react";

export const BookingsPreview = () => {
  const approvalBookings = [
    { customer: "Emily Martinez", service: "Hair Dye", duration: "120 min", time: "Tomorrow, 2:00 PM", price: "£60.00", timeAgo: "2 hours ago" },
    { customer: "Sarah Johnson", service: "Facial Treatment", duration: "60 min", time: "Today, 4:30 PM", price: "£55.00", timeAgo: "1 hour ago" },
    { customer: "Lisa Brown", service: "Manicure", duration: "45 min", time: "Tomorrow, 10:00 AM", price: "£35.00", timeAgo: "3 hours ago" },
  ];

  const awaitingBookings = [
    { customer: "Emma Wilson", service: "Hair Cut", original: "Oct 16, 3:00 PM", new: "Oct 16, 5:00 PM" },
    { customer: "Olivia Davis", service: "Pedicure", original: "Oct 17, 11:00 AM", new: "Oct 17, 2:00 PM" },
  ];

  return (
    <div className="bg-background p-3 md:p-4 rounded-lg border border-border h-full flex flex-col overflow-auto">
      {/* Needs Your Approval Section */}
      <div className="mb-4 pb-4 border-b border-border flex-shrink-0">
        <h3 className="text-xs font-semibold mb-3 flex items-center gap-2">
          <div className="w-1.5 h-1.5 rounded-full bg-amber-500 animate-pulse"></div>
          Needs Your Approval
        </h3>
        <div className="space-y-2">
          {approvalBookings.map((booking, i) => (
            <div key={i} className="bg-amber-50 border border-amber-200 rounded-lg p-2">
              <div className="flex items-start justify-between mb-2">
                <div className="flex items-center gap-2">
                  <Avatar className="h-6 w-6">
                    <AvatarFallback className="text-[9px] bg-foreground text-background">
                      {booking.customer.split(' ').map(n => n[0]).join('')}
                    </AvatarFallback>
                  </Avatar>
                  <div>
                    <div className="text-[9px] font-semibold">{booking.customer}</div>
                    <Badge variant="secondary" className="text-[7px] px-1 py-0 bg-amber-100">PENDING</Badge>
                  </div>
                </div>
                <div className="text-[9px] text-muted-foreground">{booking.timeAgo}</div>
              </div>
              
              <div className="space-y-1 mb-2">
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-muted-foreground">Service</span>
                  <span className="font-medium">{booking.service} ({booking.duration})</span>
                </div>
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-muted-foreground">Time</span>
                  <span className="font-medium">{booking.time}</span>
                </div>
                <div className="flex items-center justify-between text-[8px]">
                  <span className="text-muted-foreground">Price</span>
                  <span className="font-bold text-green-600">{booking.price}</span>
                </div>
              </div>
              
              <div className="flex gap-1">
                <button className="flex-1 bg-foreground text-background text-[8px] py-1 rounded flex items-center justify-center gap-1 hover:opacity-90">
                  <Phone className="h-2.5 w-2.5" />
                  Call
                </button>
                <button className="flex-1 bg-green-600 text-white text-[8px] py-1 rounded flex items-center justify-center gap-1 hover:opacity-90">
                  <CheckCircle2 className="h-2.5 w-2.5" />
                  Approve
                </button>
              </div>
            </div>
          ))}
        </div>
      </div>

      {/* Awaiting Confirmation Section */}
      <div className="flex-1 overflow-auto min-h-0">
        <h3 className="text-xs font-semibold mb-3">Awaiting Confirmation</h3>
        <div className="space-y-2">
          {awaitingBookings.map((booking, i) => (
            <div key={i} className="bg-blue-50 border border-blue-200 rounded-lg p-2">
              <div className="flex items-start justify-between mb-2">
                <div>
                  <div className="text-[9px] font-semibold">{booking.customer}</div>
                  <div className="text-[8px] text-muted-foreground">{booking.service}</div>
                </div>
                <Badge variant="secondary" className="text-[7px] px-1 py-0 bg-blue-100">RESCHEDULE</Badge>
              </div>
              
              <div className="space-y-1 mb-2">
                <div className="text-[8px]">
                  <span className="text-muted-foreground">Original:</span>
                  <span className="font-medium ml-1">{booking.original}</span>
                </div>
                <div className="text-[8px]">
                  <span className="text-muted-foreground">New:</span>
                  <span className="font-medium ml-1">{booking.new}</span>
                </div>
              </div>
              
              <div className="flex items-center gap-1 text-[8px] text-muted-foreground">
                <Phone className="h-2.5 w-2.5" />
                <span>customer@email.com</span>
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
