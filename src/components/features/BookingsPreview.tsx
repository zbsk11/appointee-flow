import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Phone, Check } from "lucide-react";

export const BookingsPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-1.5 md:p-4 h-[280px] md:h-[480px] flex flex-col">
      {/* Needs Your Approval */}
      <div className="space-y-3 mb-4">
        <div className="flex items-center gap-2">
          <div className="h-6 w-1 bg-orange-500 rounded-full flex-shrink-0" />
          <h3 className="font-semibold text-sm truncate">Needs Your Approval</h3>
        </div>
        
        {/* First approval card */}
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarFallback className="bg-foreground text-background text-[10px] font-medium">
                EM
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-xs truncate">Emily Martinez</p>
              <Badge variant="secondary" className="text-[8px] mt-0.5 bg-orange-500 text-white h-4">PENDING</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground overflow-hidden">
            <Clock className="h-2.5 w-2.5 flex-shrink-0" />
            <span className="truncate">13 Nov 2025 • 10:30 AM</span>
          </div>
          
          <p className="text-xs truncate">Classic Manicure</p>
          
          <div className="flex items-center gap-1.5 pt-1">
            <Button variant="outline" size="sm" className="flex-1 h-7 text-[10px]">
              <Phone className="h-2.5 w-2.5 mr-1" />
              Call
            </Button>
            <Button size="sm" className="flex-1 h-7 text-[10px] bg-foreground text-background hover:bg-foreground/90">
              <Check className="h-2.5 w-2.5 mr-1" />
              Approve
            </Button>
          </div>
        </div>

        {/* Second approval card */}
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-3 space-y-2">
          <div className="flex items-center gap-2">
            <Avatar className="h-8 w-8 flex-shrink-0">
              <AvatarFallback className="bg-foreground text-background text-[10px] font-medium">
                JD
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-xs truncate">James Davis</p>
              <Badge variant="secondary" className="text-[8px] mt-0.5 bg-orange-500 text-white h-4">PENDING</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-2 text-[10px] text-muted-foreground overflow-hidden">
            <Clock className="h-2.5 w-2.5 flex-shrink-0" />
            <span className="truncate">14 Nov 2025 • 2:00 PM</span>
          </div>
          
          <p className="text-xs truncate">Hair Dye</p>
          
          <div className="flex items-center gap-1.5 pt-1">
            <Button variant="outline" size="sm" className="flex-1 h-7 text-[10px]">
              <Phone className="h-2.5 w-2.5 mr-1" />
              Call
            </Button>
            <Button size="sm" className="flex-1 h-7 text-[10px] bg-foreground text-background hover:bg-foreground/90">
              <Check className="h-2.5 w-2.5 mr-1" />
              Approve
            </Button>
          </div>
        </div>
      </div>

      {/* Recent Bookings Table */}
      <div className="flex-1 overflow-hidden">
        <div className="flex items-center gap-2 mb-2">
          <div className="h-6 w-1 bg-foreground rounded-full flex-shrink-0" />
          <h3 className="font-semibold text-sm truncate">Recent Bookings</h3>
        </div>
        
        <div className="space-y-1 overflow-y-auto">
          {[
            { name: "Sarah Johnson", email: "sarah.j@email.com", service: "Layer cut", time: "10/14/2025 04:00 PM", price: "£75.00", status: "MISSED", statusColor: "bg-red-100 text-red-600" },
            { name: "Michael Brown", email: "m.brown@email.com", service: "Hair Dye", time: "10/14/2025 12:00 PM", price: "£60.00", status: "confirmed", statusColor: "bg-green-100 text-green-600" },
            { name: "Lisa Anderson", email: "lisa.a@email.com", service: "Bob cut", time: "10/13/2025 11:15 AM", price: "£50.00", status: "confirmed", statusColor: "bg-green-100 text-green-600" },
          ].map((booking, i) => (
            <div key={i} className="border border-border rounded p-1.5 bg-background">
              <div className="flex items-center gap-1.5 mb-0.5">
                <div className="w-4 h-4 rounded-full bg-foreground text-background flex items-center justify-center text-[7px] font-bold flex-shrink-0">
                  {booking.name.split(' ').map(n => n[0]).join('')}
                </div>
                <div className="min-w-0 flex-1">
                  <div className="text-[9px] font-semibold truncate">{booking.name}</div>
                  <div className="text-[7px] text-muted-foreground truncate">{booking.email}</div>
                </div>
                <span className={`text-[7px] px-1.5 py-0.5 rounded-full font-medium ${booking.statusColor} flex-shrink-0`}>
                  {booking.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[8px] pl-5">
                <span className="text-muted-foreground truncate">{booking.service}</span>
                <span className="font-bold text-green-600 ml-2 flex-shrink-0">{booking.price}</span>
              </div>
              <div className="text-[7px] text-muted-foreground pl-5 mt-0.5 truncate">
                {booking.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
