import { Calendar, Clock, Phone, Check } from "lucide-react";
import { Card, CardContent } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";

interface BookingCardProps {
  booking: any;
  onApprove: (id: string) => void;
  type: 'pending' | 'regular';
}

export function BookingCard({ booking, onApprove, type }: BookingCardProps) {
  const isPast = new Date(booking.start_at) < new Date();
  
  if (type === 'pending') {
    return (
      <Card className={`${isPast ? 'bg-red-500/5 border-red-500/20' : 'border-l-4 border-l-amber-500'} overflow-hidden`}>
        <CardContent className="p-4">
          <div className="flex items-start gap-4">
            <Avatar className="w-12 h-12 flex-shrink-0">
              <AvatarImage src="" />
              <AvatarFallback className="bg-gray-800 text-white text-sm font-semibold">
                {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
              </AvatarFallback>
            </Avatar>
            
            <div className="flex-1 min-w-0 space-y-3">
              <div>
                <div className="flex items-center gap-2 mb-1">
                  <h4 className="font-semibold text-base text-card-foreground">
                    {booking.customers?.full_name || 'Unknown Customer'}
                  </h4>
                  <Badge className={`${isPast ? 'bg-red-500/10 text-red-600 dark:text-red-400 border-red-500/20 border' : 'bg-amber-500/10 text-amber-600 dark:text-amber-400'} text-xs font-medium px-2 py-0.5`}>
                    {isPast ? 'MISSED' : 'PENDING'}
                  </Badge>
                </div>
                
                <div className="flex items-center gap-3 text-sm text-muted-foreground">
                  <span className="flex items-center gap-1.5">
                    <Calendar className="w-4 h-4" />
                    {new Date(booking.start_at).toLocaleDateString('en-GB', { day: 'numeric', month: 'short', year: 'numeric' })}
                  </span>
                  <span>•</span>
                  <span className="flex items-center gap-1.5">
                    <Clock className="w-4 h-4" />
                    {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
                  </span>
                </div>
                
                <p className="text-sm text-muted-foreground mt-1">
                  {booking.services?.name}
                </p>
              </div>
              
              <div className="flex gap-2">
                {booking.customers?.phone && (
                  <Button 
                    variant="outline" 
                    size="sm"
                    className="flex-1 h-9"
                    asChild
                  >
                    <a href={`tel:${booking.customers.phone}`} className="flex items-center gap-2">
                      <Phone className="w-4 h-4" />
                      <span>Call</span>
                    </a>
                  </Button>
                )}
                {!isPast && (
                  <Button 
                    variant="default" 
                    size="sm"
                    className="flex-1 h-9 bg-gray-900 hover:bg-gray-800 text-white"
                    onClick={() => onApprove(booking.id)}
                  >
                    <Check className="w-4 h-4 mr-2" />
                    Approve
                  </Button>
                )}
              </div>
            </div>
          </div>
        </CardContent>
      </Card>
    );
  }

  // Regular booking card (simplified for confirmed/completed/cancelled)
  return (
    <Card className="bg-card border-border">
      <CardContent className="p-4">
        <div className="flex items-center justify-between">
          <div className="flex items-center gap-3">
            <Avatar className="w-10 h-10">
              <AvatarImage src="" />
              <AvatarFallback className="bg-primary text-primary-foreground text-xs">
                {booking.customers?.full_name?.split(' ').map((n: string) => n[0]).join('') || 'C'}
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-semibold text-sm">{booking.customers?.full_name}</p>
              <p className="text-xs text-muted-foreground">{booking.services?.name}</p>
            </div>
          </div>
          <div className="text-right">
            <p className="text-sm">
              {new Date(booking.start_at).toLocaleTimeString([], { hour: '2-digit', minute: '2-digit' })}
            </p>
            <Badge variant="outline" className="text-xs mt-1">
              {booking.status}
            </Badge>
          </div>
        </div>
      </CardContent>
    </Card>
  );
}
