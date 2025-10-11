import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Tag } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getUserBusiness } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

export default function AddCategory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo') || '/portal/services';
  const isMobile = useIsMobile();
  
  const [business, setBusiness] = useState<any>(null);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");
  const [submitting, setSubmitting] = useState(false);

  useEffect(() => {
    loadBusiness();
  }, []);

  const loadBusiness = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);
    } catch (error) {
      console.error('Error loading business:', error);
      toast.error("Failed to load business data");
    } finally {
      setLoading(false);
    }
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    
    if (!categoryName.trim()) {
      toast.error("Category name is required");
      return;
    }

    if (!business?.id) {
      toast.error("Business not loaded yet. Please wait a moment and try again.");
      return;
    }

    setSubmitting(true);
    try {
      const { data: newCategory, error } = await supabase
        .from('service_categories')
        .insert([
          {
            name: categoryName.trim(),
            business_id: business.id,
          },
        ])
        .select()
        .single();

      if (error) throw error;
      if (!newCategory) throw new Error('Failed to create category');

      toast.success('Category created successfully');
      navigate(returnTo);
    } catch (error) {
      console.error('Error creating category:', error);
      toast.error('Failed to create category');
    } finally {
      setSubmitting(false);
    }
  };

  if (loading) {
    return (
      <div className="p-6 space-y-6">
        <div className="animate-pulse space-y-4">
          <div className="h-8 bg-muted rounded w-1/3"></div>
          <div className="h-96 bg-muted rounded"></div>
        </div>
      </div>
    );
  }

  return (
    <div className="flex flex-col h-full">
      {/* Header */}
      <div className="border-b bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <div className="flex items-center gap-3 p-4">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(returnTo)}
          >
            <ArrowLeft className="h-5 w-5" />
          </Button>
          <h1 className={isMobile ? "text-lg font-semibold" : "text-xl font-semibold"}>
            Create New Category
          </h1>
        </div>
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto">
        <div className={isMobile ? "p-4 space-y-6" : "p-6 max-w-2xl mx-auto space-y-6"}>
          <p className={isMobile ? "text-sm text-muted-foreground" : "text-muted-foreground"}>
            Create a category to organize your services
          </p>

          <form onSubmit={handleSubmit} className="space-y-6">
            <div>
              <div className="relative">
                <Tag className="absolute left-3 top-1/2 -translate-y-1/2 w-4 h-4 text-muted-foreground" />
                <Input
                  id="category_name"
                  placeholder="Category Name (e.g., Hair Services, Nail Services...)"
                  value={categoryName}
                  onChange={(e) => setCategoryName(e.target.value)}
                  className={isMobile ? "h-11 pl-10 text-base" : "h-12 pl-10"}
                  autoFocus
                />
              </div>
            </div>
          </form>
        </div>
      </div>

      {/* Footer */}
      <div className="border-t p-4 space-y-2 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60">
        <Button
          onClick={handleSubmit}
          disabled={!categoryName.trim() || submitting}
          className="w-full"
          size={isMobile ? "lg" : "lg"}
        >
          {submitting ? 'Creating...' : 'Create Category'}
        </Button>
        <Button
          variant="outline"
          onClick={() => navigate(returnTo)}
          className="w-full"
          size={isMobile ? "default" : "default"}
        >
          Cancel
        </Button>
      </div>
    </div>
  );
}
