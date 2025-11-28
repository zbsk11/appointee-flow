import { X, ChevronRight, Globe } from "lucide-react";
import { Link } from "react-router-dom";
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

  return (
    <Sheet open={isOpen} onOpenChange={onClose}>
      <SheetContent side="right" className="w-full p-0 flex flex-col">
        {/* Header */}
        <SheetHeader className="p-6 pb-4">
          <div className="flex items-center justify-between">
            <SheetTitle className="text-2xl font-semibold">
              {isBusinessView ? "For businesses" : "For customers"}
            </SheetTitle>
            <button
              onClick={onClose}
              className="rounded-full p-2 hover:bg-gray-100 transition-colors"
            >
              <X className="h-6 w-6" />
            </button>
          </div>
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
              <span className="text-[#6366f1] font-medium">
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

            {!isBusinessView && (
              <>
                <Link
                  to="/browse"
                  onClick={onClose}
                  className="flex items-center justify-between py-3 px-2 hover:bg-white rounded-lg transition-colors"
                >
                  <span className="font-medium">Home</span>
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
