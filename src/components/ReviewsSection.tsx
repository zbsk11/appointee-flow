import { useState } from "react";
import { Star, Send, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Card } from "@/components/ui/card";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";

interface Review {
  id: string;
  full_name: string | null;
  email: string | null;
  rating: number;
  review_text: string | null;
  created_at: string;
  approved: boolean;
}

interface ReviewsSectionProps {
  businessId: string;
  businessName: string;
  reviews: Review[];
  onReviewSubmitted: () => void;
}

export function ReviewsSection({ businessId, businessName, reviews, onReviewSubmitted }: ReviewsSectionProps) {
  const { toast } = useToast();
  const [showForm, setShowForm] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isVerifying, setIsVerifying] = useState(false);
  const [showVerification, setShowVerification] = useState(false);
  
  const [formData, setFormData] = useState({
    email: "",
    fullName: "",
    rating: 0,
    reviewText: "",
    verificationCode: "",
  });
  const [hoverRating, setHoverRating] = useState(0);

  const approvedReviews = reviews.filter(r => r.approved);

  const renderStars = (rating: number, interactive = false) => {
    return (
      <div className="flex items-center gap-1">
        {[1, 2, 3, 4, 5].map((star) => (
          <Star
            key={star}
            className={`h-5 w-5 ${
              star <= (interactive ? (hoverRating || formData.rating) : rating)
                ? "fill-yellow-400 text-yellow-400"
                : "text-gray-300"
            } ${interactive ? "cursor-pointer transition-all hover:scale-110" : ""}`}
            onClick={interactive ? () => setFormData({ ...formData, rating: star }) : undefined}
            onMouseEnter={interactive ? () => setHoverRating(star) : undefined}
            onMouseLeave={interactive ? () => setHoverRating(0) : undefined}
          />
        ))}
      </div>
    );
  };

  const sendVerificationCode = async () => {
    if (!formData.email || !formData.fullName) {
      toast({
        title: "Missing information",
        description: "Please enter your email and name first",
        variant: "destructive",
      });
      return;
    }

    if (formData.rating === 0) {
      toast({
        title: "Rating required",
        description: "Please select a star rating",
        variant: "destructive",
      });
      return;
    }

    setIsVerifying(true);

    try {
      // Generate a 6-digit code
      const code = Math.floor(100000 + Math.random() * 900000).toString();
      const expiresAt = new Date(Date.now() + 10 * 60 * 1000).toISOString(); // 10 minutes

      // Store verification in database
      const { error: dbError } = await supabase
        .from("booking_verifications")
        .insert({
          email: formData.email,
          code,
          expires_at: expiresAt,
          verified: false,
        });

      if (dbError) throw dbError;

      // Send verification email
      const { error: emailError } = await supabase.functions.invoke("send-review-verification", {
        body: {
          email: formData.email,
          businessName,
          code,
        },
      });

      if (emailError) throw emailError;

      setShowVerification(true);
      toast({
        title: "Verification code sent",
        description: "Check your email for the verification code",
      });
    } catch (error: any) {
      console.error("Error sending verification:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to send verification code",
        variant: "destructive",
      });
    } finally {
      setIsVerifying(false);
    }
  };

  const submitReview = async () => {
    if (!formData.verificationCode) {
      toast({
        title: "Verification required",
        description: "Please enter the verification code from your email",
        variant: "destructive",
      });
      return;
    }

    setIsSubmitting(true);

    try {
      const { data, error } = await supabase.functions.invoke("submit-review", {
        body: {
          businessId,
          email: formData.email,
          fullName: formData.fullName,
          rating: formData.rating,
          reviewText: formData.reviewText,
          verificationCode: formData.verificationCode,
        },
      });

      if (error) throw error;

      if (data.error) {
        toast({
          title: "Error",
          description: data.error,
          variant: "destructive",
        });
        return;
      }

      toast({
        title: "Review submitted",
        description: "Your review will be visible after approval. Thank you!",
      });

      // Reset form
      setFormData({
        email: "",
        fullName: "",
        rating: 0,
        reviewText: "",
        verificationCode: "",
      });
      setShowForm(false);
      setShowVerification(false);
      onReviewSubmitted();
    } catch (error: any) {
      console.error("Error submitting review:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to submit review",
        variant: "destructive",
      });
    } finally {
      setIsSubmitting(false);
    }
  };

  return (
    <div className="mx-6 lg:mx-0 bg-background lg:bg-white lg:border lg:rounded-lg">
      <div className="px-6 py-8 lg:p-8">
        <div className="flex items-center justify-between mb-6">
          <h2 className="text-2xl font-semibold text-brand-primary">Reviews</h2>
          {!showForm && (
            <Button onClick={() => setShowForm(true)} variant="outline" size="sm">
              Write a Review
            </Button>
          )}
        </div>

        {showForm && (
          <Card className="p-6 mb-6 border-2 border-brand-primary/20">
            <h3 className="font-semibold text-lg mb-4">Share Your Experience</h3>
            
            {!showVerification ? (
              <div className="space-y-4">
                <div>
                  <label className="text-sm font-medium mb-2 block">Your Rating *</label>
                  {renderStars(formData.rating, true)}
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Your Name *</label>
                  <Input
                    placeholder="Enter your name"
                    value={formData.fullName}
                    onChange={(e) => setFormData({ ...formData, fullName: e.target.value })}
                  />
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Your Email *</label>
                  <Input
                    type="email"
                    placeholder="Enter your email"
                    value={formData.email}
                    onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                  />
                  <p className="text-xs text-muted-foreground mt-1">
                    We'll send a verification code to confirm your review
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Your Review</label>
                  <Textarea
                    placeholder="Tell us about your experience..."
                    value={formData.reviewText}
                    onChange={(e) => setFormData({ ...formData, reviewText: e.target.value })}
                    rows={4}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={sendVerificationCode}
                    disabled={isVerifying}
                    className="flex-1"
                  >
                    {isVerifying ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Sending Code...
                      </>
                    ) : (
                      <>
                        <Send className="mr-2 h-4 w-4" />
                        Send Verification Code
                      </>
                    )}
                  </Button>
                  <Button variant="outline" onClick={() => setShowForm(false)}>
                    Cancel
                  </Button>
                </div>
              </div>
            ) : (
              <div className="space-y-4">
                <div className="p-4 bg-blue-50 border border-blue-200 rounded-lg">
                  <p className="text-sm text-blue-900">
                    We've sent a 6-digit verification code to <strong>{formData.email}</strong>. 
                    Please check your email and enter the code below.
                  </p>
                </div>

                <div>
                  <label className="text-sm font-medium mb-2 block">Verification Code *</label>
                  <Input
                    placeholder="Enter 6-digit code"
                    value={formData.verificationCode}
                    onChange={(e) => setFormData({ ...formData, verificationCode: e.target.value })}
                    maxLength={6}
                  />
                </div>

                <div className="flex gap-2">
                  <Button
                    onClick={submitReview}
                    disabled={isSubmitting}
                    className="flex-1"
                  >
                    {isSubmitting ? (
                      <>
                        <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                        Submitting...
                      </>
                    ) : (
                      "Submit Review"
                    )}
                  </Button>
                  <Button
                    variant="outline"
                    onClick={() => setShowVerification(false)}
                    disabled={isSubmitting}
                  >
                    Back
                  </Button>
                </div>
              </div>
            )}
          </Card>
        )}

        <div className="space-y-4">
          {approvedReviews.length > 0 ? (
            approvedReviews.map((review) => (
              <Card key={review.id} className="p-5">
                <div className="flex items-start justify-between mb-3">
                  <div>
                    <div className="flex items-center gap-2 mb-1">
                      <span className="font-semibold text-base">{review.full_name || "Anonymous"}</span>
                    </div>
                    {renderStars(review.rating)}
                  </div>
                  <span className="text-sm text-muted-foreground">
                    {new Date(review.created_at).toLocaleDateString("en-GB", {
                      day: "2-digit",
                      month: "2-digit",
                      year: "numeric",
                    })}
                  </span>
                </div>
                {review.review_text && (
                  <p className="text-muted-foreground leading-relaxed">{review.review_text}</p>
                )}
              </Card>
            ))
          ) : (
            <div className="text-center py-12">
              <div className="inline-flex items-center justify-center w-16 h-16 rounded-full bg-muted mb-4">
                <Star className="h-8 w-8 text-muted-foreground" />
              </div>
              <h3 className="text-lg font-semibold mb-2">No reviews yet</h3>
              <p className="text-muted-foreground">Be the first to share your experience!</p>
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
