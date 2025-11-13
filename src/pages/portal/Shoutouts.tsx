import { useState, useEffect } from "react";
import PortalLayout from "@/components/portal/PortalLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getUserBusiness } from "@/lib/portal-queries";
import { format } from "date-fns";
import { Loader2, Calendar, X, Save } from "lucide-react";

export default function Shoutouts() {
  const { toast } = useToast();
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [businessId, setBusinessId] = useState<string | null>(null);
  const [shoutout, setShoutout] = useState({
    id: null as string | null,
    title: "",
    message: "",
    enabled: false,
    startTime: "",
    endTime: "",
    displayDuration: 10,
    showReplayButton: true,
    autoOpenEveryVisit: false,
  });
  
  const [originalShoutout, setOriginalShoutout] = useState({
    id: null as string | null,
    title: "",
    message: "",
    enabled: false,
    startTime: "",
    endTime: "",
    displayDuration: 10,
    showReplayButton: true,
    autoOpenEveryVisit: false,
  });

  const [hasUnsavedChanges, setHasUnsavedChanges] = useState(false);
  const [showSaveDialog, setShowSaveDialog] = useState(false);

  useEffect(() => {
    loadShoutout();
  }, []);

  // Detect unsaved changes
  useEffect(() => {
    const hasChanges = JSON.stringify(shoutout) !== JSON.stringify(originalShoutout);
    setHasUnsavedChanges(hasChanges);
    setShowSaveDialog(hasChanges);
  }, [shoutout, originalShoutout]);

  const loadShoutout = async () => {
    try {
      setLoading(true);
      const { business } = await getUserBusiness();
      setBusinessId(business.id);

      const { data, error } = await supabase
        .from("shoutouts")
        .select("*")
        .eq("business_id", business.id)
        .order("created_at", { ascending: false })
        .limit(1)
        .maybeSingle();

      if (error) throw error;

      if (data) {
        const loadedShoutout = {
          id: data.id,
          title: data.title || "",
          message: data.message,
          enabled: data.enabled,
          startTime: data.start_time ? format(new Date(data.start_time), "yyyy-MM-dd'T'HH:mm") : "",
          endTime: data.end_time ? format(new Date(data.end_time), "yyyy-MM-dd'T'HH:mm") : "",
          displayDuration: data.display_duration_seconds,
          showReplayButton: data.show_replay_button,
          autoOpenEveryVisit: data.auto_open_every_visit,
        };
        setShoutout(loadedShoutout);
        setOriginalShoutout(loadedShoutout);
      }
    } catch (error: any) {
      console.error("Error loading shoutout:", error);
      toast({
        title: "Error",
        description: "Failed to load shoutout settings",
        variant: "destructive",
      });
    } finally {
      setLoading(false);
    }
  };

  const handleSave = async () => {
    if (!businessId) return;

    if (!shoutout.title.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a title",
        variant: "destructive",
      });
      return;
    }

    if (!shoutout.message.trim()) {
      toast({
        title: "Validation Error",
        description: "Please enter a message",
        variant: "destructive",
      });
      return;
    }

    if (!shoutout.startTime || !shoutout.endTime) {
      toast({
        title: "Validation Error",
        description: "Please set both start and end times",
        variant: "destructive",
      });
      return;
    }

    if (new Date(shoutout.startTime) >= new Date(shoutout.endTime)) {
      toast({
        title: "Validation Error",
        description: "End time must be after start time",
        variant: "destructive",
      });
      return;
    }

    try {
      setSaving(true);

      const shoutoutData = {
        business_id: businessId,
        title: shoutout.title,
        message: shoutout.message,
        enabled: shoutout.enabled,
        start_time: new Date(shoutout.startTime).toISOString(),
        end_time: new Date(shoutout.endTime).toISOString(),
        display_duration_seconds: shoutout.displayDuration,
        show_replay_button: shoutout.showReplayButton,
        auto_open_every_visit: shoutout.autoOpenEveryVisit,
      };

      if (shoutout.id) {
        const { error } = await supabase
          .from("shoutouts")
          .update(shoutoutData)
          .eq("id", shoutout.id);

        if (error) throw error;
      } else {
        const { data, error } = await supabase
          .from("shoutouts")
          .insert(shoutoutData)
          .select()
          .single();

        if (error) throw error;
        setShoutout((prev) => ({ ...prev, id: data.id }));
      }

      toast({
        title: "Success",
        description: "Shoutout saved successfully",
      });
      
      setOriginalShoutout(shoutout);
      setShowSaveDialog(false);
    } catch (error: any) {
      console.error("Error saving shoutout:", error);
      toast({
        title: "Error",
        description: error.message || "Failed to save shoutout",
        variant: "destructive",
      });
    } finally {
      setSaving(false);
    }
  };

  const handleDiscardChanges = () => {
    setShoutout(originalShoutout);
    setShowSaveDialog(false);
    toast({
      title: "Changes discarded",
      description: "Your changes have been discarded",
    });
  };

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="p-4 md:p-6 space-y-4 md:space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="text-2xl md:text-3xl font-bold text-foreground">
            Shoutouts
          </h1>
          <p className="text-xs md:text-sm text-muted-foreground mt-1 md:mt-2">
            Create time-sensitive announcements for your customers
          </p>
        </div>

        <Card className="border border-border rounded-xl shadow-sm">
          <CardHeader className="pb-3 px-4 md:px-6">
            <CardTitle className="text-base md:text-lg">Shoutout Configuration</CardTitle>
            <CardDescription className="text-xs md:text-sm">
              Set up an auto-opening announcement message for your business page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
            <div className="space-y-2">
              <Label htmlFor="title" className="text-xs md:text-sm">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Holiday Hours, Important Update"
                value={shoutout.title}
                onChange={(e) =>
                  setShoutout({ ...shoutout, title: e.target.value })
                }
                className="h-9 md:h-10"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground">
                A catchy title for your announcement
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-xs md:text-sm">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your announcement message..."
                value={shoutout.message}
                onChange={(e) =>
                  setShoutout({ ...shoutout, message: e.target.value })
                }
                rows={4}
                className="text-xs md:text-sm"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground">
                This message will be displayed to customers visiting your business page
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="flex items-center gap-2 text-xs md:text-sm">
                  <Calendar className="h-3 h-3 md:h-4 md:w-4" />
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={shoutout.startTime}
                  onChange={(e) =>
                    setShoutout({ ...shoutout, startTime: e.target.value })
                  }
                  className="h-9 md:h-10"
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="flex items-center gap-2 text-xs md:text-sm">
                  <Calendar className="h-3 h-3 md:h-4 md:w-4" />
                  End Time
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={shoutout.endTime}
                  onChange={(e) =>
                    setShoutout({ ...shoutout, endTime: e.target.value })
                  }
                  className="h-9 md:h-10"
                />
              </div>
            </div>

            <div className="space-y-3 md:space-y-4">
              <Label className="text-xs md:text-sm">Display Duration: {shoutout.displayDuration} seconds</Label>
              <Slider
                value={[shoutout.displayDuration]}
                onValueChange={([value]) =>
                  setShoutout({ ...shoutout, displayDuration: value })
                }
                min={5}
                max={15}
                step={1}
                className="w-full"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground">
                How long the timer runs before customers can close the message
              </p>
            </div>

            <div className="space-y-3 md:space-y-4 border-t pt-3 md:pt-4">
              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5 flex-1 min-w-0">
                  <Label htmlFor="enabled" className="text-xs md:text-sm">Enable Shoutout</Label>
                  <p className="text-[10px] md:text-xs text-muted-foreground">
                    Turn on to display the message during the active window
                  </p>
                </div>
                <Switch
                  id="enabled"
                  checked={shoutout.enabled}
                  onCheckedChange={(checked) =>
                    setShoutout({ ...shoutout, enabled: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5 flex-1 min-w-0">
                  <Label htmlFor="showReplayButton" className="text-xs md:text-sm">Show Replay Button</Label>
                  <p className="text-[10px] md:text-xs text-muted-foreground">
                    Allow customers to replay the message after closing it
                  </p>
                </div>
                <Switch
                  id="showReplayButton"
                  checked={shoutout.showReplayButton}
                  onCheckedChange={(checked) =>
                    setShoutout({ ...shoutout, showReplayButton: checked })
                  }
                />
              </div>

              <div className="flex items-center justify-between gap-4">
                <div className="space-y-0.5 flex-1 min-w-0">
                  <Label htmlFor="autoOpenEveryVisit" className="text-xs md:text-sm">Auto-open Every Visit</Label>
                  <p className="text-[10px] md:text-xs text-muted-foreground">
                    Show the message each time a customer visits (instead of just once per session)
                  </p>
                </div>
                <Switch
                  id="autoOpenEveryVisit"
                  checked={shoutout.autoOpenEveryVisit}
                  onCheckedChange={(checked) =>
                    setShoutout({ ...shoutout, autoOpenEveryVisit: checked })
                  }
                />
              </div>
            </div>
          </CardContent>
        </Card>
      </div>

      {/* Save Changes Dialog - Floating */}
      {showSaveDialog && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-3 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-900 dark:text-white font-semibold text-sm whitespace-nowrap">You have unsaved changes</h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">Save your changes</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  onClick={handleDiscardChanges}
                  disabled={saving}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 text-sm h-8 px-3 whitespace-nowrap"
                >
                  <X className="w-4 h-4 mr-1" />
                  Discard
                </Button>
                <Button
                  onClick={handleSave}
                  disabled={saving}
                  className="bg-blue-500 hover:bg-blue-600 text-white text-sm h-8 px-3 whitespace-nowrap"
                >
                  <Save className="w-4 h-4 mr-1" />
                  {saving ? "Saving..." : "Save"}
                </Button>
              </div>
            </div>
          </div>
        </div>
      )}
    </>
  );
}
