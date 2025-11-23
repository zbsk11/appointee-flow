import { useState } from "react";
import { useNavigate } from "react-router-dom";
import { useEnrollment } from "@/contexts/EnrollmentContext";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { RadioGroup, RadioGroupItem } from "@/components/ui/radio-group";
import { toast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Icons } from "@/components/ui/icons";
import { Loader2 } from "lucide-react";

const platforms = [
  {
    id: "barbr",
    name: "Barbr.me",
    icon: "barbr",
    description: "Import your data from Barbr.me booking system"
  },
  {
    id: "booksy",
    name: "Booksy",
    icon: "booksy",
    description: "Coming soon - Import your data from Booksy",
    disabled: true
  },
  {
    id: "acuity",
    name: "Acuity",
    icon: "acuity",
    description: "Coming soon - Import your data from Acuity Scheduling",
    disabled: true
  },
  {
    id: "fresha",
    name: "Fresha",
    icon: "fresha",
    description: "Coming soon - Import your data from Fresha",
    disabled: true
  }
];

export function StepMigration() {
  const navigate = useNavigate();
  const { updateData, saveProgress } = useEnrollment();
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);

  const handleSkip = () => {
    navigate("/enroll/basics");
  };

  const handleImport = async () => {
    if (!selectedPlatform || !url) {
      toast({
        title: "Missing information",
        description: "Please select a platform and enter your booking page URL",
        variant: "destructive",
      });
      return;
    }

    setIsLoading(true);
    try {
      const { data, error } = await supabase.functions.invoke('scrape-business', {
        body: { url, platform: selectedPlatform }
      });

      if (error) throw error;

      // Update enrollment data with scraped information
      updateData({
        businessName: data.businessName || "",
        address: data.address,
        openingHours: data.openingHours || [],
        // We'll handle services in a separate step
        importedServices: data.services || []
      });

      saveProgress();
      
      toast({
        title: "Data imported successfully",
        description: "Your business information has been imported. You can review and edit it in the next steps.",
      });

      // Continue to basics step where they can review/edit the imported data
      navigate("/enroll/basics");
    } catch (error: any) {
      console.error('Import error:', error);
      toast({
        title: "Import failed",
        description: error.message || "Failed to import your business data. Please try again or proceed without importing.",
        variant: "destructive",
      });
    } finally {
      setIsLoading(false);
    }
  };

  return (
    <div className="space-y-6">
      <div>
        <h2 className="text-2xl font-bold mb-2">Import Your Business</h2>
        <p className="text-muted-foreground">
          Already using another booking system? We can import your business details to make setup easier.
        </p>
      </div>

      <div className="space-y-4">
        <RadioGroup
          value={selectedPlatform}
          onValueChange={setSelectedPlatform}
          className="grid grid-cols-1 md:grid-cols-2 gap-4"
        >
          {platforms.map((platform) => (
            <div key={platform.id}>
              <RadioGroupItem
                value={platform.id}
                id={platform.id}
                className="peer sr-only"
                disabled={platform.disabled}
              />
              <Label
                htmlFor={platform.id}
                className="flex flex-col h-full"
              >
                <Card className={`h-full hover:bg-accent hover:text-accent-foreground [&:has([data-state=checked])]:border-primary ${platform.disabled ? 'opacity-50 cursor-not-allowed' : 'cursor-pointer'}`}>
                  <CardHeader>
                    <CardTitle className="flex items-center gap-2">
                      {platform.name}
                      {platform.disabled && (
                        <span className="text-xs font-normal text-muted-foreground">
                          Coming Soon
                        </span>
                      )}
                    </CardTitle>
                    <CardDescription>{platform.description}</CardDescription>
                  </CardHeader>
                </Card>
              </Label>
            </div>
          ))}
        </RadioGroup>

        {selectedPlatform && (
          <div className="space-y-4 animate-in fade-in-50">
            <div className="space-y-2">
              <Label htmlFor="url">Your Booking Page URL</Label>
              <Input
                id="url"
                placeholder="https://barbr.me/your-business"
                value={url}
                onChange={(e) => setUrl(e.target.value)}
              />
            </div>

            <Button
              onClick={handleImport}
              disabled={isLoading}
              className="w-full"
            >
              {isLoading ? (
                <>
                  <Loader2 className="mr-2 h-4 w-4 animate-spin" />
                  Importing...
                </>
              ) : (
                "Import Business"
              )}
            </Button>
          </div>
        )}

        <div className="text-center">
          <Button
            variant="link"
            onClick={handleSkip}
            disabled={isLoading}
          >
            Skip and set up manually
          </Button>
        </div>
      </div>
    </div>
  );
}
