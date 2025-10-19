import { useState } from "react";
import { format } from "date-fns";
import { Clock, User, Scissors, Calendar as CalendarIcon } from "lucide-react";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Calendar } from "@/components/ui/calendar";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { cn } from "@/lib/utils";

// Mock data for services
const mockServices = [
  { id: "1", name: "Hair Cut & Style", duration: 60, price: 45 },
  { id: "2", name: "Beard Trim", duration: 30, price: 15 },
  { id: "3", name: "Full Color", duration: 120, price: 85 },
  { id: "4", name: "Men's Cut", duration: 45, price: 25 },
  { id: "5", name: "Highlights", duration: 150, price: 120 }
];

const timeSlots = Array.from({ length: 20 }, (_, i) => {
  const hour = Math.floor(i / 2) + 8;
  const minute = i % 2 === 0 ? "00" : "30";
  return `${hour.toString().padStart(2, '0')}:${minute}`;
});

interface QuickBookingDialogProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  initialDate?: Date;
  initialTime?: string;
}

export default function QuickBookingDialog({ 
  open, 
  onOpenChange, 
  initialDate = new Date(), 
  initialTime = "09:00" 
}: QuickBookingDialogProps) {
  const [selectedDate, setSelectedDate] = useState<Date>(initialDate);
  const [selectedTime, setSelectedTime] = useState(initialTime);
  const [selectedService, setSelectedService] = useState("");
  const [customerName, setCustomerName] = useState("");
  const [customerEmail, setCustomerEmail] = useState("");
  const [customerPhone, setCustomerPhone] = useState("");

  const handleSubmit = () => {
    // Here you would normally save the booking to the database
    console.log("Creating booking:", {
      date: selectedDate,
      time: selectedTime,
      service: selectedService,
      customer: {
        name: customerName,
        email: customerEmail,
        phone: customerPhone
      }
    });
    
    // Reset form and close dialog
    setCustomerName("");
    setCustomerEmail("");
    setCustomerPhone("");
    setSelectedService("");
    onOpenChange(false);
  };

  const selectedServiceData = mockServices.find(s => s.id === selectedService);

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-md max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle className="flex items-center space-x-2">
            <CalendarIcon className="w-5 h-5" />
            <span>Create New Booking</span>
          </DialogTitle>
        </DialogHeader>

        <div className="space-y-4">
          {/* Date & Time Selection */}
          <div className="grid grid-cols-2 gap-4">
            <div>
              <Label>Date</Label>
              <Popover>
                <PopoverTrigger asChild>
                  <Button
                    variant="outline"
                    className="w-full justify-start text-left font-normal"
                  >
                    <CalendarIcon className="mr-2 h-4 w-4" />
                    {format(selectedDate, "PPP")}
                  </Button>
                </PopoverTrigger>
                <PopoverContent className="w-auto p-0" align="start">
                  <Calendar
                    mode="single"
                    selected={selectedDate}
                    onSelect={(date) => date && setSelectedDate(date)}
                    initialFocus
                    className={cn("p-3 pointer-events-auto")}
                  />
                </PopoverContent>
              </Popover>
            </div>

            <div>
              <Label>Time</Label>
              <Select value={selectedTime} onValueChange={setSelectedTime}>
                <SelectTrigger>
                  <Clock className="w-4 h-4 mr-2" />
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {timeSlots.map((time) => (
                    <SelectItem key={time} value={time}>
                      {time}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
          </div>

          {/* Service Selection */}
          <div>
            <Label>Service</Label>
            <Select value={selectedService} onValueChange={setSelectedService}>
              <SelectTrigger>
                <Scissors className="w-4 h-4 mr-2" />
                <SelectValue placeholder="Select a service" />
              </SelectTrigger>
              <SelectContent>
                {mockServices.map((service) => (
                  <SelectItem key={service.id} value={service.id}>
                    <div className="flex justify-between w-full">
                      <span>{service.name}</span>
                      <span className="text-muted-foreground">
                        {service.duration}min - £{service.price}
                      </span>
                    </div>
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
            {selectedServiceData && (
              <p className="text-sm text-muted-foreground mt-1">
                Duration: {selectedServiceData.duration} minutes • Price: £{selectedServiceData.price}
              </p>
            )}
          </div>

          {/* Customer Information */}
          <div className="space-y-3 border-t pt-4">
            <div className="flex items-center space-x-2 mb-2">
              <User className="w-4 h-4 text-muted-foreground" />
              <Label className="text-base font-medium">Customer Information</Label>
            </div>

            <div>
              <Label htmlFor="customerName">Full Name</Label>
              <Input
                id="customerName"
                value={customerName}
                onChange={(e) => setCustomerName(e.target.value)}
                placeholder="Enter customer name"
              />
            </div>

            <div>
              <Label htmlFor="customerEmail">Email</Label>
              <Input
                id="customerEmail"
                type="email"
                value={customerEmail}
                onChange={(e) => setCustomerEmail(e.target.value)}
                placeholder="customer@example.com"
              />
            </div>

            <div>
              <Label htmlFor="customerPhone">Phone</Label>
              <Input
                id="customerPhone"
                type="tel"
                value={customerPhone}
                onChange={(e) => setCustomerPhone(e.target.value)}
                placeholder="+44 123 456 7890"
              />
            </div>
          </div>

          {/* Booking Summary */}
          {selectedServiceData && customerName && (
            <div className="bg-muted/50 rounded-lg p-4 space-y-2">
              <h4 className="font-medium">Booking Summary</h4>
              <div className="text-sm space-y-1">
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Customer:</span>
                  <span>{customerName}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Service:</span>
                  <span>{selectedServiceData.name}</span>
                </div>
                <div className="flex justify-between">
                  <span className="text-muted-foreground">Date & Time:</span>
                  <span>{format(selectedDate, "MMM d")} at {selectedTime}</span>
                </div>
                <div className="flex justify-between font-medium">
                  <span className="text-muted-foreground">Total:</span>
                  <span>£{selectedServiceData.price}</span>
                </div>
              </div>
            </div>
          )}

          {/* Actions */}
          <div className="flex space-x-2 pt-4">
            <Button variant="outline" className="flex-1" onClick={() => onOpenChange(false)}>
              Cancel
            </Button>
            <Button 
              className="flex-1 bg-black text-white hover:bg-black/90" 
              onClick={handleSubmit}
              disabled={!selectedService || !customerName || !customerEmail}
            >
              Create Booking
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}