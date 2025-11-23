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
import { Loader2, CheckCircle2, MapPin, Clock, Scissors } from "lucide-react";
import { Badge } from "@/components/ui/badge";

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

interface ScrapedData {
  businessName?: string;
  description?: string;
  address?: {
    line1: string;
    line2?: string;
    city: string;
    postcode: string;
    country: string;
  };
  openingHours?: Array<{
    day: number;
    isOpen: boolean;
    openTime: string;
    closeTime: string;
  }>;
  services?: Array<{
    name: string;
    description?: string;
    duration: number;
    price: number;
  }>;
}

export function StepMigration() {
  const navigate = useNavigate();
  const { updateData, saveProgress } = useEnrollment();
  const [selectedPlatform, setSelectedPlatform] = useState<string>("");
  const [url, setUrl] = useState("");
  const [isLoading, setIsLoading] = useState(false);
  const [scrapedData, setScrapedData] = useState<ScrapedData | null>(null);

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

      console.log('Scraped data:', data);
      
      // Store the scraped data for display
      setScrapedData(data.data);

      toast({
        title: "Data imported successfully",
        description: "Review the imported information below.",
      });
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

  const handleConfirmImport = () => {
    if (!scrapedData) return;

    // Update enrollment data with scraped information
    updateData({
      businessName: scrapedData.businessName || "",
      address: scrapedData.address,
      openingHours: scrapedData.openingHours || [],
      importedServices: scrapedData.services || []
    });

    saveProgress();
    
    toast({
      title: "Data confirmed",
      description: "Moving to the next step where you can review and edit details.",
    });

    navigate("/enroll/basics");
  };

  const getDayName = (day: number) => {
    const days = ['Sunday', 'Monday', 'Tuesday', 'Wednesday', 'Thursday', 'Friday', 'Saturday'];
    return days[day];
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

        {selectedPlatform && !scrapedData && (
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

        {scrapedData && (
          <div className="space-y-6 animate-in fade-in-50">
            <div className="rounded-lg border bg-muted/50 p-4">
              <div className="flex items-center gap-2 mb-4">
                <CheckCircle2 className="h-5 w-5 text-green-600" />
                <h3 className="font-semibold">Data Successfully Imported</h3>
              </div>

              {/* Business Name */}
              {scrapedData.businessName && (
                <div className="mb-4">
                  <Label className="text-sm text-muted-foreground">Business Name</Label>
                  <p className="text-lg font-semibold">{scrapedData.businessName}</p>
                </div>
              )}

              {/* Description */}
              {scrapedData.description && (
                <div className="mb-4">
                  <Label className="text-sm text-muted-foreground">Description</Label>
                  <p className="text-sm">{scrapedData.description}</p>
                </div>
              )}

              {/* Address */}
              {scrapedData.address && (
                <div className="mb-4">
                  <Label className="text-sm text-muted-foreground flex items-center gap-1">
                    <MapPin className="h-3 w-3" />
                    Address
                  </Label>
                  <div className="text-sm">
                    <p>{scrapedData.address.line1}</p>
                    {scrapedData.address.line2 && <p>{scrapedData.address.line2}</p>}
                    <p>{scrapedData.address.city}, {scrapedData.address.postcode}</p>
                    <p>{scrapedData.address.country}</p>
                  </div>
                </div>
              )}

              {/* Opening Hours */}
              {scrapedData.openingHours && scrapedData.openingHours.length > 0 && (
                <div className="mb-4">
                  <Label className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                    <Clock className="h-3 w-3" />
                    Opening Hours
                  </Label>
                  <div className="space-y-1">
                    {scrapedData.openingHours.map((hours) => (
                      <div key={hours.day} className="flex justify-between text-sm">
                        <span className="font-medium">{getDayName(hours.day)}</span>
                        <span>
                          {hours.isOpen ? `${hours.openTime} - ${hours.closeTime}` : 'Closed'}
                        </span>
                      </div>
                    ))}
                  </div>
                </div>
              )}

              {/* Services */}
              {scrapedData.services && scrapedData.services.length > 0 && (
                <div className="mb-4">
                  <Label className="text-sm text-muted-foreground flex items-center gap-1 mb-2">
                    <Scissors className="h-3 w-3" />
                    Services ({scrapedData.services.length})
                  </Label>
                  <div className="space-y-2 max-h-48 overflow-y-auto">
                    {scrapedData.services.map((service, idx) => (
                      <Card key={idx}>
                        <CardContent className="p-3">
                          <div className="flex justify-between items-start mb-1">
                            <p className="font-medium text-sm">{service.name}</p>
                            <Badge variant="secondary">£{service.price}</Badge>
                          </div>
                          {service.description && (
                            <p className="text-xs text-muted-foreground mb-1">{service.description}</p>
                          )}
                          <p className="text-xs text-muted-foreground">{service.duration} min</p>
                        </CardContent>
                      </Card>
                    ))}
                  </div>
                </div>
              )}
            </div>

            <div className="flex gap-3">
              <Button
                variant="outline"
                onClick={() => {
                  setScrapedData(null);
                  setUrl("");
                }}
                className="flex-1"
              >
                Try Different URL
              </Button>
              <Button
                onClick={handleConfirmImport}
                className="flex-1"
              >
                Confirm & Continue
              </Button>
            </div>
          </div>
        )}

        {!scrapedData && (
          <div className="text-center">
            <Button
              variant="link"
              onClick={handleSkip}
              disabled={isLoading}
            >
              Skip and set up manually
            </Button>
          </div>
        )}
      </div>
    </div>
  );
}
