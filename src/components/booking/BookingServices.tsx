import React, { useState, useEffect } from 'react';
import { Check, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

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
        setActiveCategory(categoriesData?.[0]?.id || '');
      } catch (error) {
        console.error('Error fetching services:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchServices();
  }, [business?.id]);

  // Handle scroll for sticky behavior
  useEffect(() => {
    const handleScroll = () => {
      const scrollY = window.scrollY;
      setIsSticky(scrollY > 120);
    };

    window.addEventListener('scroll', handleScroll);
    return () => window.removeEventListener('scroll', handleScroll);
  }, []);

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

  // Group services by category
  const servicesByCategory = categories.reduce((acc, category) => {
    acc[category.id] = services.filter(service => service.category_id === category.id);
    return acc;
  }, {} as Record<string, Service[]>);

  // Services without category
  const uncategorizedServices = services.filter(service => !service.category_id);

  // Scroll to category function
  const scrollToCategory = (categoryId: string) => {
    const element = document.getElementById(`category-${categoryId}`);
    if (element) {
      element.scrollIntoView({ behavior: 'smooth', block: 'start' });
    }
  };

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
    <div className="space-y-6">
      {/* Page Title */}
      <div>
        <h1 className="text-3xl font-bold">Services</h1>
      </div>

      {/* Category Tab Navigation */}
      {categories.length > 0 && (
        <div className="sticky top-16 z-40 bg-background/95 backdrop-blur-sm py-4 border-b border-border/50 mb-6">
          <div className="flex gap-3 overflow-x-auto scrollbar-hide">
            {categories.map(category => (
              <button
                key={category.id}
                onClick={() => scrollToCategory(category.id)}
                className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground border border-border flex-shrink-0"
              >
                {category.name}
              </button>
            ))}
            {uncategorizedServices.length > 0 && (
              <button
                onClick={() => scrollToCategory('uncategorized')}
                className="px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all bg-muted text-muted-foreground hover:bg-muted/80 hover:text-foreground border border-border flex-shrink-0"
              >
                Other Services
              </button>
            )}
          </div>
        </div>
      )}

      {/* Services by Category */}
      <div className="space-y-8">
        {categories.map(category => {
          const categoryServices = servicesByCategory[category.id] || [];
          if (categoryServices.length === 0) return null;

          return (
            <div key={category.id} id={`category-${category.id}`} className="space-y-4">
              <h2 className="text-2xl font-bold">{category.name}</h2>
              <div className="space-y-4">
                {categoryServices.map(service => {
                  const isSelected = selectedServices.some(s => s.id === service.id);
                  
                  return (
                    <div
                      key={service.id}
                      onClick={() => handleServiceToggle(service)}
                      className={`p-4 border rounded-xl cursor-pointer transition-all hover:border-primary/30 ${
                        isSelected ? 'border-primary bg-primary/5' : 'border-border'
                      }`}
                    >
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-lg mb-1">{service.name}</h3>
                          <p className="text-sm text-muted-foreground mb-2">
                            {service.duration_min} mins
                          </p>
                          <p className="text-lg font-semibold">£{service.price}</p>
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
          );
        })}

        {/* Uncategorized Services */}
        {uncategorizedServices.length > 0 && (
          <div id="category-uncategorized" className="space-y-4">
            <h2 className="text-2xl font-bold">Other Services</h2>
            <div className="space-y-4">
              {uncategorizedServices.map(service => {
                const isSelected = selectedServices.some(s => s.id === service.id);
                
                return (
                  <div
                    key={service.id}
                    onClick={() => handleServiceToggle(service)}
                    className={`p-4 border rounded-xl cursor-pointer transition-all hover:border-primary/30 ${
                      isSelected ? 'border-primary bg-primary/5' : 'border-border'
                    }`}
                  >
                    <div className="flex items-start justify-between">
                      <div className="flex-1">
                        <h3 className="font-semibold text-lg mb-1">{service.name}</h3>
                        <p className="text-sm text-muted-foreground mb-2">
                          {service.duration_min} mins
                        </p>
                        <p className="text-lg font-semibold">£{service.price}</p>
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