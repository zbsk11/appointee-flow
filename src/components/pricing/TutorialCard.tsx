import { useState, useEffect } from "react";
import { Check, Plus, Clock, Calendar, Settings, Repeat } from "lucide-react";

interface Step {
  text: string;
  highlight?: string;
}

interface TutorialCardProps {
  title: string;
  steps: Step[];
  demoType: "breaks" | "recurring" | "service" | "pricing" | "hours" | "bookings";
}

export function TutorialCard({ title, steps, demoType }: TutorialCardProps) {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep((prev) => (prev + 1) % steps.length);
        setIsAnimating(false);
      }, 600);
    }, 3500);

    return () => clearInterval(interval);
  }, [steps.length]);

  const renderDemo = () => {
    switch (demoType) {
      case "breaks":
        return <BreaksDemo step={currentStep} isAnimating={isAnimating} />;
      case "recurring":
        return <RecurringDemo step={currentStep} isAnimating={isAnimating} />;
      case "service":
        return <ServiceDemo step={currentStep} isAnimating={isAnimating} />;
      case "pricing":
        return <PricingDemo step={currentStep} isAnimating={isAnimating} />;
      case "hours":
        return <HoursDemo step={currentStep} isAnimating={isAnimating} />;
      case "bookings":
        return <BookingsDemo step={currentStep} isAnimating={isAnimating} />;
      default:
        return null;
    }
  };

  return (
    <div className="bg-white rounded-xl md:rounded-2xl border border-gray-200 overflow-hidden shadow-sm hover:shadow-md transition-all duration-300">
      {/* Demo Area */}
      <div className="bg-gradient-to-br from-gray-50 to-gray-100 p-4 md:p-8 min-h-[240px] md:min-h-[320px] flex items-center justify-center border-b border-gray-200">
        {renderDemo()}
      </div>

      {/* Content Area */}
      <div className="p-4 md:p-8">
        <h3 className="text-sm md:text-xl font-semibold text-gray-900 mb-4 md:mb-6">{title}</h3>
        
        <div className="space-y-2.5 md:space-y-4">
          {steps.map((step, index) => (
            <div
              key={index}
              className={`flex items-start gap-2 md:gap-3 transition-all duration-500 ${
                currentStep === index
                  ? "opacity-100 scale-100"
                  : "opacity-60 scale-95"
              }`}
            >
              <div
                className={`flex-shrink-0 w-5 md:w-6 h-5 md:h-6 rounded-full flex items-center justify-center text-[10px] md:text-xs font-semibold transition-all duration-500 ${
                  currentStep === index
                    ? "bg-gray-900 text-white scale-110"
                    : "bg-gray-200 text-gray-600"
                }`}
              >
                {index + 1}
              </div>
              <p className="text-[11px] md:text-sm text-gray-700 leading-relaxed pt-0.5">
                {step.text}
                {step.highlight && (
                  <span className="inline-block ml-1 px-1.5 md:px-2 py-0.5 bg-blue-100 text-blue-700 text-[9px] md:text-xs rounded font-medium">
                    {step.highlight}
                  </span>
                )}
              </p>
            </div>
          ))}
        </div>

        {/* Progress Indicator */}
        <div className="flex gap-1 md:gap-1.5 mt-4 md:mt-6 pt-4 md:pt-6 border-t border-gray-200">
          {steps.map((_, index) => (
            <div
              key={index}
              className={`h-0.5 md:h-1 flex-1 rounded-full transition-all duration-500 ${
                currentStep === index ? "bg-gray-900" : "bg-gray-200"
              }`}
            />
          ))}
        </div>
      </div>
    </div>
  );
}

// Demo Components
function BreaksDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-sm bg-white rounded-lg md:rounded-xl shadow-lg p-3 md:p-6 transform transition-all duration-500">
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <h4 className="font-semibold text-gray-900 text-xs md:text-base">Add Break</h4>
        <Clock className="w-3.5 md:w-5 h-3.5 md:h-5 text-gray-600" />
      </div>
      
      <div className="space-y-2.5 md:space-y-4">
        <div className={`transition-all duration-500 ${step >= 0 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Date</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 0 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 0 ? "Dec 25, 2025" : "Select date..."}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Start Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "12:00 PM" : "00:00"}
            </div>
          </div>
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">End Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "01:00 PM" : "00:00"}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${step >= 2 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Reason (Optional)</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 2 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 2 ? "Lunch break" : ""}
          </div>
        </div>

        <button
          className={`w-full bg-gray-900 text-white py-1.5 md:py-2.5 rounded-md md:rounded-lg text-[10px] md:text-sm font-medium transition-all duration-500 ${
            step === 3 && isAnimating ? "scale-95 bg-gray-800" : "scale-100"
          }`}
        >
          {step === 3 && isAnimating ? (
            <span className="flex items-center justify-center gap-1.5 md:gap-2">
              <Check className="w-3 md:w-4 h-3 md:h-4" /> Saved
            </span>
          ) : (
            "Save Break"
          )}
        </button>
      </div>
    </div>
  );
}

function RecurringDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-sm bg-white rounded-lg md:rounded-xl shadow-lg p-3 md:p-6 transform transition-all duration-500">
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <h4 className="font-semibold text-gray-900 text-xs md:text-base">Recurring Break</h4>
        <Repeat className="w-3.5 md:w-5 h-3.5 md:h-5 text-gray-600" />
      </div>
      
      <div className="space-y-2.5 md:space-y-4">
        <div className={`transition-all duration-500 ${step >= 0 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1.5 md:mb-2 block">Repeat Every</label>
          <div className="flex gap-1 md:gap-2">
            {["Mon", "Tue", "Wed", "Thu", "Fri"].map((day, i) => (
              <div
                key={day}
                className={`flex-1 border rounded-md md:rounded-lg py-1 md:py-2 text-[8px] md:text-xs font-medium text-center transition-all duration-500 ${
                  step >= 0 && i <= 4 ? "bg-gray-900 text-white border-gray-900" : "bg-white text-gray-600 border-gray-300"
                } ${step === 0 && isAnimating && i === 0 ? "scale-110 ring-2 ring-blue-300" : ""}`}
              >
                {day}
              </div>
            ))}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Start Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "12:00 PM" : "00:00"}
            </div>
          </div>
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">End Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "01:00 PM" : "00:00"}
            </div>
          </div>
        </div>

        <div className={`flex items-center gap-1.5 md:gap-2 p-2 md:p-3 bg-blue-50 border border-blue-200 rounded-md md:rounded-lg transition-all duration-500 ${step >= 2 ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
          <Check className="w-3 md:w-4 h-3 md:h-4 text-blue-600" />
          <span className="text-[10px] md:text-xs text-blue-900">Repeats every weekday</span>
        </div>

        <button
          className={`w-full bg-gray-900 text-white py-1.5 md:py-2.5 rounded-md md:rounded-lg text-[10px] md:text-sm font-medium transition-all duration-500 ${
            step === 3 && isAnimating ? "scale-95 bg-gray-800" : "scale-100"
          }`}
        >
          {step === 3 && isAnimating ? (
            <span className="flex items-center justify-center gap-1.5 md:gap-2">
              <Check className="w-3 md:w-4 h-3 md:h-4" /> Created
            </span>
          ) : (
            "Create Pattern"
          )}
        </button>
      </div>
    </div>
  );
}

function ServiceDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-sm bg-white rounded-lg md:rounded-xl shadow-lg p-3 md:p-6 transform transition-all duration-500">
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <h4 className="font-semibold text-gray-900 text-xs md:text-base">Add Service</h4>
        <Plus className="w-3.5 md:w-5 h-3.5 md:h-5 text-gray-600" />
      </div>
      
      <div className="space-y-2.5 md:space-y-4">
        <div className={`transition-all duration-500 ${step >= 0 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Service Name</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 0 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 0 ? "Haircut & Styling" : ""}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Price (£)</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "45.00" : "0.00"}
            </div>
          </div>
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Duration (min)</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "60" : "0"}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${step >= 2 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Category</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 2 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 2 ? "Hair Services" : "Select category..."}
          </div>
        </div>

        <button
          className={`w-full bg-gray-900 text-white py-1.5 md:py-2.5 rounded-md md:rounded-lg text-[10px] md:text-sm font-medium transition-all duration-500 ${
            step === 3 && isAnimating ? "scale-95 bg-gray-800" : "scale-100"
          }`}
        >
          {step === 3 && isAnimating ? (
            <span className="flex items-center justify-center gap-1.5 md:gap-2">
              <Check className="w-3 md:w-4 h-3 md:h-4" /> Added
            </span>
          ) : (
            "Add Service"
          )}
        </button>
      </div>
    </div>
  );
}

function PricingDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-sm bg-white rounded-lg md:rounded-xl shadow-lg p-3 md:p-6 transform transition-all duration-500">
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <h4 className="font-semibold text-gray-900 text-xs md:text-base">Smart Pricing Rule</h4>
        <Settings className="w-3.5 md:w-5 h-3.5 md:h-5 text-gray-600" />
      </div>
      
      <div className="space-y-2.5 md:space-y-4">
        <div className={`transition-all duration-500 ${step >= 0 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Rule Type</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 0 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 0 ? "Peak Hours Surcharge" : "Select type..."}
          </div>
        </div>

        <div className="grid grid-cols-2 gap-2 md:gap-3">
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Start Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "05:00 PM" : "00:00"}
            </div>
          </div>
          <div className={`transition-all duration-500 ${step >= 1 ? "opacity-100" : "opacity-30"}`}>
            <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">End Time</label>
            <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 1 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
              {step >= 1 ? "08:00 PM" : "00:00"}
            </div>
          </div>
        </div>

        <div className={`transition-all duration-500 ${step >= 2 ? "opacity-100" : "opacity-30"}`}>
          <label className="text-[10px] md:text-xs font-medium text-gray-700 mb-1 md:mb-1.5 block">Price Adjustment</label>
          <div className={`border rounded-md md:rounded-lg px-2 md:px-3 py-1.5 md:py-2 text-[10px] md:text-sm ${step === 2 && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}>
            {step >= 2 ? "+20%" : "0%"}
          </div>
        </div>

        <div className={`flex items-center gap-1.5 md:gap-2 p-2 md:p-3 bg-green-50 border border-green-200 rounded-md md:rounded-lg transition-all duration-500 ${step >= 3 ? "opacity-100 scale-100" : "opacity-0 scale-95"}`}>
          <Check className="w-3 md:w-4 h-3 md:h-4 text-green-600" />
          <span className="text-[10px] md:text-xs text-green-900">£45 → £54 during peak hours</span>
        </div>
      </div>
    </div>
  );
}

function HoursDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-sm bg-white rounded-lg md:rounded-xl shadow-lg p-3 md:p-6 transform transition-all duration-500">
      <div className="flex items-center justify-between mb-3 md:mb-6">
        <h4 className="font-semibold text-gray-900 text-xs md:text-base">Opening Hours</h4>
        <Calendar className="w-3.5 md:w-5 h-3.5 md:h-5 text-gray-600" />
      </div>
      
      <div className="space-y-2 md:space-y-3">
        {["Monday", "Tuesday", "Wednesday"].map((day, i) => (
          <div
            key={day}
            className={`flex items-center justify-between p-2 md:p-3 border rounded-md md:rounded-lg transition-all duration-500 ${
              step >= i ? "opacity-100" : "opacity-30"
            } ${step === i && isAnimating ? "border-blue-500 ring-2 ring-blue-100" : "border-gray-300"}`}
          >
            <span className="text-[10px] md:text-sm font-medium text-gray-900">{day}</span>
            <div className="flex items-center gap-1.5 md:gap-2">
              <span className="text-[8px] md:text-xs text-gray-600">
                {step >= i ? "9:00 AM - 6:00 PM" : "Closed"}
              </span>
              <div className={`w-7 md:w-10 h-3.5 md:h-5 rounded-full transition-all duration-300 ${step >= i ? "bg-gray-900" : "bg-gray-300"}`}>
                <div className={`w-2.5 md:w-4 h-2.5 md:h-4 bg-white rounded-full mt-0.5 transition-all duration-300 ${step >= i ? "ml-3.5 md:ml-5" : "ml-0.5"}`} />
              </div>
            </div>
          </div>
        ))}

        <button
          className={`w-full bg-gray-900 text-white py-1.5 md:py-2.5 rounded-md md:rounded-lg text-[10px] md:text-sm font-medium mt-2 md:mt-4 transition-all duration-500 ${
            step === 3 && isAnimating ? "scale-95 bg-gray-800" : "scale-100"
          }`}
        >
          {step === 3 && isAnimating ? (
            <span className="flex items-center justify-center gap-1.5 md:gap-2">
              <Check className="w-3 md:w-4 h-3 md:h-4" /> Updated
            </span>
          ) : (
            "Save Hours"
          )}
        </button>
      </div>
    </div>
  );
}

function BookingsDemo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[280px] md:max-w-md bg-white rounded-lg md:rounded-xl shadow-lg overflow-hidden transform transition-all duration-500">
      <div className="bg-gray-900 text-white p-2.5 md:p-4 flex items-center justify-between">
        <h4 className="font-semibold text-xs md:text-base">Today's Bookings</h4>
        <span className="text-[8px] md:text-xs bg-white/20 px-1.5 md:px-2 py-0.5 md:py-1 rounded">3 appointments</span>
      </div>
      
      <div className="p-2.5 md:p-4 space-y-2 md:space-y-3">
        {[
          { time: "10:00 AM", name: "Sarah Johnson", service: "Haircut" },
          { time: "02:00 PM", name: "Mike Brown", service: "Color Treatment" },
          { time: "04:30 PM", name: "Emma Wilson", service: "Styling" }
        ].map((booking, i) => (
          <div
            key={i}
            className={`p-2 md:p-3 border rounded-md md:rounded-lg transition-all duration-500 ${
              step >= i ? "opacity-100 translate-x-0" : "opacity-0 -translate-x-4"
            } ${step === i && isAnimating ? "border-blue-500 bg-blue-50 scale-105" : "border-gray-200"}`}
          >
            <div className="flex items-center justify-between mb-1 md:mb-2">
              <span className="text-[10px] md:text-sm font-semibold text-gray-900">{booking.time}</span>
              <span className={`text-[8px] md:text-xs px-1.5 md:px-2 py-0.5 rounded-full ${step === i && isAnimating ? "bg-green-100 text-green-700" : "bg-gray-100 text-gray-600"}`}>
                {step === i && isAnimating ? "Confirmed" : "Pending"}
              </span>
            </div>
            <p className="text-[10px] md:text-sm text-gray-900 font-medium">{booking.name}</p>
            <p className="text-[8px] md:text-xs text-gray-600">{booking.service}</p>
          </div>
        ))}
      </div>
    </div>
  );
}
