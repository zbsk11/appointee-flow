import { Calendar } from "lucide-react";

export const CalendarViewPreview = () => {
  return (
    <div className="bg-gradient-to-br from-blue-50 to-blue-100 p-6 h-full flex flex-col justify-between">
      {/* Header */}
      <div className="flex items-center justify-between mb-4">
        <div className="flex items-center gap-2">
          <Calendar className="h-5 w-5 text-blue-600" />
          <span className="text-sm font-semibold text-gray-900">Calendar</span>
        </div>
        <div className="text-xs text-gray-600">January 2025</div>
      </div>

      {/* Calendar Grid */}
      <div className="grid grid-cols-7 gap-2 flex-1">
        {['M', 'T', 'W', 'T', 'F', 'S', 'S'].map((day, i) => (
          <div key={i} className="text-center text-[10px] font-medium text-gray-500">
            {day}
          </div>
        ))}
        {Array.from({ length: 35 }, (_, i) => {
          const day = i - 2;
          const isToday = day === 14;
          const hasBooking = [10, 14, 18, 21].includes(day);
          
          return (
            <div
              key={i}
              className={`aspect-square rounded-lg flex items-center justify-center text-[10px] ${
                day < 1 || day > 31
                  ? 'text-gray-300'
                  : isToday
                  ? 'bg-blue-600 text-white font-semibold'
                  : hasBooking
                  ? 'bg-blue-200 text-blue-900 font-medium'
                  : 'bg-white text-gray-700'
              }`}
            >
              {day > 0 && day <= 31 ? day : ''}
            </div>
          );
        })}
      </div>

      {/* Legend */}
      <div className="flex items-center gap-3 mt-4 text-[9px]">
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-blue-600"></div>
          <span className="text-gray-600">Today</span>
        </div>
        <div className="flex items-center gap-1">
          <div className="w-2 h-2 rounded-full bg-blue-200"></div>
          <span className="text-gray-600">Booked</span>
        </div>
      </div>
    </div>
  );
};
