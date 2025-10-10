import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import beautyProfessionalsImage from "@/assets/beauty-professionals.jpg";

export default function BusinessSignIn() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [formData, setFormData] = useState({
    email: "",
    password: "",
  });
  const [isLoading, setIsLoading] = useState(false);

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      const { error } = await supabase.auth.signInWithPassword({
        email: formData.email,
        password: formData.password
      });

      if (error) {
        toast({
          title: "Sign In Failed",
          description: error.message,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Welcome back!",
        description: "You have successfully signed in.",
      });

      // Navigate to portal
      navigate("/portal/dashboard");
    } catch (error: any) {
      console.error("Sign in error:", error);
      toast({
        title: "Error",
        description: "An unexpected error occurred. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="min-h-screen flex flex-col lg:flex-row">
      {/* Image Section - Top on mobile, Right on desktop */}
      <div className="relative h-64 lg:h-auto lg:flex-1 order-1 lg:order-2">
        <img
          src={beautyProfessionalsImage}
          alt="Beauty professionals working"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        {/* Rounded bottom cutoff for mobile */}
        <div className="absolute bottom-0 left-0 right-0 h-8 bg-background rounded-t-3xl lg:hidden" />
      </div>

      {/* Form Section - Bottom on mobile, Left on desktop */}
      <div className="flex-1 flex items-center justify-center p-6 lg:p-8 bg-background order-2 lg:order-1 -mt-8 lg:mt-0">
        <div className="w-full max-w-md space-y-6 lg:space-y-8">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">R</span>
            </div>
            <span className="text-xl font-bold text-foreground">Reservet Business</span>
          </div>

          {/* Form Header */}
          <div className="space-y-2">
            <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
              Sign in to your account
            </h1>
            <p className="text-muted-foreground">
              Welcome back! Please sign in to continue.
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            <div className="space-y-2">
              <Label htmlFor="email">Email</Label>
              <Input
                id="email"
                name="email"
                type="email"
                placeholder="Enter your email"
                value={formData.email}
                onChange={handleInputChange}
                required
                className="w-full"
              />
            </div>

            <div className="space-y-2">
              <Label htmlFor="password">Password</Label>
              <Input
                id="password"
                name="password"
                type="password"
                placeholder="Enter your password"
                value={formData.password}
                onChange={handleInputChange}
                required
                className="w-full"
              />
            </div>

            <Button type="submit" className="w-full" disabled={isLoading}>
              {isLoading ? "Signing in..." : "Sign in"}
            </Button>
          </form>

          {/* Sign Up Link */}
          <div className="text-center">
            <span className="text-muted-foreground">
              Don't have an account? 
            </span>
            <button
              type="button"
              onClick={() => navigate("/enroll/basics")}
              className="text-primary hover:underline font-medium ml-1"
            >
              Enroll your business
            </button>
          </div>

          {/* Back to main site */}
          <div className="text-center">
            <Link to="/" className="text-muted-foreground hover:text-foreground text-sm">
              ← Back to Reservet
            </Link>
          </div>
        </div>
      </div>
    </div>
  );
}