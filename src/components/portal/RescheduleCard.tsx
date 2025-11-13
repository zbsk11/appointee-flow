import { Phone, AlertCircle } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Label } from "@/components/ui/label";

interface RescheduleCardProps {
  change: any;
}

export function RescheduleCard({ change }: RescheduleCardProps) {
  return (
    <Card className="border-l-4 border-l-orange-500 overflow-hidden">
      <CardContent className="p-4">
        <div className="flex items-start gap-4">
          <Avatar className="w-12 h-12 flex-shrink-0">
            <AvatarImage src="" />
            <AvatarFallback className="bg-gray-800 text-white text-sm font-semibold">
              {change.appointments.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
            </AvatarFallback>
          </Avatar>
          
          <div className="flex-1 min-w-0 space-y-3">
            <div>
              <div className="flex items-center gap-2 mb-1">
                <h4 className="font-semibold text-base text-card-foreground">
                  {change.appointments.customers?.full_name}
                </h4>
                <Badge className="bg-orange-500/10 text-orange-600 dark:text-orange-400 text-xs font-medium px-2 py-0.5">
                  AWAITING
                </Badge>
              </div>
              
              <p className="text-sm text-muted-foreground">
                {change.appointments.services?.name}
              </p>
            </div>
            
            <div className="grid grid-cols-1 sm:grid-cols-2 gap-2">
              <div className="bg-muted/50 p-2.5 rounded-lg">
                <Label className="text-xs text-muted-foreground">Original Time</Label>
                <p className="text-sm font-medium line-through text-muted-foreground mt-0.5">
                  {new Date(change.appointments.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} • {new Date(change.appointments.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
              <div className="bg-orange-500/5 p-2.5 rounded-lg border border-orange-500/20">
                <Label className="text-xs text-orange-600 dark:text-orange-400">New Time</Label>
                <p className="text-sm font-semibold text-orange-600 dark:text-orange-400 mt-0.5">
                  {new Date(change.proposed_start).toLocaleDateString('en-GB', { day: 'numeric', month: 'short' })} • {new Date(change.proposed_start).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                </p>
              </div>
            </div>
            
            <div className="flex gap-2">
              {change.appointments.customers?.phone && (
                <Button 
                  variant="outline" 
                  size="sm"
                  className="flex-1 h-9"
                  asChild
                >
                  <a href={`tel:${change.appointments.customers.phone}`} className="flex items-center gap-2">
                    <Phone className="w-4 h-4" />
                    <span>Call</span>
                  </a>
                </Button>
              )}
            </div>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
