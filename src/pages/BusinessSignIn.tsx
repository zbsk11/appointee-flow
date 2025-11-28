import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Checkbox } from "@/components/ui/checkbox";
import { Link, useNavigate } from "react-router-dom";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { ArrowLeft, Eye, EyeOff, Globe, Apple, Smartphone } from "lucide-react";
import beautyProfessionalsImage from "@/assets/beauty-professionals.jpg";
import { isUserAdmin } from "@/lib/admin-queries";
import { Separator } from "@/components/ui/separator";

type ViewMode = "signin" | "forgot-email" | "forgot-verify" | "forgot-reset";

export default function BusinessSignIn() {
  const navigate = useNavigate();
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
        toast.error(error.message || "Sign in failed");
        return;
      }

      toast.success("Welcome back! You have successfully signed in.");

      // Check if user is admin and redirect accordingly
      const isAdmin = await isUserAdmin();
      if (isAdmin) {
        navigate("/admin/dashboard");
      } else {
        navigate("/portal/dashboard");
      }
    } catch (error: any) {
      console.error("Sign in error:", error);
      toast.error("An unexpected error occurred. Please try again.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleGoogleSignIn = async () => {
    try {
      const { error } = await supabase.auth.signInWithOAuth({
        provider: 'google',
        options: {
          redirectTo: `${window.location.origin}/portal/dashboard`
        }
      });

      if (error) {
        toast.error(error.message || "Google sign in failed");
      }
    } catch (error: any) {
      console.error("Google sign in error:", error);
      toast.error("An unexpected error occurred. Please try again.");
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

      toast.success("Check your email for the verification code.");

      setViewMode("forgot-verify");
    } catch (error: any) {
      console.error("Reset code error:", error);
      toast.error(error.message || "Failed to send verification code. Please try again.");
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

      toast.success("Code verified! Please enter your new password.");

      setViewMode("forgot-reset");
    } catch (error: any) {
      console.error("Verification error:", error);
      toast.error(error.message || "The verification code you entered is incorrect.");
    } finally {
      setIsLoading(false);
    }
  };

  const handleResetPassword = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (formData.newPassword !== formData.confirmPassword) {
      toast.error("Please make sure your passwords match.");
      return;
    }

    if (formData.newPassword.length < 6) {
      toast.error("Password must be at least 6 characters.");
      return;
    }

    setIsLoading(true);

    try {
      // First sign in with the email to get session, then update password
      const { error: updateError } = await supabase.auth.updateUser({
        password: formData.newPassword,
      });

      if (updateError) throw updateError;

      toast.success("Your password has been updated. Please sign in.");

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
      toast.error("Failed to reset password. Please try again.");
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
      {/* Image Section - Hidden on mobile, Right on desktop */}
      <div className="hidden lg:block relative lg:h-auto lg:flex-1 order-1 lg:order-2">
        <img
          src={beautyProfessionalsImage}
          alt="Beauty professionals working"
          className="absolute inset-0 w-full h-full object-cover"
        />
        <div className="absolute inset-0 bg-black/40" />
      </div>

      {/* Form Section - Full height on mobile, Left on desktop */}
      <div className="min-h-screen flex-1 flex flex-col justify-between lg:justify-center lg:items-center p-6 lg:p-8 bg-background order-2 lg:order-1 font-dm-sans">
        <div className="w-full max-w-[440px] space-y-6 lg:space-y-8 flex-shrink-0">
          {/* Back Button - Top Left */}
          {viewMode === "signin" && (
            <Button
              type="button"
              variant="ghost"
              size="sm"
              onClick={() => navigate(-1)}
              className="-ml-2"
            >
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back
            </Button>
          )}

          {/* Form Header */}
          {viewMode === "signin" ? (
            <div className="space-y-2 text-center">
              <h1 className="text-2xl lg:text-4xl font-bold text-foreground">Reservet for businesses</h1>
              <p className="text-xs lg:text-sm text-muted-foreground">Create an account or log in to manage your business</p>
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
              <p className="text-muted-foreground font-light">
                {viewMode === "forgot-email" && "Enter your email to receive a verification code."}
                {viewMode === "forgot-verify" && "Check your email for the 6-digit code."}
                {viewMode === "forgot-reset" && "Enter your new password below."}
              </p>
            </div>
          )}

          {/* Sign In Form */}
          {viewMode === "signin" && (
            <form onSubmit={handleSubmit} className="space-y-4 lg:space-y-5">
              <div className="space-y-2">
                <Label htmlFor="email" className="text-sm font-normal">Email</Label>
                <Input
                  id="email"
                  name="email"
                  type="email"
                  placeholder="Enter your email"
                  value={formData.email}
                  onChange={handleInputChange}
                  required
                  className="w-full h-11 font-light placeholder:text-xs lg:placeholder:text-sm"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="password" className="text-sm font-normal">Password</Label>
                <div className="relative">
                  <Input
                    id="password"
                    name="password"
                    type={showPassword ? "text" : "password"}
                    placeholder="Enter your password"
                    value={formData.password}
                    onChange={handleInputChange}
                    required
                    className="w-full h-11 pr-10 font-light placeholder:text-xs lg:placeholder:text-sm"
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

              <div className="flex items-center justify-between text-xs lg:text-sm">
                <div className="flex items-center space-x-2">
                  <Checkbox
                    id="remember"
                    checked={rememberMe}
                    onCheckedChange={(checked) => setRememberMe(checked as boolean)}
                  />
                  <label
                    htmlFor="remember"
                    className="font-normal leading-none peer-disabled:cursor-not-allowed peer-disabled:opacity-70"
                  >
                    Remember me
                  </label>
                </div>
                <button
                  type="button"
                  onClick={() => setViewMode("forgot-email")}
                  className="text-primary hover:underline font-normal"
                >
                  Forgot Password
                </button>
              </div>

              <div className="space-y-3">
                <Button type="submit" className="w-full h-11 font-normal" disabled={isLoading}>
                  {isLoading ? "Signing in..." : "Sign In"}
                </Button>

                <div className="relative">
                  <div className="absolute inset-0 flex items-center">
                    <span className="w-full border-t" />
                  </div>
                  <div className="relative flex justify-center text-xs uppercase">
                    <span className="bg-background px-2 text-muted-foreground font-light">Or</span>
                  </div>
                </div>

                <Button
                  type="button"
                  variant="outline"
                  className="w-full h-11 font-normal"
                  onClick={handleGoogleSignIn}
                >
                  <svg className="w-5 h-5 mr-2" viewBox="0 0 24 24">
                    <path
                      fill="#4285F4"
                      d="M22.56 12.25c0-.78-.07-1.53-.2-2.25H12v4.26h5.92c-.26 1.37-1.04 2.53-2.21 3.31v2.77h3.57c2.08-1.92 3.28-4.74 3.28-8.09z"
                    />
                    <path
                      fill="#34A853"
                      d="M12 23c2.97 0 5.46-.98 7.28-2.66l-3.57-2.77c-.98.66-2.23 1.06-3.71 1.06-2.86 0-5.29-1.93-6.16-4.53H2.18v2.84C3.99 20.53 7.7 23 12 23z"
                    />
                    <path
                      fill="#FBBC05"
                      d="M5.84 14.09c-.22-.66-.35-1.36-.35-2.09s.13-1.43.35-2.09V7.07H2.18C1.43 8.55 1 10.22 1 12s.43 3.45 1.18 4.93l2.85-2.22.81-.62z"
                    />
                    <path
                      fill="#EA4335"
                      d="M12 5.38c1.62 0 3.06.56 4.21 1.64l3.15-3.15C17.45 2.09 14.97 1 12 1 7.7 1 3.99 3.47 2.18 7.07l3.66 2.84c.87-2.6 3.3-4.53 6.16-4.53z"
                    />
                  </svg>
                  Sign in with Google
                </Button>
              </div>

              <div className="text-center pt-2 lg:pt-4">
                <span className="text-xs lg:text-sm text-muted-foreground font-light">
                  Don't have an account?{" "}
                </span>
                <button
                  type="button"
                  onClick={() => navigate("/enroll/basics")}
                  className="text-xs lg:text-sm font-semibold hover:opacity-80"
                  style={{ color: '#A5C8FF' }}
                >
                  Signup
                </button>
              </div>

              {/* App Store Badge - Mobile Only */}
              <div className="mt-6 lg:hidden">
                <div className="relative overflow-hidden rounded-2xl bg-white p-4 border border-border/50">
                  {/* Background Splashes */}
                  <div className="absolute inset-0 overflow-hidden pointer-events-none">
                    <div className="absolute top-0 right-0 w-40 h-40 rounded-full bg-[hsl(210_95%_70%_/_0.12)] blur-3xl" />
                    <div className="absolute bottom-0 left-0 w-32 h-32 rounded-full bg-[hsl(142_60%_35%_/_0.12)] blur-3xl" />
                    <div className="absolute top-1/2 left-1/2 -translate-x-1/2 -translate-y-1/2 w-36 h-36 rounded-full bg-[hsl(200_90%_65%_/_0.08)] blur-3xl" />
                  </div>
                  
                  {/* Content */}
                  <div className="relative z-10 flex items-center justify-between">
                    <p className="text-left text-base font-semibold text-foreground leading-tight">
                      Coming to<br />App Store<br />soon
                    </p>
                    <div className="flex items-center gap-3">
                      <div className="w-14 h-14 rounded-2xl bg-[#007AFF] flex items-center justify-center">
                        <Apple className="w-8 h-8 text-white" />
                      </div>
                      <div className="w-14 h-14 rounded-2xl bg-gradient-to-br from-[#34A853] via-[#FBBC04] to-[#EA4335] flex items-center justify-center">
                        <svg className="w-8 h-8" viewBox="0 0 24 24" fill="none">
                          <path d="M3.609 4.545L13.5 9.909l-9.891-5.364z" fill="#00F076"/>
                          <path d="M13.5 9.909L3.609 4.545 3 14.455l10.5-4.546z" fill="#00D3F0"/>
                          <path d="M13.5 14.091L3 18.637V14.455l10.5-.364z" fill="#FFCA28"/>
                          <path d="M21 12l-7.5 2.091L13.5 9.91 21 12z" fill="#FF3D00"/>
                          <path d="M13.5 14.091L21 12v6.818L13.5 14.09z" fill="#C33"/>
                          <path d="M3 18.637l10.5-4.546v4.454L3 18.637z" fill="#FFC107"/>
                        </svg>
                      </div>
                    </div>
                  </div>
                </div>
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

        </div>

        {/* Footer - Only show on signin view */}
        {viewMode === "signin" && (
          <div className="w-full max-w-[440px] mt-auto pt-8 lg:hidden">
            <Separator className="mb-4" />
            <div className="flex items-center justify-center gap-4 text-sm text-foreground">
              <button className="flex items-center gap-1 hover:opacity-80">
                <Globe className="w-4 h-4" />
                English
              </button>
              <span className="text-muted-foreground">•</span>
              <Link to="/contact-support" className="hover:opacity-80">
                Support
              </Link>
              <span className="text-muted-foreground">•</span>
              <button className="hover:opacity-80">
                Privacy Policy
              </button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}