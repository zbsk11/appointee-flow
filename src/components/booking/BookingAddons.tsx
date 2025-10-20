import React, { useState, useEffect } from 'react';
import { Check, Plus } from 'lucide-react';
import { supabase } from '@/integrations/supabase/client';

interface Addon {
  id: string;
  name: string;
  description?: string;
  price: number;
  duration_min: number;
}

interface BookingAddonsProps {
  business: any;
  selectedServices: Array<{
    id: string;
    name: string;
    price: number;
    duration_min: number;
  }>;
  selectedAddons: Array<{
    id: string;
    name: string;
    price: number;
    duration_min?: number;
  }>;
  onAddonsChange: (addons: Array<{
    id: string;
    name: string;
    price: number;
    duration_min?: number;
  }>) => void;
}

export const BookingAddons = ({ business, selectedServices, selectedAddons, onAddonsChange }: BookingAddonsProps) => {
  const [addons, setAddons] = useState<Addon[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const fetchAddons = async () => {
      if (!business?.id || selectedServices.length === 0) return;

      try {
        // Get service IDs
        const serviceIds = selectedServices.map(s => s.id);

        // Fetch all active addons for this business
        const { data: allAddons, error: addonsError } = await supabase
          .from('addons')
          .select('*')
          .eq('business_id', business.id)
          .eq('active', true)
          .order('name', { ascending: true });

        if (addonsError) throw addonsError;

        // Fetch service-addon relationships for selected services
        const { data: serviceAddons, error: serviceAddonsError } = await supabase
          .from('service_addons')
          .select('addon_id')
          .in('service_id', serviceIds);

        if (serviceAddonsError) throw serviceAddonsError;

        // Get addon IDs that are linked to the selected services
        const linkedAddonIds = new Set(serviceAddons?.map(sa => sa.addon_id) || []);

        // Filter addons: either apply_to_all OR linked to selected service
        const filteredAddons = (allAddons || []).filter(addon => 
          addon.apply_to_all || linkedAddonIds.has(addon.id)
        );

        setAddons(filteredAddons);
      } catch (error) {
        console.error('Error fetching addons:', error);
      } finally {
        setLoading(false);
      }
    };

    fetchAddons();
  }, [business?.id, selectedServices]);

  const handleAddonToggle = (addon: Addon) => {
    const isSelected = selectedAddons.some(a => a.id === addon.id);
    
    if (isSelected) {
      onAddonsChange(selectedAddons.filter(a => a.id !== addon.id));
    } else {
      onAddonsChange([...selectedAddons, {
        id: addon.id,
        name: addon.name,
        price: addon.price,
        duration_min: addon.duration_min,
      }]);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6">
        <div className="h-8 bg-muted rounded animate-pulse" />
        <div className="space-y-4">
          {[1, 2, 3].map(i => (
            <div key={i} className="p-4 border border-border rounded-xl">
              <div className="h-4 bg-muted rounded animate-pulse mb-2" />
              <div className="h-3 bg-muted rounded animate-pulse w-2/3" />
            </div>
          ))}
        </div>
      </div>
    );
  }

  if (addons.length === 0) {
    return (
      <div className="space-y-6 bg-white">
        <div>
          <h1 className="text-3xl font-bold text-foreground">Add-ons</h1>
          <p className="text-muted-foreground mt-2">Optional extras for your booking</p>
        </div>
        <div className="bg-white border border-border rounded-xl p-8 text-center">
          <p className="text-muted-foreground">No add-ons available. Click continue to proceed.</p>
        </div>
      </div>
    );
  }

  return (
    <div className="space-y-6 bg-white">
      <div>
        <h1 className="text-3xl font-bold text-foreground">Add-ons</h1>
        <p className="text-muted-foreground mt-2">Optional extras for your booking</p>
      </div>

      {/* No Add-ons Option */}
      <div
        onClick={() => onAddonsChange([])}
        className={`bg-white border rounded-xl cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
          selectedAddons.length === 0 ? 'border-primary shadow-md' : 'border-border'
        }`}
      >
        <div className="flex items-start justify-between p-4">
          <div className="flex-1">
            <h3 className="font-semibold text-lg text-foreground mb-1">No additional add-ons</h3>
            <p className="text-sm text-muted-foreground">
              Continue without any extra services
            </p>
          </div>
          <div className="ml-4">
            {selectedAddons.length === 0 ? (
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

      <div className="space-y-4">
        {addons.map(addon => {
          const isSelected = selectedAddons.some(a => a.id === addon.id);
          
          return (
            <div
              key={addon.id}
              onClick={() => handleAddonToggle(addon)}
              className={`bg-white border rounded-xl cursor-pointer transition-all hover:border-primary/50 hover:shadow-md ${
                isSelected ? 'border-primary shadow-md' : 'border-border'
              }`}
            >
              <div className="flex items-start justify-between p-4">
                <div className="flex-1">
                  <h3 className="font-semibold text-lg text-foreground mb-1">{addon.name}</h3>
                  {addon.description && (
                    <p className="text-sm text-muted-foreground mb-2">
                      {addon.description}
                    </p>
                  )}
                  <p className="text-lg font-semibold text-foreground">£{addon.price}</p>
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
};
