import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Phone, Check } from "lucide-react";

export const BookingsPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-4 aspect-square flex flex-col">
      {/* Needs Your Approval */}
      <div className="space-y-3 flex-1 flex flex-col">
        <div className="flex items-center gap-2">
          <div className="h-6 w-1 bg-orange-500 rounded-full flex-shrink-0" />
          <h3 className="font-semibold text-sm truncate">Needs Your Approval</h3>
        </div>
        
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-3 space-y-2 flex-1">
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
      </div>

      {/* Awaiting Customer Confirmation */}
      <div className="space-y-2 mt-3 flex-1 flex flex-col">
        <div className="flex items-center gap-2">
          <div className="h-6 w-1 bg-orange-500 rounded-full flex-shrink-0" />
          <h3 className="font-semibold text-sm truncate">Awaiting Confirmation</h3>
        </div>
        
        <div className="bg-background border border-border rounded-lg p-3 space-y-2 flex-1">
          <div className="flex items-center gap-2">
            <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-1.5 flex-shrink-0">
              <Clock className="h-3 w-3 text-orange-600 dark:text-orange-400" />
            </div>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-xs truncate">Emily Martinez</p>
              <p className="text-[10px] text-muted-foreground truncate">Classic Manicure</p>
            </div>
          </div>
          
          <div className="space-y-1.5 pl-8">
            <div className="text-[10px]">
              <p className="text-muted-foreground line-through truncate">13 Nov • 10:30 AM</p>
            </div>
            
            <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-200 dark:border-orange-900/50 rounded p-1.5">
              <p className="text-[10px] text-orange-600 dark:text-orange-400 font-medium truncate">New: 13 Nov • 10:30 AM</p>
            </div>
          </div>
          
          <div className="flex items-center justify-between pt-1 pl-8">
            <p className="text-[10px] text-muted-foreground truncate min-w-0 flex-1">zbedits1@gmail.com</p>
            <Phone className="h-3 w-3 text-muted-foreground ml-2 flex-shrink-0" />
          </div>
        </div>
      </div>
    </div>
  );
};
