import { Badge } from "@/components/ui/badge";
import { Check } from "lucide-react";
import { Avatar, AvatarFallback } from "@/components/ui/avatar";
import { cn } from "@/lib/utils";

export const SmartPricingPreview = () => {
  const statusItems = [
    { label: "Pale", color: "bg-gray-200", active: false },
    { label: "linful", color: "bg-blue-200", active: false },
    { label: "Depiest Pad", color: "bg-red-400", active: true },
    { label: "Confirmed", color: "bg-yellow-400", active: false },
  ];

  const timeSlots = [
    { time: "08:30", status: "Available – Revoked", color: "text-green-500" },
    { time: "06:30", status: "Available – Confirmed", color: "text-muted-foreground" },
  ];

  return (
    <div className="bg-background border border-border rounded-lg p-6 shadow-sm space-y-4">
      {/* Status legend */}
      <div className="flex flex-wrap gap-3 pb-4 border-b border-border">
        {statusItems.map((item) => (
          <div key={item.label} className="flex items-center gap-2 text-xs">
            {item.active && <Check className="h-3 w-3 text-red-500" />}
            <div className={cn("w-3 h-3 rounded-full", item.color)} />
            <span className="text-muted-foreground">{item.label}</span>
          </div>
        ))}
      </div>

      {/* Time slots */}
      <div className="space-y-2">
        {timeSlots.map((slot, idx) => (
          <div
            key={idx}
            className="flex items-center gap-3 py-2 text-sm"
          >
            <span className="font-medium w-16">{slot.time}</span>
            <span className={slot.color}>{slot.status}</span>
          </div>
        ))}
      </div>

      {/* Booking card */}
      <div className="bg-purple-50 dark:bg-purple-950/20 border border-purple-200 dark:border-purple-800 rounded-lg p-4">
        <div className="flex items-start justify-between mb-3">
          <div className="flex items-center gap-3">
            <Avatar className="h-10 w-10">
              <AvatarFallback className="bg-primary text-primary-foreground text-sm">
                EM
              </AvatarFallback>
            </Avatar>
            <div>
              <p className="font-medium text-sm">Emily Martinez</p>
              <Badge variant="outline" className="text-xs mt-1">Confirmed</Badge>
            </div>
          </div>
        </div>
        
        <div className="space-y-1 text-sm">
          <div className="flex items-center justify-between">
            <span className="text-xs text-purple-600 dark:text-purple-400 font-medium">PAYMENT ON SALE</span>
          </div>
          <p className="font-semibold text-base">Pedicure</p>
          <div className="flex items-center justify-between">
            <p className="text-xs text-muted-foreground">
              00:30 — ⏰0:30 – 10:20
            </p>
            <p className="text-lg font-bold text-purple-900 dark:text-purple-100">£48</p>
          </div>
        </div>
      </div>
    </div>
  );
};
