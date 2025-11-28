import { ChevronRight, Globe, LogOut, User } from "lucide-react";
import { Link, useNavigate } from "react-router-dom";
import { useBusinessProfile } from "@/hooks/useBusinessProfile";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  Sheet,
  SheetContent,
  SheetHeader,
  SheetTitle,
} from "@/components/ui/sheet";

interface MobileMenuSheetProps {
  isOpen: boolean;
  onClose: () => void;
  variant: "business" | "customer";
}

export function MobileMenuSheet({ isOpen, onClose, variant }: MobileMenuSheetProps) {
  const isBusinessView = variant === "business";
  const navigate = useNavigate();
  const { businessName, isAuthenticated, loading } = useBusinessProfile();

  const handleSignOut = async () => {
    try {
      await supabase.auth.signOut();
      toast.success("Signed out successfully");
      onClose();
      navigate("/");
    } catch (error) {
      console.error("Error signing out:", error);
      toast.error("Failed to sign out");
    }
  };

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="p-6 pb-4 text-left">
          <SheetTitle className="text-2xl font-semibold text-left">
            {isBusinessView ? "For businesses" : "For customers"}
          </SheetTitle>
        </SheetHeader>

        {/* Menu Content */}
        <div className="flex-1 overflow-y-auto px-6 pb-6 space-y-4">
          {/* Main Actions */}
          <div className="bg-gray-50 rounded-2xl p-4 space-y-1">
            <Link
              to={isBusinessView ? "/business-signin" : "/browse"}
              onClick={onClose}
              className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
            >
              <span className="font-medium" style={{ color: isBusinessView ? 'rgb(139, 184, 255)' : 'hsl(var(--brand-primary))' }}>
                {isBusinessView ? "Log in or sign up" : "Browse businesses"}
              </span>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            {isBusinessView && (
              <>
                <Link
                  to="/"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">Home</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                <Link
                  to="/features"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">Features</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                <Link
                  to="/pricing"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">Pricing</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                <Link
                  to="/about"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">About</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>

                <Link
                  to="/contact"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">Contact</span>
                  <ChevronRight className="h-5 w-5 text-gray-400" />
                </Link>
              </>
            )}

          </div>

          {/* Secondary Actions */}
          <div className="bg-gray-50 rounded-2xl p-4 space-y-1">
            <Link
              to="/help"
              onClick={onClose}
              className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
            >
              <span className="font-medium">Help and support</span>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <Link
              to="/faqs"
              onClick={onClose}
              className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
            >
              <span className="font-medium">FAQs</span>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </Link>

            <div className="flex items-center justify-between py-3 px-2">
              <div className="flex items-center gap-2">
                <Globe className="h-5 w-5 text-gray-600" />
                <span className="font-medium">English</span>
              </div>
              <ChevronRight className="h-5 w-5 text-gray-400" />
            </div>
          </div>

          {/* Login / Continue Button - Customer View Only */}
          {!isBusinessView && !loading && (
            <>
              {isAuthenticated && businessName ? (
                <>
                  <Link
                    to="/portal/dashboard"
                    onClick={onClose}
                    className="rounded-2xl p-4 flex items-center justify-between hover:bg-[rgb(120,165,235)] transition-colors"
                    style={{ backgroundColor: 'rgb(139, 184, 255)', color: 'white' }}
                  >
                    <div className="flex items-center gap-2">
                      <User className="h-5 w-5" />
                      <span className="font-medium">Continue as {businessName}</span>
                    </div>
                    <ChevronRight className="h-6 w-6" />
                  </Link>
                  
                  <button
                    onClick={handleSignOut}
                    className="bg-red-50 rounded-2xl p-4 flex items-center justify-between hover:bg-red-100 transition-colors text-red-600"
                  >
                    <div className="flex items-center gap-2">
                      <LogOut className="h-5 w-5" />
                      <span className="font-medium">Sign out</span>
                    </div>
                    <ChevronRight className="h-6 w-6" />
                  </button>
                </>
              ) : (
                <Link
                  to="/business-signin"
                  onClick={onClose}
                  className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-100 transition-colors"
                  style={{ color: 'rgb(139, 184, 255)' }}
                >
                  <span className="font-medium">Login or signup</span>
                  <ChevronRight className="h-6 w-6 text-gray-400" />
                </Link>
              )}
            </>
          )}

          {/* Switch View */}
          <Link
            to={isBusinessView ? "/browse" : "/"}
            onClick={onClose}
            className="bg-gray-50 rounded-2xl p-4 flex items-center justify-between hover:bg-gray-100 transition-colors"
          >
            <span className="font-medium">
              {isBusinessView ? "For customers" : "For businesses"}
            </span>
            <ChevronRight className="h-6 w-6" />
          </Link>
        </div>
      </SheetContent>
    </Sheet>
  );
}
