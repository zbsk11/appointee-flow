import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Calendar, Clock, Phone, Check } from "lucide-react";

export const BookingsPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm space-y-4 p-6">
      {/* Needs Your Approval */}
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <div className="h-8 w-1 bg-orange-500 rounded-full" />
          <div>
            <h3 className="font-semibold text-sm">Needs Your Approval</h3>
            <p className="text-xs text-muted-foreground">Review and approve these bookings</p>
          </div>
        </div>
        
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-4 space-y-3">
          <div className="flex items-start justify-between">
            <div className="flex items-center gap-3">
              <Avatar className="h-10 w-10">
                <AvatarFallback className="bg-foreground text-background text-xs font-medium">
                  EM
                </AvatarFallback>
              </Avatar>
              <div>
                <p className="font-medium text-sm">Emily Martinez</p>
                <Badge variant="secondary" className="text-xs mt-1 bg-orange-500 text-white">PENDING</Badge>
              </div>
            </div>
          </div>
          
          <div className="flex items-center gap-4 text-xs text-muted-foreground">
            <div className="flex items-center gap-1">
              <Calendar className="h-3 w-3" />
              <span>13 Nov 2025</span>
            </div>
            <div className="flex items-center gap-1">
              <Clock className="h-3 w-3" />
              <span>10:30 AM</span>
            </div>
          </div>
          
          <p className="text-sm">Classic Manicure</p>
          
          <div className="flex items-center gap-2 pt-2">
            <Button variant="outline" size="sm" className="flex-1">
              <Phone className="h-3 w-3 mr-1" />
              Call
            </Button>
            <Button size="sm" className="flex-1 bg-foreground text-background hover:bg-foreground/90">
              <Check className="h-3 w-3 mr-1" />
              Approve
            </Button>
          </div>
        </div>
      </div>

      {/* Awaiting Customer Confirmation */}
      <div className="space-y-3">
        <div className="flex items-start gap-2">
          <div className="h-8 w-1 bg-orange-500 rounded-full" />
          <div>
            <h3 className="font-semibold text-sm">Awaiting Customer Confirmation</h3>
            <p className="text-xs text-muted-foreground">Customer needs to confirm these reschedules</p>
          </div>
        </div>
        
        <div className="bg-background border border-border rounded-lg p-4 space-y-3">
          <div className="flex items-center gap-3">
            <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-2">
              <Clock className="h-4 w-4 text-orange-600 dark:text-orange-400" />
            </div>
            <div>
              <p className="font-medium text-sm">Emily Martinez</p>
              <p className="text-xs text-muted-foreground">Classic Manicure</p>
            </div>
          </div>
          
          <div className="space-y-2 pl-11">
            <div className="text-xs">
              <p className="text-muted-foreground mb-1">Original</p>
              <p className="line-through text-muted-foreground">13 Nov • 10:30 AM</p>
            </div>
            
            <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 rounded p-2">
              <p className="text-xs text-orange-600 dark:text-orange-400 font-medium mb-1">New (Pending)</p>
              <p className="text-sm font-medium text-orange-700 dark:text-orange-300">13 Nov • 10:30 AM</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-2 pl-11">
            <p className="text-xs text-muted-foreground">zbedits1@gmail.com</p>
            <Phone className="h-4 w-4 text-muted-foreground" />
          </div>
        </div>
      </div>
    </div>
  );
};
