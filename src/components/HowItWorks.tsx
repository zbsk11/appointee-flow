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
                          stroke="#6B9FFF"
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
                      currentStep === index ? 'text-gray-900 scale-110' : 'text-gray-300'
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
                      ? 'border-gray-900 shadow-lg shadow-gray-200' 
                      : 'border-gray-200 shadow-sm'
                  }`}>
                    {step.demo}
                  </div>

                  {/* Step Info */}
                  <div className="text-center">
                    <div className={`inline-flex items-center justify-center w-12 h-12 rounded-full mb-4 transition-all duration-500 ${
                      currentStep === index 
                        ? 'bg-[#6B9FFF] text-white scale-110' 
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
                      currentStep === index ? 'border-gray-900' : 'border-gray-300'
                    }`} />
                    {/* Arrow */}
                    <div className={`absolute bottom-0 left-1/2 transform -translate-x-1/2 translate-y-1/2 transition-all duration-500 ${
                      currentStep === index ? 'text-gray-900 scale-110' : 'text-gray-400'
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
                      ? 'bg-[#6B9FFF] text-white scale-110' 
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
                        ? 'border-gray-900 shadow-lg shadow-gray-200' 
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
                  currentStep === index ? 'w-8 bg-gray-900' : 'w-2 bg-gray-300'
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
  const days = [
    { name: 'Sun', closed: true },
    { name: 'Mon', closed: false },
    { name: 'Tue', closed: false },
    { name: 'Wed', closed: false }
  ];
  
  return (
    <div className="w-full max-w-[200px] space-y-1.5">
      {days.map((day, idx) => (
        <div key={idx} className={`bg-gray-50 rounded-lg p-2 border transition-all duration-500 ${
          step === 0 && isAnimating && !day.closed ? 'border-gray-900 ring-2 ring-gray-100 scale-105' : 'border-gray-200'
        }`}>
          <div className="flex items-center justify-between">
            <div className="text-[10px] font-medium text-gray-900">{day.name}</div>
            {day.closed ? (
              <div className="text-[9px] text-gray-500">Closed</div>
            ) : (
              <div className="flex items-center gap-1">
                <div className="w-3 h-3 bg-gray-900 rounded-full" />
                <div className="text-[8px] text-gray-600">9:00 AM - 5:00 PM</div>
              </div>
            )}
          </div>
        </div>
      ))}
    </div>
  );
}

function Step2Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  const instagramUrl = "https://kqjjvpgyzwefeyzytnsg.supabase.co/storage/v1/object/public/landing-assets/instagram.png";
  const tiktokUrl = "https://kqjjvpgyzwefeyzytnsg.supabase.co/storage/v1/object/public/landing-assets/tiktok.png";
  
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-gradient-to-r rounded-lg p-3 transition-all duration-500 ${
        step === 1 && isAnimating ? 'scale-105 shadow-lg' : ''
      }`} style={{ 
        background: 'linear-gradient(to right, #adc7ff, #4a8fff)'
      }}>
        <div className="text-[10px] font-medium text-white/90 mb-1">Your Booking Link</div>
        <div className="text-xs text-white font-mono">reservet.com/yourbiz</div>
      </div>
      <div className={`bg-gray-50 rounded-lg p-2.5 border border-gray-200 flex items-center gap-2 transition-all duration-500 ${
        step === 1 && isAnimating ? 'scale-105' : ''
      }`}>
        <img src={instagramUrl} alt="Instagram" className="w-6 h-6 rounded" />
        <div className="flex-1 text-[10px] text-gray-600">Link in Bio</div>
        {step === 1 && <Check className="w-3 h-3 text-green-600" />}
      </div>
      <div className={`bg-gray-50 rounded-lg p-2.5 border border-gray-200 flex items-center gap-2 transition-all duration-500 ${
        step === 1 && isAnimating ? 'scale-105' : ''
      }`}>
        <img src={tiktokUrl} alt="TikTok" className="w-6 h-6 rounded" />
        <div className="flex-1 text-[10px] text-gray-600">Link in Bio</div>
        {step === 1 && <Check className="w-3 h-3 text-green-600" />}
      </div>
    </div>
  );
}

function Step3Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-[#FFF9E6] rounded-lg p-2.5 border-2 transition-all duration-500 ${
        step === 2 && isAnimating ? 'border-gray-900 scale-105 shadow-lg' : 'border-[#E8D899]'
      }`}>
        <div className="flex items-center justify-between mb-2">
          <div className="flex items-center gap-1.5">
            <div className="w-5 h-5 bg-gray-900 rounded-full flex items-center justify-center text-white text-[8px] font-bold">
              EM
            </div>
            <div className="text-[10px] font-semibold text-gray-900">Emily Martinez</div>
          </div>
          <div className="text-[8px] px-2 py-0.5 border border-gray-900 rounded-full">Pending</div>
        </div>
        <div className="text-[8px] text-gray-600 mb-0.5">SERVICE</div>
        <div className="text-[10px] font-semibold text-gray-900 mb-2">Classic Manicure</div>
        <div className="flex items-center justify-between text-[8px] text-gray-600">
          <div className="flex items-center gap-1">
            <span>⏰</span>
            <span>11:00 - 11:45</span>
          </div>
          <div className="flex items-center gap-1">
            <span>⏱</span>
            <span>45 min</span>
          </div>
          <div className="text-[11px] font-bold text-gray-900">£20</div>
        </div>
      </div>
      <div className="bg-white rounded-lg p-1.5 border border-gray-200">
        <div className="text-[8px] font-medium text-gray-600 mb-1">Legend:</div>
        <div className="flex flex-wrap gap-1.5 text-[7px]">
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-green-400 rounded-sm" />
            <span>Paid in Full</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-blue-400 rounded-sm" />
            <span>Deposit Paid</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-yellow-200 rounded-sm" />
            <span>Pending</span>
          </div>
          <div className="flex items-center gap-1">
            <div className="w-2 h-2 bg-purple-200 rounded-sm" />
            <span>Confirmed</span>
          </div>
        </div>
      </div>
    </div>
  );
}

function Step4Demo({ step, isAnimating }: { step: number; isAnimating: boolean }) {
  const transactions = [
    { date: '10/11/2025', customer: 'Emily Martinez', email: 'zbedits1@gmail.com', service: 'Bob cut', type: 'deposit', amount: '£10.00', fees: '-£0.10', net: '£9.90', status: 'succeeded' },
    { date: '10/10/2025', customer: 'Emily Martinez', email: 'zbedits1@gmail.com', service: 'Bob cut', type: 'deposit', amount: '£10.00', fees: '-£0.10', net: '£9.90', status: 'succeeded' }
  ];
  
  return (
    <div className="w-full max-w-[200px] space-y-2">
      <div className={`bg-white rounded-lg p-2 border transition-all duration-500 ${
        step === 3 && isAnimating ? 'border-gray-900 scale-105 shadow-lg' : 'border-gray-200'
      }`}>
        <div className="text-[9px] font-semibold text-gray-900 mb-1">Transaction History</div>
        <div className="text-[7px] text-gray-500 mb-2">View and manage all payment transactions</div>
        
        <div className="space-y-1">
          {transactions.map((txn, idx) => (
            <div key={idx} className="bg-gray-50 rounded p-1.5 text-[7px]">
              <div className="flex justify-between items-start mb-0.5">
                <div>
                  <div className="font-medium text-gray-900">{txn.customer}</div>
                  <div className="text-gray-500">{txn.email}</div>
                </div>
                <div className="text-gray-900 text-[8px] px-1.5 py-0.5 bg-green-100 rounded">{txn.status}</div>
              </div>
              <div className="flex justify-between">
                <span className="text-gray-600">{txn.service}</span>
                <span className="text-gray-900 font-semibold">{txn.net}</span>
              </div>
            </div>
          ))}
        </div>
      </div>
      {step === 3 && (
        <div className="flex items-center gap-1 text-green-600 text-xs animate-fade-in">
          <TrendingUp className="w-3 h-3" /> Growing Fast!
        </div>
      )}
    </div>
  );
}
