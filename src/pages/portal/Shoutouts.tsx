import { useState, useEffect } from "react";
import PortalLayout from "@/components/portal/PortalLayout";
import { Card, CardContent, CardDescription, CardHeader, CardTitle } from "@/components/ui/card";
import { Button } from "@/components/ui/button";
import { UnsavedChangesPopup } from "@/components/ui/unsaved-changes-popup";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";
import { Switch } from "@/components/ui/switch";
import { Slider } from "@/components/ui/slider";
import { useToast } from "@/hooks/use-toast";
import { supabase } from "@/integrations/supabase/client";
import { getUserBusiness } from "@/lib/portal-queries";
import { format } from "date-fns";
import { Loader2, Calendar, Bell } from "lucide-react";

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
    forceWaitTimer: true,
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
    forceWaitTimer: true,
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
          forceWaitTimer: (data as any).force_wait_timer ?? true,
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
        force_wait_timer: shoutout.forceWaitTimer,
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
      <div className="p-4 md:p-6 lg:p-8 space-y-4 md:space-y-6 max-w-7xl mx-auto">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl md:text-3xl font-bold text-brand-primary">
              Shoutouts
            </h1>
            <p className="text-xs md:text-sm text-muted-foreground">
              Create time-sensitive announcements for your customers
            </p>
          </div>
        </div>

        <Card className="bg-gradient-to-br from-purple-50/50 to-pink-50/50 dark:from-purple-950/10 dark:to-pink-950/10 border-purple-100 dark:border-purple-900/30">
          <CardHeader className="px-4 md:px-6 pb-3">
            <CardTitle className="flex items-center space-x-2 text-base md:text-lg">
              <Bell className="w-4 h-4 md:w-5 md:h-5 text-purple-600 dark:text-purple-400" />
              <span>Shoutout Configuration</span>
            </CardTitle>
          </CardHeader>
          <CardContent className="space-y-4 md:space-y-6 px-4 md:px-6">
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
              <div className="space-y-2">
                <Label htmlFor="title" className="text-xs md:text-sm font-medium">Title</Label>
                <Input
                  id="title"
                  placeholder="e.g., Holiday Hours, Important Update"
                  value={shoutout.title}
                  onChange={(e) =>
                    setShoutout({ ...shoutout, title: e.target.value })
                  }
                  className="h-9"
                />
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  A catchy title for your announcement
                </p>
              </div>

              <div className="space-y-2">
                <Label htmlFor="displayDuration" className="text-xs md:text-sm font-medium">Display Duration: {shoutout.displayDuration} seconds</Label>
                <Slider
                  value={[shoutout.displayDuration]}
                  onValueChange={([value]) =>
                    setShoutout({ ...shoutout, displayDuration: value })
                  }
                  min={5}
                  max={15}
                  step={1}
                  className="py-2"
                />
                <p className="text-[10px] md:text-xs text-muted-foreground">
                  How long the timer runs before customers can close the message
                </p>
              </div>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message" className="text-xs md:text-sm font-medium">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your announcement message..."
                value={shoutout.message}
                onChange={(e) =>
                  setShoutout({ ...shoutout, message: e.target.value })
                }
                rows={4}
                className="text-xs md:text-sm resize-none"
              />
              <p className="text-[10px] md:text-xs text-muted-foreground">
                This message will be displayed to customers visiting your business page
              </p>
            </div>

            <Card className="bg-gradient-to-br from-blue-50/30 to-indigo-50/30 dark:from-blue-950/5 dark:to-indigo-950/5 border-blue-100/50 dark:border-blue-900/20">
              <CardContent className="pt-4 px-4">
                <div className="grid grid-cols-1 md:grid-cols-2 gap-4 md:gap-6">
                  <div className="space-y-2">
                    <Label htmlFor="startTime" className="flex items-center gap-2 text-xs md:text-sm font-medium">
                      <Calendar className="h-3 h-3 md:h-4 md:w-4 text-blue-600 dark:text-blue-400" />
                      Start Time
                    </Label>
                    <Input
                      id="startTime"
                      type="datetime-local"
                      value={shoutout.startTime}
                      onChange={(e) =>
                        setShoutout({ ...shoutout, startTime: e.target.value })
                      }
                      className="h-9"
                    />
                  </div>

                  <div className="space-y-2">
                    <Label htmlFor="endTime" className="flex items-center gap-2 text-xs md:text-sm font-medium">
                      <Calendar className="h-3 h-3 md:h-4 md:w-4 text-blue-600 dark:text-blue-400" />
                      End Time
                    </Label>
                    <Input
                      id="endTime"
                      type="datetime-local"
                      value={shoutout.endTime}
                      onChange={(e) =>
                        setShoutout({ ...shoutout, endTime: e.target.value })
                      }
                      className="h-9"
                    />
                  </div>
                </div>
              </CardContent>
            </Card>


            <Card className="bg-gradient-to-br from-emerald-50/30 to-teal-50/30 dark:from-emerald-950/5 dark:to-teal-950/5 border-emerald-100/50 dark:border-emerald-900/20">
              <CardContent className="pt-4 px-4 space-y-3 md:space-y-4">
                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <Label htmlFor="enabled" className="text-xs md:text-sm font-medium">Enable Shoutout</Label>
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
                    <Label htmlFor="showReplayButton" className="text-xs md:text-sm font-medium">Show Replay Button</Label>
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
                    <Label htmlFor="autoOpenEveryVisit" className="text-xs md:text-sm font-medium">Auto-open Every Visit</Label>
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

                <div className="flex items-center justify-between gap-4">
                  <div className="space-y-0.5 flex-1 min-w-0">
                    <Label htmlFor="forceWaitTimer" className="text-xs md:text-sm font-medium">Require Full Timer</Label>
                    <p className="text-[10px] md:text-xs text-muted-foreground">
                      Customers must wait for the timer to finish before they can close the message
                    </p>
                  </div>
                  <Switch
                    id="forceWaitTimer"
                    checked={shoutout.forceWaitTimer}
                    onCheckedChange={(checked) =>
                      setShoutout({ ...shoutout, forceWaitTimer: checked })
                    }
                  />
                </div>
              </CardContent>
            </Card>
          </CardContent>
        </Card>
      </div>

      {/* Save Changes Dialog - Floating */}
      {showSaveDialog && (
        <UnsavedChangesPopup
          onSave={handleSave}
          onDiscard={handleDiscardChanges}
          saving={saving}
        />
      )}
    </>
  );
}
