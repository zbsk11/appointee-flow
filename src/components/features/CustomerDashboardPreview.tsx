import { Search, Plus } from "lucide-react";

export const CustomerDashboardPreview = () => {
  const bookings = [
    { customer: "Emily Martinez", email: "zbedits1@gmail.com", service: "Layer cut", duration: "60 min", date: "10/14/2025", time: "04:00 PM", price: "£75.00", status: "MISSED", statusColor: "bg-red-100 text-red-600" },
    { customer: "Emily Martinez", email: "zbedits1@gmail.com", service: "Hair Dye", duration: "120 min", date: "10/14/2025", time: "02:00 PM", price: "£60.00", status: "MISSED", statusColor: "bg-red-100 text-red-600" },
    { customer: "Emily Martinez", email: "zbedits1@gmail.com", service: "Hair Dye", duration: "120 min", date: "10/14/2025", time: "12:00 PM", price: "£60.00", status: "confirmed", statusColor: "bg-green-100 text-green-600" },
  ];

  return (
    <div className="bg-background p-4 h-[500px] flex flex-col rounded-lg border border-border overflow-hidden">
      {/* Header */}
      <div className="flex items-center justify-between mb-3">
        <div>
          <h2 className="text-base font-semibold">Bookings</h2>
          <p className="text-[9px] text-muted-foreground">Manage your appointments and reservations</p>
        </div>
        <button className="bg-foreground text-background rounded-lg px-2 py-1 text-[9px] font-medium flex items-center gap-1">
          <Plus className="h-3 w-3" />
          New Booking
        </button>
      </div>

      {/* Search */}
      <div className="relative mb-3">
        <Search className="absolute left-2 top-1/2 -translate-y-1/2 h-3 w-3 text-muted-foreground" />
        <input 
          type="text" 
          placeholder="Search by customer name or service..." 
          className="w-full pl-7 pr-2 py-1.5 text-[9px] rounded-lg border border-border bg-background"
        />
      </div>

      {/* Stats */}
      <div className="grid grid-cols-4 gap-2 mb-3">
        {[
          { label: "Today", count: "0" },
          { label: "Upcoming", count: "0" },
          { label: "Past", count: "20", highlight: true },
          { label: "Pending", count: "15" }
        ].map((stat, i) => (
          <div key={i} className={`text-center p-2 rounded-lg ${stat.highlight ? 'border-2 border-foreground' : 'bg-muted/50'}`}>
            <div className="text-lg font-bold">{stat.count}</div>
            <div className="text-[8px] text-muted-foreground">{stat.label}</div>
          </div>
        ))}
      </div>

      {/* Bookings List */}
      <div className="flex-1 overflow-hidden">
        <div className="space-y-1">
          {bookings.map((booking, i) => (
            <div key={i} className="border border-border rounded-lg p-2 bg-background">
              <div className="flex items-start justify-between mb-1">
                <div className="flex items-center gap-2">
                  <div className="w-6 h-6 rounded-full bg-foreground text-background flex items-center justify-center text-[8px] font-bold">
                    EM
                  </div>
                  <div>
                    <div className="text-[9px] font-semibold">{booking.customer}</div>
                    <div className="text-[8px] text-muted-foreground">{booking.email}</div>
                  </div>
                </div>
                <span className={`text-[8px] px-2 py-0.5 rounded-full font-medium ${booking.statusColor}`}>
                  {booking.status}
                </span>
              </div>
              <div className="flex items-center justify-between text-[8px]">
                <span className="text-muted-foreground">{booking.service} • {booking.duration}</span>
                <span className="font-bold text-green-600">{booking.price}</span>
              </div>
              <div className="text-[8px] text-muted-foreground mt-1">
                {booking.date} {booking.time}
              </div>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
};
