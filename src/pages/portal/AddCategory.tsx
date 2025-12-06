import { useState, useEffect } from "react";
import { useNavigate, useSearchParams } from "react-router-dom";
import { ArrowLeft, Check } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { getUserBusiness, getBusinessServiceCategories } from "@/lib/portal-queries";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { useIsMobile } from "@/hooks/use-mobile";

const PASTEL_COLORS = [
  { name: "Lavender", value: "#c4b5fd" },
  { name: "Rose", value: "#fda4af" },
  { name: "Peach", value: "#fdba74" },
  { name: "Mint", value: "#86efac" },
  { name: "Sky", value: "#7dd3fc" },
  { name: "Lilac", value: "#d8b4fe" },
  { name: "Blush", value: "#fbb6ce" },
  { name: "Sage", value: "#a7f3d0" },
  { name: "Periwinkle", value: "#a5b4fc" },
  { name: "Coral", value: "#fca5a5" },
];

export default function AddCategory() {
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const returnTo = searchParams.get('returnTo') || '/portal/services';
  const isMobile = useIsMobile();
  
  const [business, setBusiness] = useState<any>(null);
  const [existingCategories, setExistingCategories] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [categoryName, setCategoryName] = useState("");
  const [selectedColor, setSelectedColor] = useState("");
  const [submitting, setSubmitting] = useState(false);

  const usedColors = existingCategories.map(cat => cat.color?.toLowerCase()).filter(Boolean);
  const availableColors = PASTEL_COLORS.filter(color => !usedColors.includes(color.value.toLowerCase()));

  useEffect(() => {
    loadData();
  }, []);

  const loadData = async () => {
    try {
      const { business: businessData } = await getUserBusiness();
      setBusiness(businessData);
      
      if (businessData) {
        const categories = await getBusinessServiceCategories(businessData.id);
        setExistingCategories(categories);
      }
    } catch (error) {
      console.error('Error loading data:', error);
      toast.error("Failed to load data");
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

    if (!selectedColor) {
      toast.error("Please select a color");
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
            color: selectedColor,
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
    <div className={isMobile ? "p-4 w-full" : "p-6 w-full"}>
      <div className={isMobile ? "space-y-6" : "max-w-2xl mx-auto space-y-8"}>
        {/* Header */}
        <div className="flex items-center gap-3">
          <Button
            variant="ghost"
            size="icon"
            onClick={() => navigate(returnTo)}
            className="shrink-0"
          >
            <ArrowLeft className="w-5 h-5" />
          </Button>
          <h1 className={isMobile ? "text-xl font-semibold" : "text-2xl font-semibold"}>
            Create New Category
          </h1>
        </div>

        <form onSubmit={handleSubmit} className="space-y-8">
          {/* Category Details Section */}
          <div className="space-y-5">
            <h2 className="text-lg font-semibold text-foreground">Category details</h2>
            
            {/* Category Name */}
            <div className="space-y-1.5">
              <div className="flex justify-between items-center">
                <label htmlFor="name" className="text-sm font-medium text-foreground">
                  Category name
                </label>
                <span className="text-xs text-muted-foreground">
                  {categoryName.length}/100
                </span>
              </div>
              <Input
                id="name"
                value={categoryName}
                onChange={(e) => setCategoryName(e.target.value)}
                placeholder="e.g. Hair Services, Nail Services"
                maxLength={100}
                className="h-11 border-border"
                autoFocus
              />
            </div>

            {/* Color Selection */}
            <div className="space-y-3">
              <label className="text-sm font-medium text-foreground">
                Category color
              </label>
              
              <div className="flex flex-wrap gap-2">
                {availableColors.map((color) => (
                  <button
                    key={color.value}
                    type="button"
                    onClick={() => setSelectedColor(color.value)}
                    className={`w-8 h-8 rounded-full transition-all flex items-center justify-center ${
                      selectedColor === color.value 
                        ? 'ring-2 ring-offset-2 ring-primary scale-110' 
                        : 'hover:scale-105'
                    }`}
                    style={{ backgroundColor: color.value }}
                    title={color.name}
                  >
                    {selectedColor === color.value && (
                      <Check className="w-4 h-4 text-white drop-shadow-md" />
                    )}
                  </button>
                ))}
              </div>

              {/* Existing Categories Legend */}
              {existingCategories.length > 0 && (
                <div className="pt-3 border-t border-border">
                  <p className="text-xs text-muted-foreground mb-2">Existing categories</p>
                  <div className="flex flex-wrap gap-2">
                    {existingCategories.map((cat) => (
                      <div
                        key={cat.id}
                        className="flex items-center gap-1.5 px-2 py-1 rounded-full bg-muted text-xs"
                      >
                        <div
                          className="w-2.5 h-2.5 rounded-full shrink-0"
                          style={{ backgroundColor: cat.color || '#a5b4fc' }}
                        />
                        <span className="text-muted-foreground">{cat.name}</span>
                      </div>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </div>

          {/* Form Actions */}
          <div className={isMobile ? "flex flex-col gap-3 pt-4 border-t border-border" : "flex justify-end gap-3 pt-6 border-t border-border"}>
            <Button 
              type="button" 
              variant="outline" 
              onClick={() => navigate(returnTo)}
              className={isMobile ? "w-full order-2" : ""}
            >
              Cancel
            </Button>
            <Button 
              type="submit" 
              disabled={!categoryName.trim() || !selectedColor || submitting}
              className={isMobile ? "w-full order-1" : ""}
            >
              {submitting ? 'Creating...' : 'Create Category'}
            </Button>
          </div>
        </form>
      </div>
    </div>
  );
}
