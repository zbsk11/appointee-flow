import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Card, CardContent } from "@/components/ui/card";
import { Link } from "react-router-dom";
import beautyProfessionalsImage from "@/assets/beauty-professionals.jpg";

export default function BusinessSignIn() {
  const [isSignUp, setIsSignUp] = useState(false);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
  });

  const handleInputChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setFormData({
      ...formData,
      [e.target.name]: e.target.value,
    });
  };

  const handleSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    // Handle form submission here
    console.log("Form submitted:", formData);
  };

  return (
    <div className="min-h-screen flex">
      {/* Left side - Form */}
      <div className="flex-1 flex items-center justify-center p-8 bg-background">
        <div className="w-full max-w-md space-y-8">
          {/* Logo/Brand */}
          <div className="flex items-center space-x-2">
            <div className="w-8 h-8 bg-primary rounded-md flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-sm">R</span>
            </div>
            <span className="text-xl font-bold text-foreground">Reservet Business</span>
          </div>

          {/* Form Header */}
          <div className="space-y-2">
            <h1 className="text-2xl font-bold text-foreground">
              {isSignUp ? "Create an account" : "Sign in to your account"}
            </h1>
            <p className="text-muted-foreground">
              {isSignUp 
                ? "Let's get started with your business management system." 
                : "Welcome back! Please sign in to continue."}
            </p>
          </div>

          {/* Form */}
          <form onSubmit={handleSubmit} className="space-y-4">
            {isSignUp && (
              <div className="space-y-2">
                <Label htmlFor="name">Business Name</Label>
                <Input
                  id="name"
                  name="name"
                  type="text"
                  placeholder="Enter your business name"
                  value={formData.name}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>
            )}
            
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

            <Button type="submit" className="w-full">
              {isSignUp ? "Create account" : "Sign in"}
            </Button>
          </form>

          {/* Toggle Sign In/Sign Up */}
          <div className="text-center">
            <span className="text-muted-foreground">
              {isSignUp ? "Already have an account? " : "Don't have an account? "}
            </span>
            <button
              type="button"
              onClick={() => setIsSignUp(!isSignUp)}
              className="text-primary hover:underline font-medium"
            >
              {isSignUp ? "Sign in" : "Sign up"}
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

      {/* Right side - Image */}
      <div className="flex-1 relative bg-muted">
        <img
          src={beautyProfessionalsImage}
          alt="Beauty professionals working"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
        
        {/* Testimonial overlay */}
        <div className="absolute inset-0 flex items-center justify-center p-12">
          <Card className="bg-white/10 backdrop-blur-md border-white/20 max-w-md">
            <CardContent className="p-8 text-center">
              <div className="w-16 h-16 bg-white/20 rounded-lg mx-auto mb-4 flex items-center justify-center">
                <span className="text-white text-2xl">💄</span>
              </div>
              <blockquote className="text-white text-lg mb-4">
                "Reservet has streamlined our salon operations and helped our business grow with better appointment management and customer satisfaction."
              </blockquote>
              <div className="text-white/80">
                <p className="font-semibold">Sarah Johnson</p>
                <p className="text-sm">Owner, Elegance Beauty Salon</p>
              </div>
            </CardContent>
          </Card>
        </div>
      </div>
    </div>
  );
}