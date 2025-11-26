import { Link } from "react-router-dom";

export function CTASection() {
  return (
    <section className="relative py-12 md:py-20 px-5 md:px-8 bg-white overflow-hidden">
      {/* Blue gradient background - semi-circle from bottom */}
      <div 
        className="absolute left-1/2 bottom-0 -translate-x-1/2 w-[100%] h-[60%] pointer-events-none opacity-80 blur-[80px]"
        style={{
          background: 'radial-gradient(ellipse 80% 100% at 50% 100%, #a8d5ff, #c5e4ff 30%, transparent 70%)'
        }}
      ></div>

      <div className="max-w-7xl mx-auto text-center relative z-10">
        <h2 className="text-lg md:text-5xl font-medium text-[#1A1A1A] mb-3 md:mb-4 leading-tight">
          Build a Booking Experience Your<br />Customers Will Love
        </h2>
        <p className="text-[10px] md:text-sm text-[#6A6A6A] mb-6 md:mb-8 max-w-md mx-auto">
          Ensure both are successful with Reservet
        </p>
        
        <Link to="/enroll/basics">
          <button className="bg-gradient-to-br from-[#1A1A1A] to-[#2D2D2D] hover:from-[#2A2A2A] hover:to-[#3D3D3D] text-white px-8 md:px-10 py-3 md:py-3.5 rounded-full font-medium text-xs md:text-sm shadow-lg hover:shadow-xl transition-all duration-300 mb-6">
            Get Started
          </button>
        </Link>
      </div>
    </section>
  );
}