import { Plus, Clock, DollarSign } from "lucide-react";

export const ServiceSetupPreview = () => {
  return (
    <div className="bg-gradient-to-br from-orange-50 to-orange-100 p-6 h-full flex flex-col">
      {/* Header */}
      <div className="flex items-center justify-between mb-6">
        <div className="flex items-center gap-2">
          <div className="w-8 h-8 rounded-lg bg-orange-600 flex items-center justify-center">
            <Plus className="h-4 w-4 text-white" />
          </div>
          <span className="text-sm font-semibold text-gray-900">Services</span>
        </div>
        <button className="text-xs font-medium text-orange-600 hover:text-orange-700">
          Add New
        </button>
      </div>

      {/* Service Cards */}
      <div className="space-y-3 flex-1">
        {[
          { name: 'Haircut & Styling', duration: '45 min', price: '£35' },
          { name: 'Hair Coloring', duration: '90 min', price: '£85' },
          { name: 'Consultation', duration: '15 min', price: '£0' },
        ].map((service, i) => (
          <div key={i} className="bg-white rounded-lg p-4 border border-orange-200">
            <div className="font-medium text-sm text-gray-900 mb-2">
              {service.name}
            </div>
            <div className="flex items-center gap-3">
              <div className="flex items-center gap-1">
                <Clock className="h-3 w-3 text-gray-500" />
                <span className="text-[10px] text-gray-600">{service.duration}</span>
              </div>
              <div className="flex items-center gap-1">
                <DollarSign className="h-3 w-3 text-gray-500" />
                <span className="text-[10px] text-gray-600">{service.price}</span>
              </div>
            </div>
          </div>
        ))}
      </div>

      {/* Quick Stats */}
      <div className="mt-4 bg-orange-200 rounded-lg p-3 flex items-center justify-between">
        <span className="text-xs text-gray-700">Active Services</span>
        <span className="text-lg font-bold text-orange-700">12</span>
      </div>
    </div>
  );
};
