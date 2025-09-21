import { Button } from "@/components/ui/button";
import { Menu } from "lucide-react";

export function Navigation() {
  return (
    <nav className="w-full bg-background border-b border-border">
      <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8">
        <div className="flex justify-between items-center h-16">
          <div className="flex items-center">
            <h1 className="text-2xl font-bold text-brand-primary">Reservet</h1>
          </div>
          
          <div className="flex items-center space-x-4">
            <Button variant="ghost" className="text-brand-primary hover:text-brand-accent">
              For business
            </Button>
            <Button variant="ghost" size="sm" className="text-brand-primary hover:text-brand-accent">
              <Menu className="h-4 w-4 mr-1" />
              Menu
            </Button>
          </div>
        </div>
      </div>
    </nav>
  );
}