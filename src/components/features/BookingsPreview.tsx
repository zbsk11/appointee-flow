import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Clock, Phone, Check } from "lucide-react";

export const BookingsPreview = () => {
  return (
    <div className="bg-background rounded-lg overflow-hidden shadow-sm p-1 md:p-4 h-[280px] md:h-[480px] flex flex-col">
      {/* Needs Your Approval */}
      <div className="space-y-1.5 md:space-y-3 mb-2 md:mb-4">
        <div className="flex items-center gap-1 md:gap-2">
          <div className="h-4 md:h-6 w-0.5 md:w-1 bg-orange-500 rounded-full flex-shrink-0" />
          <h3 className="font-semibold text-[8px] md:text-sm truncate">Needs Your Approval</h3>
        </div>
        
        {/* First approval card */}
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-1.5 md:p-3 space-y-1 md:space-y-2">
          <div className="flex items-center gap-1 md:gap-2">
            <Avatar className="h-4 w-4 md:h-8 md:w-8 flex-shrink-0">
              <AvatarFallback className="bg-foreground text-background text-[6px] md:text-[10px] font-medium">
                EM
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-[7px] md:text-xs truncate">Emily Martinez</p>
              <Badge variant="secondary" className="text-[5px] md:text-[8px] mt-0.5 bg-orange-500 text-white h-2.5 md:h-4">PENDING</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-1 md:gap-2 text-[6px] md:text-[10px] text-muted-foreground overflow-hidden">
            <Clock className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 flex-shrink-0" />
            <span className="truncate">13 Nov 2025 • 10:30 AM</span>
          </div>
          
          <p className="text-[7px] md:text-xs truncate">Classic Manicure</p>
          
          <div className="flex items-center gap-1 md:gap-1.5 pt-0.5 md:pt-1">
            <Button variant="outline" size="sm" className="flex-1 h-4 md:h-7 text-[6px] md:text-[10px] px-1">
              <Phone className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 mr-0.5 md:mr-1" />
              Call
            </Button>
            <Button size="sm" className="flex-1 h-4 md:h-7 text-[6px] md:text-[10px] bg-foreground text-background hover:bg-foreground/90 px-1">
              <Check className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 mr-0.5 md:mr-1" />
              Approve
            </Button>
          </div>
        </div>

        {/* Second approval card */}
        <div className="bg-orange-50 dark:bg-orange-950/20 border border-orange-100 dark:border-orange-900/50 rounded-lg p-1.5 md:p-3 space-y-1 md:space-y-2">
          <div className="flex items-center gap-1 md:gap-2">
            <Avatar className="h-4 w-4 md:h-8 md:w-8 flex-shrink-0">
              <AvatarFallback className="bg-foreground text-background text-[6px] md:text-[10px] font-medium">
                JD
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0 flex-1">
              <p className="font-medium text-[7px] md:text-xs truncate">James Davis</p>
              <Badge variant="secondary" className="text-[5px] md:text-[8px] mt-0.5 bg-orange-500 text-white h-2.5 md:h-4">PENDING</Badge>
            </div>
          </div>
          
          <div className="flex items-center gap-1 md:gap-2 text-[6px] md:text-[10px] text-muted-foreground overflow-hidden">
            <Clock className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 flex-shrink-0" />
            <span className="truncate">14 Nov 2025 • 2:00 PM</span>
          </div>
          
          <p className="text-[7px] md:text-xs truncate">Hair Dye</p>
          
          <div className="flex items-center gap-1 md:gap-1.5 pt-0.5 md:pt-1">
            <Button variant="outline" size="sm" className="flex-1 h-4 md:h-7 text-[6px] md:text-[10px] px-1">
              <Phone className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 mr-0.5 md:mr-1" />
              Call
            </Button>
            <Button size="sm" className="flex-1 h-4 md:h-7 text-[6px] md:text-[10px] bg-foreground text-background hover:bg-foreground/90 px-1">
              <Check className="h-1.5 w-1.5 md:h-2.5 md:w-2.5 mr-0.5 md:mr-1" />
              Approve
            </Button>
          </div>
        </div>
      </div>
    </div>
  );
};
