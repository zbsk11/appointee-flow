import { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { ArrowLeft, Calendar, Star, Image, UserPlus, Store, Settings, CheckCircle2, Building2 } from "lucide-react";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Badge } from "@/components/ui/badge";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { getRecentActivities, UnifiedActivity } from "@/lib/activity-utils";
import { formatDistanceToNow, format } from "date-fns";

const getActivityIcon = (type: string) => {
  switch (type) {
    case 'booking': return Calendar;
    case 'review': return Star;
    case 'image': return Image;
    case 'enrollment': return UserPlus;
    case 'onboarding': return CheckCircle2;
    case 'shop': return Store;
    case 'service': return Settings;
    default: return Building2;
  }
};

const getActivityColor = (type: string) => {
  switch (type) {
    case 'booking': return 'bg-blue-500/10 text-blue-600';
    case 'review': return 'bg-yellow-500/10 text-yellow-600';
    case 'image': return 'bg-purple-500/10 text-purple-600';
    case 'enrollment': return 'bg-green-500/10 text-green-600';
    case 'onboarding': return 'bg-emerald-500/10 text-emerald-600';
    case 'shop': return 'bg-orange-500/10 text-orange-600';
    case 'service': return 'bg-pink-500/10 text-pink-600';
    default: return 'bg-gray-500/10 text-gray-600';
  }
};

export default function AdminActivity() {
  const navigate = useNavigate();
  const [activities, setActivities] = useState<UnifiedActivity[]>([]);
  const [filteredActivities, setFilteredActivities] = useState<UnifiedActivity[]>([]);
  const [loading, setLoading] = useState(true);
  const [searchQuery, setSearchQuery] = useState("");
  const [typeFilter, setTypeFilter] = useState<string>("all");

  useEffect(() => {
    const loadActivities = async () => {
      try {
        const data = await getRecentActivities(200); // Get many activities
        setActivities(data);
        setFilteredActivities(data);
      } catch (error) {
        console.error('Failed to load activities:', error);
      } finally {
        setLoading(false);
      }
    };

    loadActivities();
  }, []);

  useEffect(() => {
    let filtered = activities;

    // Filter by type
    if (typeFilter !== "all") {
      filtered = filtered.filter(a => a.type === typeFilter);
    }

    // Filter by search
    if (searchQuery) {
      const query = searchQuery.toLowerCase();
      filtered = filtered.filter(a => 
        a.description.toLowerCase().includes(query) ||
        a.businessName?.toLowerCase().includes(query) ||
        a.shopName?.toLowerCase().includes(query)
      );
    }

    setFilteredActivities(filtered);
  }, [searchQuery, typeFilter, activities]);

  if (loading) {
    return (
      <div className="p-4 md:p-8 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3" />
          <div className="space-y-3">
            {[1, 2, 3, 4, 5, 6, 7, 8].map((i) => (
              <div key={i} className="h-20 bg-muted rounded" />
            ))}
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="p-4 md:p-8 space-y-6">
      {/* Header */}
      <div className="flex items-center gap-4">
        <Button 
          variant="ghost" 
          size="icon"
          onClick={() => navigate("/admin/dashboard")}
        >
          <ArrowLeft className="h-5 w-5" />
        </Button>
        <div>
          <h2 className="text-2xl md:text-3xl font-bold text-foreground">All Activity</h2>
          <p className="text-sm md:text-base text-muted-foreground mt-1">
            Complete activity log across the platform
          </p>
        </div>
      </div>

      {/* Filters */}
      <div className="flex flex-col sm:flex-row gap-4">
        <Input
          placeholder="Search activities..."
          value={searchQuery}
          onChange={(e) => setSearchQuery(e.target.value)}
          className="flex-1"
        />
        <Select value={typeFilter} onValueChange={setTypeFilter}>
          <SelectTrigger className="w-full sm:w-48">
            <SelectValue placeholder="Filter by type" />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All Types</SelectItem>
            <SelectItem value="booking">Bookings</SelectItem>
            <SelectItem value="review">Reviews</SelectItem>
            <SelectItem value="image">Images</SelectItem>
            <SelectItem value="enrollment">Enrollments</SelectItem>
            <SelectItem value="onboarding">Onboarding</SelectItem>
            <SelectItem value="shop">Shops</SelectItem>
            <SelectItem value="service">Services</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {/* Activity List */}
      <Card>
        <CardHeader>
          <CardTitle className="text-base md:text-lg">
            {filteredActivities.length} Activities
          </CardTitle>
        </CardHeader>
        <CardContent>
          <div className="space-y-3">
            {filteredActivities.map((activity) => {
              const Icon = getActivityIcon(activity.type);
              const colorClass = getActivityColor(activity.type);
              
              return (
                <div
                  key={activity.id}
                  className="flex items-start gap-3 p-4 rounded-lg border bg-card hover:bg-accent/50 transition-colors"
                >
                  <div className={`p-2 rounded-full ${colorClass}`}>
                    <Icon className="h-4 w-4" />
                  </div>
                  
                  <div className="flex-1 min-w-0">
                    <div className="flex items-start justify-between gap-2">
                      <p className="text-sm font-medium">
                        {activity.description}
                      </p>
                      <Badge variant="secondary" className="shrink-0 capitalize">
                        {activity.type}
                      </Badge>
                    </div>
                    
                    <div className="flex flex-wrap items-center gap-2 mt-1 text-xs text-muted-foreground">
                      <span className="capitalize">{activity.action}</span>
                      {(activity.businessName || activity.shopName) && (
                        <>
                          <span>•</span>
                          <span>{activity.businessName || activity.shopName}</span>
                        </>
                      )}
                      <span>•</span>
                      <span title={format(new Date(activity.timestamp), 'PPpp')}>
                        {formatDistanceToNow(new Date(activity.timestamp), { addSuffix: true })}
                      </span>
                    </div>
                  </div>
                </div>
              );
            })}
            
            {filteredActivities.length === 0 && (
              <div className="text-center py-12 text-muted-foreground">
                No activities found
              </div>
            )}
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
