import { useState, useEffect } from "react";
import { Star, MessageSquare, TrendingUp, CheckCircle2, Clock, X } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getUserBusiness, getBusinessReviews } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";

export default function Reviews() {
  const [business, setBusiness] = useState<any>(null);
  const [reviews, setReviews] = useState<any[]>([]);
  const [filteredReviews, setFilteredReviews] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [ratingFilter, setRatingFilter] = useState("all");
  const [statusFilter, setStatusFilter] = useState("all");

  useEffect(() => {
    loadData();
  }, []);

  useEffect(() => {
    filterReviews();
  }, [reviews, ratingFilter, statusFilter]);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);

      if (businessData) {
        const reviewsData = await getBusinessReviews(businessData.id);
        setReviews(reviewsData);
      }
    } catch (error) {
      console.error('Error loading reviews:', error);
      toast.error("Failed to load reviews");
    } finally {
      setLoading(false);
    }
  };

  const filterReviews = () => {
    let filtered = reviews;

    if (ratingFilter !== "all") {
      const rating = parseInt(ratingFilter);
      filtered = filtered.filter(review => review.rating === rating);
    }

    if (statusFilter !== "all") {
      const approved = statusFilter === "approved";
      filtered = filtered.filter(review => review.approved === approved);
    }

    setFilteredReviews(filtered);
  };

  const updateReviewStatus = async (reviewId: string, approved: boolean) => {
    try {
      const { error } = await supabase
        .from('reviews')
        .update({ approved })
        .eq('id', reviewId);

      if (error) throw error;

      toast.success(`Review ${approved ? 'approved' : 'rejected'}`);
      loadData();
    } catch (error) {
      console.error('Error updating review:', error);
      toast.error("Failed to update review");
    }
  };

  const getAverageRating = () => {
    if (reviews.length === 0) return 0;
    return reviews.reduce((sum, review) => sum + review.rating, 0) / reviews.length;
  };

  const getRatingDistribution = () => {
    const distribution = { 5: 0, 4: 0, 3: 0, 2: 0, 1: 0 };
    reviews.forEach(review => {
      distribution[review.rating as keyof typeof distribution]++;
    });
    return distribution;
  };

  const renderStars = (rating: number) => {
    return Array.from({ length: 5 }, (_, i) => (
      <Star
        key={i}
        className={`w-4 h-4 ${
          i < rating ? "fill-yellow-400 text-yellow-400" : "text-gray-300"
        }`}
      />
    ));
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="grid grid-cols-1 lg:grid-cols-4 gap-6">
            <div className="h-32 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
            <div className="h-32 bg-muted rounded"></div>
          </div>
        </div>
      </div>
    );
  }

  const avgRating = getAverageRating();
  const distribution = getRatingDistribution();

  return (
    <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-w-7xl mx-auto">
      {/* Header */}
      <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-3">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-brand-primary flex items-center gap-2">
            Customer Reviews
            <Badge variant="secondary" className="text-xs">Beta</Badge>
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1">Manage and approve customer reviews for your business profile</p>
        </div>
      </div>

      {/* Stats Cards */}
      <div className="grid grid-cols-2 lg:grid-cols-4 gap-3 md:gap-4">
        <Card className="bg-gradient-to-br from-amber-50/50 to-yellow-50/50 dark:from-amber-950/10 dark:to-yellow-950/10 border-amber-100 dark:border-amber-900/30">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm text-muted-foreground">Average Rating</p>
                <div className="flex items-center gap-1.5 md:gap-2 mt-1.5 md:mt-2">
                  <p className="text-xl md:text-2xl font-bold text-brand-primary">{avgRating.toFixed(1)}</p>
                  <div className="hidden sm:flex items-center">
                    {renderStars(Math.round(avgRating))}
                  </div>
                </div>
              </div>
              <Star className="h-6 w-6 md:h-8 md:w-8 text-yellow-500 fill-yellow-500 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm text-muted-foreground">Total Reviews</p>
                <p className="text-xl md:text-2xl font-bold text-brand-primary mt-1.5 md:mt-2">{reviews.length}</p>
              </div>
              <MessageSquare className="h-6 w-6 md:h-8 md:w-8 text-muted-foreground flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="bg-gradient-to-br from-emerald-50/50 to-teal-50/50 dark:from-emerald-950/10 dark:to-teal-950/10 border-emerald-100 dark:border-emerald-900/30">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm text-muted-foreground">Approved</p>
                <p className="text-xl md:text-2xl font-bold text-brand-primary mt-1.5 md:mt-2">{reviews.filter(r => r.approved).length}</p>
              </div>
              <CheckCircle2 className="h-6 w-6 md:h-8 md:w-8 text-emerald-600 dark:text-emerald-400 flex-shrink-0" />
            </div>
          </CardContent>
        </Card>

        <Card className="border-border">
          <CardContent className="p-4 md:p-6">
            <div className="flex items-center justify-between">
              <div className="min-w-0 flex-1">
                <p className="text-xs md:text-sm text-muted-foreground">Pending</p>
                <p className="text-xl md:text-2xl font-bold text-brand-primary mt-1.5 md:mt-2">{reviews.filter(r => !r.approved).length}</p>
              </div>
              <Clock className="h-6 w-6 md:h-8 md:w-8 text-muted-foreground flex-shrink-0" />
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Rating Distribution */}
      <Card className="border border-border rounded-xl shadow-sm">
        <CardHeader className="pb-3 px-4 md:px-6">
          <CardTitle className="text-base md:text-lg flex items-center gap-2">
            <TrendingUp className="w-4 h-4 md:w-5 md:h-5" />
            Rating Distribution
          </CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <div className="space-y-3">
            {[5, 4, 3, 2, 1].map(rating => (
              <div key={rating} className="flex items-center space-x-3">
                <div className="flex items-center space-x-1 w-12 md:w-16">
                  <span className="text-xs md:text-sm font-medium">{rating}</span>
                  <Star className="w-3 h-3 md:w-4 md:h-4 fill-yellow-400 text-yellow-400" />
                </div>
                <div className="flex-1 bg-muted rounded-full h-2 md:h-3">
                  <div
                    className="bg-yellow-400 h-2 md:h-3 rounded-full transition-all"
                    style={{
                      width: reviews.length > 0 
                        ? `${(distribution[rating as keyof typeof distribution] / reviews.length) * 100}%`
                        : "0%"
                    }}
                  />
                </div>
                <div className="text-xs md:text-sm text-muted-foreground w-8 md:w-12 text-right">
                  {distribution[rating as keyof typeof distribution]}
                </div>
              </div>
            ))}
          </div>
        </CardContent>
      </Card>

      {/* Filters */}
      <Card className="border border-border rounded-xl shadow-sm">
        <CardHeader className="pb-3 px-4 md:px-6">
          <CardTitle className="text-base md:text-lg">Filter Reviews</CardTitle>
        </CardHeader>
        <CardContent className="px-4 md:px-6">
          <div className="flex flex-col md:flex-row gap-4">
            <div className="flex-1">
              <label className="text-xs md:text-sm font-medium mb-2 block">Filter by Rating</label>
              <Select value={ratingFilter} onValueChange={setRatingFilter}>
                <SelectTrigger className="h-9 md:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Ratings</SelectItem>
                  <SelectItem value="5">5 Stars</SelectItem>
                  <SelectItem value="4">4 Stars</SelectItem>
                  <SelectItem value="3">3 Stars</SelectItem>
                  <SelectItem value="2">2 Stars</SelectItem>
                  <SelectItem value="1">1 Star</SelectItem>
                </SelectContent>
              </Select>
            </div>
            
            <div className="flex-1">
              <label className="text-xs md:text-sm font-medium mb-2 block">Filter by Status</label>
              <Select value={statusFilter} onValueChange={setStatusFilter}>
                <SelectTrigger className="h-9 md:h-10">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  <SelectItem value="all">All Reviews</SelectItem>
                  <SelectItem value="approved">Approved (Visible on Profile)</SelectItem>
                  <SelectItem value="pending">Pending Approval</SelectItem>
                </SelectContent>
              </Select>
            </div>
          </div>
          <div className="mt-3 p-3 bg-blue-50 dark:bg-blue-950/20 border border-blue-200 dark:border-blue-900/30 rounded-lg">
            <p className="text-[10px] md:text-xs text-blue-800 dark:text-blue-300">
              <strong>Note:</strong> All reviews affect your average rating, but only approved reviews are displayed on your public profile.
            </p>
          </div>
        </CardContent>
      </Card>

      {/* Reviews List */}
      <div className="space-y-3 md:space-y-4">
        {filteredReviews.length === 0 ? (
          <Card className="border border-border rounded-xl shadow-sm">
            <CardContent className="p-8 md:p-12 text-center">
              <div className="w-12 h-12 md:w-16 md:h-16 rounded-full bg-muted mx-auto mb-4 flex items-center justify-center">
                <Star className="h-6 w-6 md:h-8 md:w-8 text-muted-foreground" />
              </div>
              <h3 className="text-base md:text-lg font-semibold mb-2">No reviews yet</h3>
              <p className="text-xs md:text-sm text-muted-foreground max-w-md mx-auto">
                When customers leave reviews for your business, they will appear here. You can approve or reject reviews to control what appears on your public profile.
              </p>
            </CardContent>
          </Card>
        ) : (
          filteredReviews.map((review) => (
            <Card key={review.id} className={`border rounded-xl shadow-sm transition-all ${review.approved ? 'border-emerald-200 dark:border-emerald-900/30 bg-emerald-50/20 dark:bg-emerald-950/10' : 'border-border'}`}>
              <CardContent className="p-4 md:p-6">
                <div className="flex flex-col sm:flex-row items-start justify-between gap-4">
                  <div className="flex-1 w-full min-w-0">
                    <div className="flex items-start gap-3 mb-3">
                      <div className="w-10 h-10 md:w-12 md:h-12 rounded-full bg-gradient-to-br from-blue-100 to-purple-100 dark:from-blue-900/30 dark:to-purple-900/30 flex items-center justify-center flex-shrink-0">
                        <span className="text-base md:text-lg font-semibold text-primary">
                          {review.full_name?.charAt(0)?.toUpperCase() || 'U'}
                        </span>
                      </div>
                      <div className="flex-1 min-w-0">
                        <p className="font-semibold text-sm md:text-base truncate">{review.full_name || 'Anonymous'}</p>
                        <div className="flex items-center gap-2 mt-1 flex-wrap">
                          <div className="flex">
                            {renderStars(review.rating)}
                          </div>
                          <span className="text-[10px] md:text-xs text-muted-foreground">
                            {new Date(review.created_at).toLocaleDateString('en-GB', { 
                              day: 'numeric', 
                              month: 'short', 
                              year: 'numeric' 
                            })}
                          </span>
                        </div>
                      </div>
                    </div>
                    
                    {review.review_text && (
                      <p className="text-xs md:text-sm text-muted-foreground leading-relaxed mt-2 pl-0 sm:pl-13">
                        "{review.review_text}"
                      </p>
                    )}
                    
                    <div className="flex items-center gap-2 mt-3 md:mt-4 pl-0 sm:pl-13">
                      <Badge 
                        variant={review.approved ? "default" : "secondary"}
                        className={`text-[10px] md:text-xs ${review.approved 
                          ? "bg-emerald-100 text-emerald-800 border-emerald-200 dark:bg-emerald-900/30 dark:text-emerald-300 dark:border-emerald-900" 
                          : "bg-amber-100 text-amber-800 border-amber-200 dark:bg-amber-900/30 dark:text-amber-300 dark:border-amber-900"
                        }`}
                      >
                        {review.approved ? 'Visible on Profile' : 'Pending Approval'}
                      </Badge>
                    </div>
                  </div>
                  
                  {!review.approved && (
                    <div className="flex sm:flex-col gap-2 w-full sm:w-auto">
                      <Button
                        size="sm"
                        variant="default"
                        onClick={() => updateReviewStatus(review.id, true)}
                        className="bg-emerald-600 hover:bg-emerald-700 text-xs h-8 flex-1 sm:flex-none sm:w-24"
                      >
                        <CheckCircle2 className="w-3 h-3 mr-1" />
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="outline"
                        onClick={() => updateReviewStatus(review.id, false)}
                        className="border-red-300 dark:border-red-800 text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 text-xs h-8 flex-1 sm:flex-none sm:w-24"
                      >
                        <X className="w-3 h-3 mr-1" />
                        Reject
                      </Button>
                    </div>
                  )}
                </div>
              </CardContent>
            </Card>
          ))
        )}
      </div>
    </div>
  );
}