import { BarChart3, TrendingUp } from "lucide-react";

export const RevenueTrackingPreview = () => {
  const data = [65, 45, 80, 55, 90, 70, 95];
  const maxValue = Math.max(...data);

  return (
    <div className="bg-gradient-to-br from-green-50 to-green-100 p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <BarChart3 className="h-5 w-5 text-green-600" />
          <span className="text-sm font-semibold text-gray-900">Revenue</span>
        </div>
        <div className="flex items-center gap-1 bg-green-200 px-2 py-1 rounded-full">
          <TrendingUp className="h-3 w-3 text-green-700" />
          <span className="text-[10px] font-semibold text-green-700">+18%</span>
        </div>
      </div>

      {/* Total Revenue */}
      <div className="mb-6">
        <div className="text-3xl font-bold text-gray-900">£12,450</div>
        <div className="text-[10px] text-gray-600">This month</div>
      </div>

      {/* Bar Chart */}
      <div className="flex-1 flex items-end gap-2 mb-4">
        {data.map((value, i) => (
          <div key={i} className="flex-1 flex flex-col items-center gap-1">
            <div
              className="w-full bg-green-500 rounded-t transition-all duration-300 hover:bg-green-600"
              style={{ height: `${(value / maxValue) * 100}%` }}
            />
            <span className="text-[8px] text-gray-500">
              {['M', 'T', 'W', 'T', 'F', 'S', 'S'][i]}
            </span>
          </div>
        ))}
      </div>

      {/* Summary */}
      <div className="grid grid-cols-2 gap-3">
        <div className="bg-white rounded-lg p-2">
          <div className="text-xs font-bold text-gray-900">£8,200</div>
          <div className="text-[9px] text-gray-600">Services</div>
        </div>
        <div className="bg-white rounded-lg p-2">
          <div className="text-xs font-bold text-gray-900">£4,250</div>
          <div className="text-[9px] text-gray-600">Products</div>
        </div>
      </div>
    </div>
  );
};
