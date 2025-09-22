import React, { useState, useEffect } from 'react';
import { Plus, Minus, Check } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Service {
  id: string;
  name: string;
  description: string;
  price: number;
  duration_min: number;
  category_name?: string;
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
  const [categories, setCategories] = useState<string[]>([]);
  const [activeCategory, setActiveCategory] = useState<string>('');
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const loadServices = async () => {
      if (!business?.id) return;

      try {
        const { data: servicesData } = await supabase
          .from('services')
          .select(`
            id,
            name,
            description,
            price,
            duration_min,
            service_categories (
              name
            )
          `)
          .eq('business_id', business.id)
          .eq('active', true)
          .order('sort_order');

        if (servicesData) {
          const formattedServices = servicesData.map(service => ({
            ...service,
            category_name: service.service_categories?.name || 'Other'
          }));

          setServices(formattedServices);

          // Get unique categories
          const uniqueCategories = [...new Set(formattedServices.map(s => s.category_name))];
          setCategories(uniqueCategories);
          
          if (uniqueCategories.length > 0 && !activeCategory) {
            setActiveCategory(uniqueCategories[0]);
          }
        }
      } catch (error) {
        console.error('Error loading services:', error);
      } finally {
        setLoading(false);
      }
    };

    loadServices();
  }, [business?.id, activeCategory]);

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

  const filteredServices = services.filter(service => service.category_name === activeCategory);

  if (loading) {
    return (
      <div className="animate-pulse">
        <div className="h-8 bg-muted rounded mb-4"></div>
        <div className="space-y-4">
          {[...Array(3)].map((_, i) => (
            <div key={i} className="h-20 bg-muted rounded"></div>
          ))}
        </div>
      </div>
    );
  }

  return (
    <div>
      <h2 className="text-2xl font-bold mb-6">Services</h2>
      
      {/* Category Tabs */}
      {categories.length > 1 && (
        <div className="flex gap-2 mb-6 overflow-x-auto pb-2">
          {categories.map((category) => (
            <button
              key={category}
              onClick={() => setActiveCategory(category)}
              className={`px-4 py-2 rounded-full text-sm font-medium whitespace-nowrap transition-all ${
                activeCategory === category
                  ? 'bg-primary text-primary-foreground'
                  : 'bg-muted text-muted-foreground hover:bg-muted/80'
              }`}
            >
              {category}
            </button>
          ))}
        </div>
      )}

      {/* Current Category Title */}
      <h3 className="text-xl font-semibold mb-4">{activeCategory}</h3>

      {/* Services List */}
      <div className="space-y-3">
        {filteredServices.map((service) => {
          const isSelected = selectedServices.some(s => s.id === service.id);
          
          return (
            <div
              key={service.id}
              onClick={() => handleServiceToggle(service)}
              className={`glass-card p-4 cursor-pointer transition-all hover:scale-[1.01] ${
                isSelected 
                  ? 'ring-2 ring-primary bg-primary/5' 
                  : 'hover:bg-white/5'
              }`}
            >
              <div className="flex items-center justify-between">
                <div className="flex-1">
                  <div className="flex items-center gap-3 mb-1">
                    <h4 className="font-medium">{service.name}</h4>
                    <span className="text-sm text-muted-foreground">
                      {service.duration_min} mins
                    </span>
                  </div>
                  {service.description && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {service.description}
                    </p>
                  )}
                  <p className="font-semibold text-lg">
                    £{service.price}
                  </p>
                </div>
                
                <div className="ml-4">
                  <div
                    className={`w-8 h-8 rounded-full flex items-center justify-center transition-all ${
                      isSelected
                        ? 'bg-primary text-primary-foreground'
                        : 'border-2 border-muted-foreground'
                    }`}
                  >
                    {isSelected ? (
                      <Check className="h-4 w-4" />
                    ) : (
                      <Plus className="h-4 w-4" />
                    )}
                  </div>
                </div>
              </div>
            </div>
          );
        })}
      </div>
      
      {filteredServices.length === 0 && (
        <p className="text-center text-muted-foreground py-8">
          No services available in this category.
        </p>
      )}
    </div>
  );
};