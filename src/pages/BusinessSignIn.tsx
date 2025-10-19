import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { useToast } from "@/hooks/use-toast";
import { ArrowLeft, Eye, EyeOff } from "lucide-react";
import beautyProfessionalsImage from "@/assets/beauty-professionals.jpg";

type ViewMode = "signin" | "forgot-email" | "forgot-verify" | "forgot-reset";

export default function BusinessSignIn() {
  const navigate = useNavigate();
  const { toast } = useToast();
  const [viewMode, setViewMode] = useState<ViewMode>("signin");
  const [formData, setFormData] = useState({
    email: "",
    password: "",
    newPassword: "",
    confirmPassword: "",
    verificationCode: "",
  });
  const [isLoading, setIsLoading] = useState(false);
  const [showPassword, setShowPassword] = useState(false);
  const [rememberMe, setRememberMe] = useState(false);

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

  const handleSendResetCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);

    try {
      // Use Supabase's built-in OTP for email
      const { error } = await supabase.auth.signInWithOtp({
        email: formData.email,
        options: {
          shouldCreateUser: false,
        },
      });

      if (error) throw error;

      toast({
        title: "Code Sent",
        description: "Check your email for the verification code.",
      });

      setViewMode("forgot-verify");
    } catch (error: any) {
      console.error("Reset code error:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send verification code. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleVerifyCode = async (e: React.FormEvent) => {
    e.preventDefault();
    setIsLoading(true);
    
    try {
      // Verify the OTP code from email
      const { error } = await supabase.auth.verifyOtp({
        email: formData.email,
        token: formData.verificationCode,
        type: 'email',
      });

      if (error) throw error;

      toast({
        title: "Code Verified",
        description: "Please enter your new password.",
      });

      setViewMode("forgot-reset");
    } catch (error: any) {
      console.error("Verification error:", error);
      toast({
        title: "Invalid Code",
        description: error.message || "The verification code you entered is incorrect.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast({
        title: "Passwords Don't Match",
        description: "Please make sure your passwords match.",
        variant: "destructive",
      });
      return;
    }

    if (formData.newPassword.length < 6) {
      toast({
        title: "Password Too Short",
        description: "Password must be at least 6 characters.",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);

    try {
      // First sign in with the email to get session, then update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: formData.newPassword,
      });

      if (updateError) throw updateError;

      toast({
        title: "Password Reset Successful",
        description: "Your password has been updated. Please sign in.",
      });

      // Reset form and go back to sign in
      setFormData({
        email: formData.email,
        password: "",
        newPassword: "",
        confirmPassword: "",
        verificationCode: "",
      });
      setViewMode("signin");
    } catch (error: any) {
      console.error("Password reset error:", error);
      toast({
        title: "Error",
        description: "Failed to reset password. Please try again.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  const resetToSignIn = () => {
    setFormData({
      email: "",
      password: "",
      newPassword: "",
      confirmPassword: "",
      verificationCode: "",
    });
    setViewMode("signin");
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
        <div className="w-full max-w-[440px] space-y-8">
          {/* Logo/Brand - Centered */}
          <div className="flex items-center justify-center space-x-2">
            <div className="w-6 h-6 bg-primary rounded-md flex items-center justify-center">
              <span className="text-primary-foreground font-bold text-xs">R</span>
            </div>
            <span className="text-sm font-semibold text-foreground">Reservet</span>
          </div>

          {/* Form Header */}
          {viewMode === "signin" ? (
            <div className="space-y-3 text-center">
              <h1 className="text-4xl font-playfair font-bold text-foreground">Welcome Back</h1>
              <p className="text-sm text-muted-foreground">
                Enter your email and password to access your account
              </p>
            </div>
          ) : (
            <div className="space-y-2">
              <Button
                type="button"
                variant="ghost"
                size="sm"
                onClick={resetToSignIn}
                className="mb-2 -ml-2"
              >
                <ArrowLeft className="w-4 h-4 mr-2" />
                Back to sign in
              </Button>
              <h1 className="text-2xl lg:text-3xl font-bold text-foreground">
                {viewMode === "forgot-email" && "Reset your password"}
                {viewMode === "forgot-verify" && "Enter verification code"}
                {viewMode === "forgot-reset" && "Set new password"}
              </h1>
              <p className="text-muted-foreground">
                {viewMode === "forgot-email" && "Enter your email to receive a verification code."}
                {viewMode === "forgot-verify" && "Check your email for the 6-digit code."}
                {viewMode === "forgot-reset" && "Enter your new password below."}
              </p>
            </div>
          )}

          {/* Sign In Form */}
          {viewMode === "signin" && (
            <form onSubmit={handleSubmit} className="space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-medium">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full h-11"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-medium">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    className="w-full h-11 pr-10"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword(!showPassword)}
                    className="absolute right-3 top-1/2 -translate-y-1/2 text-muted-foreground hover:text-foreground"
                  >
                    {showPassword ? (
                      <EyeOff className="w-4 h-4" />
                    ) : (
                      <Eye className="w-4 h-4" />
                    )}
                  </button>
                </div>
              </div>

              <div className="flex items-center justify-between">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <label
                    htmlFor="remember"
                    className="text-sm font-medium leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Remember me
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode("forgot-email")}
                  className="text-sm text-primary hover:underline font-medium"
                >
                  Forgot Password
                </button>
              </div>

              <Button type="submit" className="w-full h-11" disabled={isLoading}>
                {isLoading ? "Signing in..." : "Sign In"}
              </Button>

              <div className="text-center pt-4">
                <span className="text-sm text-muted-foreground">
                  Don't have an account?{" "}
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/enroll/basics")}
                  className="text-sm text-foreground hover:text-primary font-semibold"
                >
                  Enroll
                </button>
              </div>
            </form>
          )}

          {/* Forgot Password - Email Form */}
          {viewMode === "forgot-email" && (
            <form onSubmit={handleSendResetCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="reset-email">Email</Label>
                <Input
                  id="reset-email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full"
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Sending code..." : "Send verification code"}
              </Button>
            </form>
          )}

          {/* Forgot Password - Verify Code Form */}
          {viewMode === "forgot-verify" && (
            <form onSubmit={handleVerifyCode} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="verification-code">Verification Code</Label>
                <Input
                  id="verification-code"
                  name="verificationCode"
                  type="text"
                  placeholder="Enter 6-digit code"
                  value={formData.verificationCode}
                  onChange={handleInputChange}
                  required
                  maxLength={6}
                  className="w-full text-center text-2xl font-mono tracking-widest"
                />
                <p className="text-xs text-muted-foreground text-center">
                  Sent to {formData.email}
                </p>
              </div>

              <Button type="submit" className="w-full">
                Verify code
              </Button>

              <Button
                type="button"
                variant="ghost"
                className="w-full"
                onClick={handleSendResetCode}
                disabled={isLoading}
              >
                {isLoading ? "Sending..." : "Resend code"}
              </Button>
            </form>
          )}

          {/* Forgot Password - Reset Form */}
          {viewMode === "forgot-reset" && (
            <form onSubmit={handleResetPassword} className="space-y-4">
              <div className="space-y-2">
                <Label htmlFor="new-password">New Password</Label>
                <Input
                  id="new-password"
                  name="newPassword"
                  type="password"
                  placeholder="Enter new password"
                  value={formData.newPassword}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className="w-full"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="confirm-password">Confirm Password</Label>
                <Input
                  id="confirm-password"
                  name="confirmPassword"
                  type="password"
                  placeholder="Confirm new password"
                  value={formData.confirmPassword}
                  onChange={handleInputChange}
                  required
                  minLength={6}
                  className="w-full"
                />
              </div>

              <Button type="submit" className="w-full" disabled={isLoading}>
                {isLoading ? "Resetting..." : "Reset password"}
              </Button>
            </form>
          )}

          {/* Back to main site */}
          {viewMode === "signin" && (
            <div className="text-center pt-4">
              <Link to="/" className="text-muted-foreground hover:text-foreground text-sm">
                ← Back to Reservet
              </Link>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}