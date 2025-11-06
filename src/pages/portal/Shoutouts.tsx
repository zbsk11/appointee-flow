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
import { Loader2, MessageSquare, Calendar } from "lucide-react";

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

  useEffect(() => {
    loadShoutout();
  }, []);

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
        setShoutout({
          id: data.id,
          title: data.title || "",
          message: data.message,
          enabled: data.enabled,
          startTime: data.start_time ? format(new Date(data.start_time), "yyyy-MM-dd'T'HH:mm") : "",
          endTime: data.end_time ? format(new Date(data.end_time), "yyyy-MM-dd'T'HH:mm") : "",
          displayDuration: data.display_duration_seconds,
          showReplayButton: data.show_replay_button,
          autoOpenEveryVisit: data.auto_open_every_visit,
        });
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

  if (loading) {
    return (
      <div className="flex items-center justify-center h-64">
        <Loader2 className="h-8 w-8 animate-spin text-primary" />
      </div>
    );
  }

  return (
    <>
      <div className="p-3 md:p-6 space-y-6 max-w-7xl mx-auto">
        <div>
          <h1 className="text-3xl font-bold text-foreground flex items-center gap-2">
            <MessageSquare className="h-8 w-8" />
            Shoutouts
          </h1>
          <p className="text-muted-foreground mt-2">
            Create time-sensitive announcements for your customers
          </p>
        </div>

        <Card>
          <CardHeader>
            <CardTitle>Shoutout Configuration</CardTitle>
            <CardDescription>
              Set up an auto-opening announcement message for your business page
            </CardDescription>
          </CardHeader>
          <CardContent className="space-y-6">
            <div className="space-y-2">
              <Label htmlFor="title">Title</Label>
              <Input
                id="title"
                placeholder="e.g., Holiday Hours, Important Update"
                value={shoutout.title}
                onChange={(e) =>
                  setShoutout({ ...shoutout, title: e.target.value })
                }
              />
              <p className="text-sm text-muted-foreground">
                A catchy title for your announcement
              </p>
            </div>

            <div className="space-y-2">
              <Label htmlFor="message">Message</Label>
              <Textarea
                id="message"
                placeholder="Enter your announcement message..."
                value={shoutout.message}
                onChange={(e) =>
                  setShoutout({ ...shoutout, message: e.target.value })
                }
                rows={4}
              />
              <p className="text-sm text-muted-foreground">
                This message will be displayed to customers visiting your business page
              </p>
            </div>

            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <div className="space-y-2">
                <Label htmlFor="startTime" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  Start Time
                </Label>
                <Input
                  id="startTime"
                  type="datetime-local"
                  value={shoutout.startTime}
                  onChange={(e) =>
                    setShoutout({ ...shoutout, startTime: e.target.value })
                  }
                />
              </div>

              <div className="space-y-2">
                <Label htmlFor="endTime" className="flex items-center gap-2">
                  <Calendar className="h-4 w-4" />
                  End Time
                </Label>
                <Input
                  id="endTime"
                  type="datetime-local"
                  value={shoutout.endTime}
                  onChange={(e) =>
                    setShoutout({ ...shoutout, endTime: e.target.value })
                  }
                />
              </div>
            </div>

            <div className="space-y-4">
              <Label>Display Duration: {shoutout.displayDuration} seconds</Label>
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
              <p className="text-sm text-muted-foreground">
                How long the timer runs before customers can close the message
              </p>
            </div>

            <div className="space-y-4 border-t pt-4">
              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="enabled">Enable Shoutout</Label>
                  <p className="text-sm text-muted-foreground">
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

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="showReplayButton">Show Replay Button</Label>
                  <p className="text-sm text-muted-foreground">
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

              <div className="flex items-center justify-between">
                <div className="space-y-0.5">
                  <Label htmlFor="autoOpenEveryVisit">Auto-open Every Visit</Label>
                  <p className="text-sm text-muted-foreground">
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

            <Button onClick={handleSave} disabled={saving} className="w-full">
              {saving && <Loader2 className="mr-2 h-4 w-4 animate-spin" />}
              Save Shoutout
            </Button>
          </CardContent>
        </Card>
      </div>
    </>
  );
}
