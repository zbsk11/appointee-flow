import { useState, useEffect } from "react";
import { Input } from "@/components/ui/input";
import { Check, X, Loader2 } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { useDebounce } from "@/hooks/useDebounce";

interface SlugInputProps {
  value: string;
  onChange: (value: string) => void;
}

export function SlugInput({ value, onChange }: SlugInputProps) {
  const [isChecking, setIsChecking] = useState(false);
  const [isAvailable, setIsAvailable] = useState<boolean | null>(null);
  const debouncedValue = useDebounce(value, 500);

  useEffect(() => {
    if (!debouncedValue || debouncedValue.length < 2) {
      setIsAvailable(null);
      return;
    }

    const checkAvailability = async () => {
      setIsChecking(true);
      try {
        const { data, error } = await supabase
          .from('businesses')
          .select('slug')
          .eq('slug', debouncedValue)
          .maybeSingle();

        if (error) throw error;
        setIsAvailable(!data);
      } catch (error) {
        console.error('Error checking slug availability:', error);
        setIsAvailable(null);
      } finally {
        setIsChecking(false);
      }
    };

    checkAvailability();
  }, [debouncedValue]);

  const getStatusIcon = () => {
    if (isChecking) {
      return <Loader2 className="h-4 w-4 animate-spin text-muted-foreground" />;
    }
    if (isAvailable === true) {
      return <Check className="h-4 w-4 text-green-600" />;
    }
    if (isAvailable === false) {
      return <X className="h-4 w-4 text-red-600" />;
    }
    return null;
  };

  const getStatusText = () => {
    if (isChecking) return "Checking availability...";
    if (isAvailable === true) return "Available";
    if (isAvailable === false) return "Already taken";
    return "";
  };

  const getStatusColor = () => {
    if (isAvailable === true) return "text-green-600";
    if (isAvailable === false) return "text-red-600";
    return "text-muted-foreground";
  };

  return (
    <div className="space-y-2">
      <div className="relative">
        <div className="absolute left-3 top-1/2 -translate-y-1/2 text-muted-foreground text-sm">
          reservet.com/
        </div>
        <Input
          value={value}
          onChange={(e) => {
            const slug = e.target.value
              .toLowerCase()
              .replace(/[^a-z0-9-]/g, "")
              .replace(/-+/g, "-");
            onChange(slug);
          }}
          className="pl-[108px] pr-10"
          placeholder="your-business-name"
        />
        <div className="absolute right-3 top-1/2 -translate-y-1/2">
          {getStatusIcon()}
        </div>
      </div>
      {value && (
        <p className={`text-sm ${getStatusColor()}`}>
          {getStatusText()}
        </p>
      )}
    </div>
  );
}