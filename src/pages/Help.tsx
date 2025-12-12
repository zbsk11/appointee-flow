import { ArrowRight } from "lucide-react";
import { Link } from "react-router-dom";
import { Navigation } from "@/components/Navigation";
import { Footer } from "@/components/Footer";
import helpCustomers from "@/assets/help-customers.jpg";
import helpProfessionals from "@/assets/help-professionals.jpg";

export default function Help() {
  return (
    <div className="min-h-screen bg-background">
      <Navigation />
      
      <main className="pt-[calc(6rem+env(safe-area-inset-top))] md:pt-32 pb-12 md:pb-20">
        <div className="max-w-5xl mx-auto px-5 md:px-6">
          <h1 className="text-2xl md:text-5xl font-bold text-center mb-8 md:mb-16">Get support</h1>
          
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
            {/* For Customers Card */}
            <Link
              to="/contact-support?type=customer"
              className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="flex md:flex-col">
                <div className="w-24 md:w-full aspect-square md:aspect-video overflow-hidden flex-shrink-0">
                  <img
                    src={helpCustomers}
                    alt="Customer support"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 md:p-8 flex-1">
                  <h2 className="text-base md:text-2xl font-bold mb-1.5 md:mb-3">For customers</h2>
                  <p className="text-muted-foreground text-xs md:text-base mb-3 md:mb-6">
                    Help with booking services through Reservet
                  </p>
                  <div className="flex items-center justify-end text-primary group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
                  </div>
                </div>
              </div>
            </Link>

            {/* For Professionals Card */}
            <Link
              to="/contact-support?type=professional"
              className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="flex md:flex-col">
                <div className="w-24 md:w-full aspect-square md:aspect-video overflow-hidden flex-shrink-0">
                  <img
                    src={helpProfessionals}
                    alt="Professional support"
                    className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                  />
                </div>
                <div className="p-4 md:p-6 flex-1">
                  <h2 className="text-base md:text-2xl font-bold mb-1.5 md:mb-3">For professionals</h2>
                  <p className="text-muted-foreground text-xs md:text-sm mb-3 md:mb-5">
                    Support with running your business on Reservet
                  </p>
                  <div className="flex items-center justify-end text-primary group-hover:translate-x-1 transition-transform">
                    <ArrowRight className="w-4 md:w-5 h-4 md:h-5" />
                  </div>
                </div>
              </div>
            </Link>
          </div>
        </div>
      </main>

      <Footer />
    </div>
  );
}