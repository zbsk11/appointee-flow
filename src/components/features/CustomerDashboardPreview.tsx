import { Users, TrendingUp } from "lucide-react";

export const CustomerDashboardPreview = () => {
  return (
    <div className="bg-gradient-to-br from-purple-50 to-purple-100 p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center gap-2 mb-6">
        <Users className="h-5 w-5 text-purple-600" />
        <span className="text-sm font-semibold text-gray-900">Clients</span>
      </div>

      {/* Stats */}
      <div className="grid grid-cols-2 gap-3 mb-6">
        <div className="bg-white rounded-lg p-3">
          <div className="text-2xl font-bold text-gray-900">247</div>
          <div className="text-[10px] text-gray-600">Total Clients</div>
        </div>
        <div className="bg-white rounded-lg p-3">
          <div className="flex items-center gap-1">
            <span className="text-2xl font-bold text-green-600">12%</span>
            <TrendingUp className="h-3 w-3 text-green-600" />
          </div>
          <div className="text-[10px] text-gray-600">Growth</div>
        </div>
      </div>

      {/* Client List */}
      <div className="space-y-2 flex-1">
        {[
          { name: 'Sarah Johnson', bookings: 12 },
          { name: 'Mike Chen', bookings: 8 },
          { name: 'Emma Davis', bookings: 15 },
        ].map((client, i) => (
          <div key={i} className="bg-white rounded-lg p-3 flex items-center justify-between">
            <div className="flex items-center gap-2">
              <div className="w-8 h-8 rounded-full bg-purple-200 flex items-center justify-center text-xs font-semibold text-purple-900">
                {client.name.split(' ').map(n => n[0]).join('')}
              </div>
              <div>
                <div className="text-[11px] font-medium text-gray-900">{client.name}</div>
                <div className="text-[9px] text-gray-500">{client.bookings} bookings</div>
              </div>
            </div>
          </div>
        ))}
      </div>
    </div>
  );
};
