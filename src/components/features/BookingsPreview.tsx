import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Check, Phone } from "lucide-react";

export const BookingsPreview = () => {
  return (
    <div className="bg-background border border-border rounded-lg overflow-hidden shadow-sm">
      {/* Pending approval booking */}
      <div className="p-4 border-b border-border bg-muted/30">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                EM
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">Emily Martinez</p>
              <p className="text-xs text-muted-foreground">Sovernandgs</p>
            </div>
          </div>
        </div>
        
        <div className="flex items-center gap-2 mt-3">
          <Button variant="outline" size="sm" className="flex-1">
            <Phone className="h-3 w-3 mr-1" />
            Call
          </Button>
          <Button size="sm" className="flex-1 bg-primary text-primary-foreground">
            <Check className="h-3 w-3 mr-1" />
            Approve
          </Button>
        </div>
      </div>

      {/* Customer confirmation pending */}
      <div className="p-4 bg-background">
        <h3 className="font-semibold text-base mb-3">Client Management</h3>
        
        <div className="flex items-start gap-3 p-3 rounded-md bg-muted/50">
          <div className="bg-orange-100 dark:bg-orange-900/30 rounded-full p-2">
            <svg className="h-4 w-4 text-orange-600 dark:text-orange-400" fill="currentColor" viewBox="0 0 20 20">
              <path fillRule="evenodd" d="M10 9a3 3 0 100-6 3 3 0 000 6zm-7 9a7 7 0 1114 0H3z" clipRule="evenodd" />
            </svg>
          </div>
          <div className="flex-1 min-w-0">
            <p className="font-medium text-sm">Emily Martinez</p>
            <p className="text-xs text-muted-foreground truncate">emirythartme@email.com</p>
          </div>
        </div>
      </div>
    </div>
  );
};
