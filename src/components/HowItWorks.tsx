import { useState, useEffect } from "react";
import { UserPlus, Link2, Calendar, TrendingUp, Check } from "lucide-react";

export function HowItWorks() {
  const [currentStep, setCurrentStep] = useState(0);
  const [isAnimating, setIsAnimating] = useState(false);

  useEffect(() => {
    const interval = setInterval(() => {
      setIsAnimating(true);
      setTimeout(() => {
        setCurrentStep((prev) => (prev + 1) % 4);
        setIsAnimating(false);
      }, 600);
    }, 4000);

    return () => clearInterval(interval);
  }, []);

  const steps = [
    {
      icon: UserPlus,
      title: "Sign Up & Configure",
      description: "Set your work hours, booking preferences and services",
      demo: <Step1Demo step={currentStep} isAnimating={isAnimating} />
    },
    {
      icon: Link2,
      title: "Share Your Link",
      description: "Add booking link to social media and share with customers",
      demo: <Step2Demo step={currentStep} isAnimating={isAnimating} />
    },
    {
      icon: Calendar,
      title: "Receive Bookings",
      description: "Customers book and pay online automatically",
      demo: <Step3Demo step={currentStep} isAnimating={isAnimating} />
    },
    {
      icon: TrendingUp,
      title: "Manage & Grow",
      description: "Track appointments, payments and grow your business",
      demo: <Step4Demo step={currentStep} isAnimating={isAnimating} />
    }
  ];

  return (
    <section className="py-12 md:py-24 px-5 md:px-8 bg-gradient-to-b from-white to-gray-50">
      <div className="max-w-7xl mx-auto">
        {/* Header */}
        <div className="text-center mb-8 md:mb-16">
          <p className="text-blue-500 text-[10px] md:text-sm font-medium mb-2 md:mb-4">
            How it works
          </p>
          <h2 className="text-lg md:text-5xl font-medium text-[#1A1A1A] mb-2 md:mb-6 leading-[1.15]">
            Get Started in Minutes
          </h2>
          <p className="text-[#6A6A6A] text-[11px] md:text-base max-w-2xl mx-auto font-light leading-relaxed">
            Simple setup process to get your booking system live and ready to accept customers
          </p>
        </div>

        {/* Steps - Mobile: Vertical, Desktop: Horizontal */}
        <div className="relative">
          {/* Desktop: Horizontal Layout */}
          <div className="hidden lg:grid lg:grid-cols-4 gap-8 relative">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className="absolute top-[120px] left-[calc(50%+80px)] w-[calc(100%-160px)] h-[2px] flex items-center z-0">
                    {/* Dotted path */}
                    <svg className="w-full h-16" viewBox="0 0 200 64" preserveAspectRatio="none">
                      <path
                        d="M 0 32 Q 50 0, 100 32 T 200 32"
                        fill="none"
                        stroke="#E5E7EB"
                        strokeWidth="2"
                        strokeDasharray="6,6"
                        className="transition-all duration-1000"
                      />
                      {currentStep === index && (
                        <path
                          d="M 0 32 Q 50 0, 100 32 T 200 32"
                          fill="none"
                          stroke="#3B82F6"
                          strokeWidth="2"
                          strokeDasharray="6,6"
                          className="animate-[dash_2s_linear_infinite]"
                          style={{
                            strokeDashoffset: 0,
                            animation: 'dash 2s linear infinite'
                          }}
                        />
                      )}
                    </svg>
                    {/* Arrow */}
                    <div className={`absolute right-0 transform translate-x-1/2 transition-all duration-500 ${
                      currentStep === index ? 'text-blue-500 scale-110' : 'text-gray-300'
                    }`}>
                      <svg width="20" height="20" viewBox="0 0 20 20" fill="currentColor">
                        <path d="M10 0 L10 14 L6 10 M10 14 L14 10" stroke="currentColor" strokeWidth="2" fill="none" strokeLinecap="round" />
                        <circle cx="10" cy="16" r="2" fill="currentColor" />
                      </svg>
                    </div>
                  </div>
                )}

                {/* Step Content */}
                <div className="relative z-10">
                  {/* Demo Area */}
                  <div className={`bg-white rounded-xl border-2 p-6 mb-6 h-[240px] flex items-center justify-center transition-all duration-500 ${
                    currentStep === index 
                      ? 'border-blue-500 shadow-lg shadow-blue-100' 
                      : 'border-gray-200 shadow-sm'
                  }`}>
                    {step.demo}
                  </div>

                  {/* Step Info */}
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-4 transition-all duration-500 ${
                      currentStep === index 
                        ? 'bg-blue-500 text-white scale-110' 
                        : 'bg-gray-100 text-gray-600'
                    }`}>
                      <step.icon className="w-6 h-6" />
                    </div>
                    <h3 className="text-lg font-semibold text-[#1A1A1A] mb-2">{step.title}</h3>
                    <p className="text-sm text-[#6A6A6A] leading-relaxed">{step.description}</p>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Mobile: Vertical Layout */}
          <div className="lg:hidden space-y-8">
            {steps.map((step, index) => (
              <div key={index} className="relative">
                {/* Connecting Line */}
                {index < steps.length - 1 && (
                  <div className="absolute left-[24px] top-[280px] w-[2px] h-[calc(100%-240px)] z-0">
                    <div className={`w-full h-full border-l-2 border-dashed transition-colors duration-500 ${
                      currentStep === index ? 'border-blue-400' : 'border-gray-300'
                    }`} />
                    {/* Arrow */}
                    <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 transition-all duration-500 ${
                      currentStep === index ? 'text-blue-500 scale-110' : 'text-gray-400'
                    }`}>
                      ↓
                    </div>
                  </div>
                )}

                {/* Step Content */}
                <div className="relative z-10 flex gap-4">
                  {/* Step Number */}
                  <div className={`flex-shrink-0 w-12 h-12 rounded-full flex items-center justify-center font-semibold transition-all duration-500 ${
                    currentStep === index 
                      ? 'bg-blue-500 text-white scale-110' 
                      : 'bg-gray-100 text-gray-600'
                  }`}>
                    <step.icon className="w-6 h-6" />
                  </div>

                  {/* Content */}
                  <div className="flex-1">
                    <h3 className="text-base font-semibold text-[#1A1A1A] mb-2">{step.title}</h3>
                    <p className="text-sm text-[#6A6A6A] mb-4 leading-relaxed">{step.description}</p>
                    
                    {/* Demo Area */}
                    <div className={`bg-white rounded-xl border-2 p-4 h-[200px] flex items-center justify-center transition-all duration-500 ${
                      currentStep === index 
                        ? 'border-blue-500 shadow-lg shadow-blue-100' 
                        : 'border-gray-200 shadow-sm'
                    }`}>
                      {step.demo}
                    </div>
                  </div>
                </div>
              </div>
            ))}
          </div>

          {/* Progress Dots */}
          <div className="flex justify-center gap-2 mt-8 md:mt-12">
            {steps.map((_, index) => (
              <div
                key={index}
                className={`h-2 rounded-full transition-all duration-500 ${
                  currentStep === index ? 'w-8 bg-blue-500' : 'w-2 bg-gray-300'
                }`}
              />
            ))}
          </div>
        </div>
      </div>

      {/* Keyframe animation for dashed line */}
      <style>{`
        @keyframes dash {
          to {
            stroke-dashoffset: -100;
          }
        }
      `}</style>
    </section>
  );
}

// Demo Components
function Step1Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-gray-50 rounded-lg p-3 border transition-all duration-500 ${
        step === 0 && isAnimating ? 'border-blue-500 ring-2 ring-blue-100 scale-105' : 'border-gray-200'
      }`}>
        <div className="text-[10px] font-medium text-gray-600 mb-1">Working Hours</div>
        <div className="text-xs text-gray-900">Mon-Fri: 9AM-6PM</div>
      </div>
      <div className={`bg-gray-50 rounded-lg p-3 border transition-all duration-500 ${
        step === 0 && isAnimating ? 'border-blue-500 ring-2 ring-blue-100 scale-105' : 'border-gray-200'
      }`}>
        <div className="text-[10px] font-medium text-gray-600 mb-1">Services Added</div>
        <div className="text-xs text-gray-900">Haircut - £45 (60min)</div>
      </div>
      {step === 0 && (
        <div className="flex items-center gap-1 text-green-600 text-xs animate-fade-in">
          <Check className="w-3 h-3" /> Setup Complete
        </div>
      )}
    </div>
  );
}

function Step2Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-gradient-to-r from-blue-500 to-blue-600 rounded-lg p-3 transition-all duration-500 ${
        step === 1 && isAnimating ? 'scale-105 shadow-lg' : ''
      }`}>
        <div className="text-[10px] font-medium text-white/80 mb-1">Your Booking Link</div>
        <div className="text-xs text-white font-mono">reservet.com/yourbiz</div>
      </div>
      <div className={`bg-gray-50 rounded-lg p-3 border border-gray-200 flex items-center gap-2 transition-all duration-500 ${
        step === 1 && isAnimating ? 'scale-105' : ''
      }`}>
        <div className="w-8 h-8 bg-gradient-to-br from-pink-500 to-purple-500 rounded-lg flex items-center justify-center text-white text-xs">
          IG
        </div>
        <div className="flex-1 text-[10px] text-gray-600">Link in Bio</div>
        {step === 1 && <Check className="w-3 h-3 text-green-600" />}
      </div>
    </div>
  );
}

function Step3Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-white rounded-lg p-3 border-2 transition-all duration-500 ${
        step === 2 && isAnimating ? 'border-green-500 scale-105 shadow-lg' : 'border-gray-200'
      }`}>
        <div className="flex items-center gap-2 mb-2">
          <div className="w-6 h-6 bg-gray-200 rounded-full" />
          <div className="text-xs font-medium text-gray-900">Sarah M.</div>
        </div>
        <div className="text-[10px] text-gray-600">Haircut • Tomorrow 2PM</div>
        <div className="text-xs font-semibold text-green-600 mt-1">£45.00 Paid</div>
      </div>
      {step === 2 && (
        <div className="bg-green-50 border border-green-200 rounded-lg p-2 text-center animate-fade-in">
          <div className="text-xs text-green-700 font-medium">New Booking!</div>
        </div>
      )}
    </div>
  );
}

function Step4Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-gradient-to-br from-blue-50 to-purple-50 rounded-lg p-3 border border-blue-200 transition-all duration-500 ${
        step === 3 && isAnimating ? 'scale-105 shadow-lg' : ''
      }`}>
        <div className="text-[10px] font-medium text-gray-600 mb-2">Today's Stats</div>
        <div className="space-y-1">
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Bookings</span>
            <span className="font-semibold text-gray-900">12</span>
          </div>
          <div className="flex justify-between text-xs">
            <span className="text-gray-600">Revenue</span>
            <span className="font-semibold text-green-600">£540</span>
          </div>
        </div>
      </div>
      {step === 3 && (
        <div className="flex items-center gap-1 text-blue-600 text-xs animate-fade-in">
          <TrendingUp className="w-3 h-3" /> Growing Fast!
        </div>
      )}
    </div>
  );
}
