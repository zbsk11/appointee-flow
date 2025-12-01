import React, { useState, useEffect, useCallback } from 'react';
import { Check, Plus, X } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';
import { Button } from '@/components/ui/button';

interface Service {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_min: number;
  category_id?: string;
}

interface Category {
  id: string;
  name: string;
}

interface BookingServicesProps {
  business: any;
  selectedServices: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>;
  onServicesChange: (services: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>) => void;
}

export const BookingServices = ({ business, selectedServices, onServicesChange }: BookingServicesProps) => {
  const [services, setServices] = useState<Service[]>([]);
  const [categories, setCategories] = useState<Category[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);
  const [isSticky, setIsSticky] = useState(false);

  useEffect(() => {
    const fetchServices = async () => {
      if (!business?.id) return;

      try {
        // Fetch services with their categories
        const { data: servicesData, error: servicesError } = await supabase
          .from('services')
          .select(`
            *,
            service_categories (
              id,
              name
            )
          `)
          .eq('business_id', business.id)
          .eq('active', true)
          .order('sort_order', { ascending: true });

        if (servicesError) throw servicesError;

        // Fetch all categories for this business
        const { data: categoriesData, error: categoriesError } = await supabase
          .from('service_categories')
          .select('*')
          .eq('business_id', business.id)
          .order('name', { ascending: true });

        if (categoriesError) throw categoriesError;

        setServices(servicesData || []);
        setCategories(categoriesData || []);
        // Set first category as active by default
        if (categoriesData && categoriesData.length > 0) {
          setActiveCategory(categoriesData[0].id);
        }
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [business?.id]);

  const handleServiceToggle = (service: Service) => {
    const isSelected = selectedServices.some(s => s.id === service.id);
    
    if (isSelected) {
      onServicesChange(selectedServices.filter(s => s.id !== service.id));
    } else {
      onServicesChange([...selectedServices, {
        id: service.id,
        name: service.name,
        price: service.price,
        duration_min: service.duration_min,
      }]);
    }
  };

  // Get selected service IDs for filtering
  const selectedServiceIds = selectedServices.map(s => s.id);

  // Group services by category, excluding selected services
  const servicesByCategory = categories.reduce((acc, category) => {
    acc[category.id] = services.filter(service => 
      service.category_id === category.id && !selectedServiceIds.includes(service.id)
    );
    return acc;
  }, {} as Record<string, Service[]>);

  // Services without category, excluding selected services
  const uncategorizedServices = services.filter(service => 
    !service.category_id && !selectedServiceIds.includes(service.id)
  );

  // Handle scroll for active category detection
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsSticky(scrollY > 120);

      // Detect which category is currently in view
      const categoryElements = categories.map(cat => ({
        id: cat.id,
        element: document.getElementById(`category-${cat.id}`)
      })).filter(item => item.element);

      // Check uncategorized section too
      const uncategorizedElement = document.getElementById('category-uncategorized');
      if (uncategorizedElement && uncategorizedServices.length > 0) {
        categoryElements.push({ id: 'uncategorized', element: uncategorizedElement });
      }

      // Find the category that's currently most visible
      let currentActive = activeCategory;
      for (const { id, element } of categoryElements) {
        const rect = element.getBoundingClientRect();
        const elementTop = rect.top;
        const elementHeight = rect.height;
        
        // Consider a category active if it's in the upper portion of the viewport
        if (elementTop <= 200 && elementTop + elementHeight > 100) {
          currentActive = id;
          break;
        }
      }

      if (currentActive !== activeCategory) {
        setActiveCategory(currentActive);
      }
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, [categories, uncategorizedServices.length, activeCategory]);

  // Scroll to category function
  const scrollToCategory = useCallback((categoryId: string) => {
    const element = document.getElementById(`category-${categoryId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
    setActiveCategory(categoryId);
  }, []);

  const getActiveCategoryName = () => {
    if (categories.length === 0) return 'All Services';
    if (!activeCategory) return 'All Services';
    return categories.find(cat => cat.id === activeCategory)?.name || '';
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-gray-200 rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-4 border border-border rounded-xl">
              <div className="h-4 bg-gray-200 rounded animate-pulse mb-2" />
              <div className="h-3 bg-gray-200 rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold text-foreground">Services</h1>
      </div>

      {/* Category Tab Navigation */}
      {categories.length > 0 && (
        <div className="sticky top-[57px] z-40 -mx-4 px-4 py-3 bg-white shadow-sm">
          <div className="flex gap-2 overflow-x-auto scrollbar-hide">
            {categories.map(category => (
              <Button
                key={category.id}
                variant={activeCategory === category.id ? 'default' : 'outline'}
                size="sm"
                onClick={() => scrollToCategory(category.id)}
                className="whitespace-nowrap text-xs lg:text-sm"
              >
                {category.name}
              </Button>
            ))}
            {uncategorizedServices.length > 0 && (
              <Button
                variant={activeCategory === 'uncategorized' ? 'default' : 'outline'}
                size="sm"
                onClick={() => scrollToCategory('uncategorized')}
                className="whitespace-nowrap text-xs lg:text-sm"
              >
                Other Services
              </Button>
            )}
          </div>
        </div>
      )}

      {/* Selected Services Section */}
      {selectedServices.length > 0 && (
        <div className="bg-primary/5 border border-primary/20 rounded-xl p-4">
          <h3 className="text-sm font-semibold text-primary mb-3 uppercase tracking-wide">
            Selected Services ({selectedServices.length})
          </h3>
          <div className="space-y-3">
            {selectedServices.map(service => {
              const fullService = services.find(s => s.id === service.id);
              return (
                <div
                  key={service.id}
                  className="bg-white p-3 border border-primary/30 rounded-lg"
                >
                  <div className="flex items-start justify-between">
                    <div className="flex-1">
                      <h4 className="font-semibold text-base text-foreground mb-1">{service.name}</h4>
                      <p className="text-sm text-muted-foreground mb-1">
                        {service.duration_min} mins
                      </p>
                      <p className="text-base font-semibold text-foreground">£{service.price}</p>
                      {fullService?.description && (
                        <p className="text-sm text-muted-foreground mt-1">
                          {fullService.description}
                        </p>
                      )}
                    </div>
                    <button
                      onClick={() => {
                        const fullService = services.find(s => s.id === service.id);
                        if (fullService) {
                          handleServiceToggle(fullService);
                        }
                      }}
                      className="ml-3 w-6 h-6 bg-primary/10 hover:bg-primary/20 rounded-full flex items-center justify-center transition-colors"
                    >
                      <X className="w-4 h-4 text-primary" />
                    </button>
                  </div>
                </div>
              );
            })}
          </div>
        </div>
      )}

      {/* Services by Category */}
      <div className="space-y-12">
        {categories.map((category, index) => {
          const categoryServices = servicesByCategory[category.id] || [];
          if (categoryServices.length === 0) return null;

          return (
            <div key={category.id} className="relative">
              {/* Category Divider - only show after first category */}
              {index > 0 && (
                <div className="absolute -top-6 left-0 right-0 flex items-center">
                  <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
                </div>
              )}
              
              <div id={`category-${category.id}`} className="space-y-4">
                {/* Category Header */}
                <h3 className="text-sm font-semibold text-brand-primary/70 uppercase tracking-wide pb-2 border-b">
                  {category.name}
                </h3>
                
                {/* Category Services */}
                <div className="space-y-4">
                  {categoryServices.map(service => {
                    const isSelected = selectedServices.some(s => s.id === service.id);
                    
                    return (
                      <div
                        key={service.id}
                        onClick={() => handleServiceToggle(service)}
                        className={`bg-white p-4 border rounded-xl cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
                          isSelected ? 'border-primary shadow-md' : 'border-border'
                        }`}
                      >
                        <div className="flex items-start justify-between">
                          <div className="flex-1">
                            <h3 className="font-semibold text-lg text-foreground mb-1">{service.name}</h3>
                            <p className="text-sm text-muted-foreground mb-2">
                              {service.duration_min} mins
                            </p>
                            <p className="text-lg font-semibold text-foreground">£{service.price}</p>
                            {service.description && (
                              <p className="text-sm text-muted-foreground mt-2">
                                {service.description}
                              </p>
                            )}
                          </div>
                          <div className="ml-4">
                            {isSelected ? (
                              <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                                <Check className="w-4 h-4 text-primary-foreground" />
                              </div>
                            ) : (
                              <div className="w-6 h-6 border-2 border-border rounded-full flex items-center justify-center hover:border-primary/50">
                                <Plus className="w-4 h-4 text-muted-foreground" />
                              </div>
                            )}
                          </div>
                        </div>
                      </div>
                    );
                  })}
                </div>
              </div>
            </div>
          );
        })}

        {/* Uncategorized Services */}
        {uncategorizedServices.length > 0 && (
          <div className="relative">
            {/* Category Divider - only show if there are other categories */}
            {categories.length > 0 && (
              <div className="absolute -top-6 left-0 right-0 flex items-center">
                <div className="flex-1 h-px bg-gradient-to-r from-transparent via-white/20 to-transparent" />
              </div>
            )}
            
            <div id="category-uncategorized" className="space-y-4">
              {/* Category Header */}
              <h3 className="text-sm font-semibold text-brand-primary/70 uppercase tracking-wide pb-2 border-b">
                Other Services
              </h3>
              
              {/* Category Services */}
              <div className="space-y-4">
                {uncategorizedServices.map(service => {
                  const isSelected = selectedServices.some(s => s.id === service.id);
                  
                  return (
                    <div
                      key={service.id}
                      onClick={() => handleServiceToggle(service)}
                      className={`bg-white p-4 border rounded-xl cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
                        isSelected ? 'border-primary shadow-md' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg text-foreground mb-1">{service.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {service.duration_min} mins
                          </p>
                          <p className="text-lg font-semibold text-foreground">£{service.price}</p>
                          {service.description && (
                            <p className="text-sm text-muted-foreground mt-2">
                              {service.description}
                            </p>
                          )}
                        </div>
                        <div className="ml-4">
                          {isSelected ? (
                            <div className="w-6 h-6 bg-primary rounded-full flex items-center justify-center">
                              <Check className="w-4 h-4 text-primary-foreground" />
                            </div>
                          ) : (
                            <div className="w-6 h-6 border-2 border-border rounded-full flex items-center justify-center hover:border-primary/50">
                              <Plus className="w-4 h-4 text-muted-foreground" />
                            </div>
                          )}
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            </div>
          </div>
        )}

        {/* No Services Message */}
        {categories.length === 0 && uncategorizedServices.length === 0 && (
          <p className="text-muted-foreground text-center py-8">
            No services available for this business.
          </p>
        )}
      </div>
    </div>
  );
};