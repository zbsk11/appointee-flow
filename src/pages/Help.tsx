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
      
      <main className="pt-32 pb-20">
        <div className="max-w-5xl mx-auto px-6">
          <h1 className="text-5xl font-bold text-center mb-16">Get support</h1>
          
          <div className="grid md:grid-cols-2 gap-6">
            {/* For Customers Card */}
            <Link
              to="/contact-support?type=customer"
              className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={helpCustomers}
                  alt="Customer support"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-3">For customers</h2>
                <p className="text-muted-foreground mb-6">
                  Help with booking services through Reservet
                </p>
                <div className="flex items-center justify-end text-primary group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-5 h-5" />
                </div>
              </div>
            </Link>

            {/* For Professionals Card */}
            <Link
              to="/contact-support?type=professional"
              className="group block bg-white rounded-2xl overflow-hidden shadow-sm hover:shadow-lg transition-all duration-300 border border-gray-100"
            >
              <div className="aspect-video overflow-hidden">
                <img
                  src={helpProfessionals}
                  alt="Professional support"
                  className="w-full h-full object-cover group-hover:scale-105 transition-transform duration-300"
                />
              </div>
              <div className="p-8">
                <h2 className="text-2xl font-bold mb-3">For professionals</h2>
                <p className="text-muted-foreground mb-6">
                  Support with running your business on Reservet
                </p>
                <div className="flex items-center justify-end text-primary group-hover:translate-x-1 transition-transform">
                  <ArrowRight className="w-5 h-5" />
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