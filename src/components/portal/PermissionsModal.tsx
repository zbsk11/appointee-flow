import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ShieldCheck, Image, FileEdit, ChevronLeft, Save } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Avatar, AvatarImage, AvatarFallback } from "@/components/ui/avatar";
import { useNavigate } from "react-router-dom";
import { useState } from "react";
import { toast } from "sonner";

interface PermissionsModalProps {
  businessName: string;
  businessEmail: string;
  businessLogo?: string;
  permissions: {
    can_edit_logo: boolean;
    can_edit_images: boolean;
    can_edit_details: boolean;
  };
  onPermissionChange: (permission: string, value: boolean) => void;
}

export function PermissionsModal({
  businessName,
  businessEmail,
  businessLogo,
  permissions,
  onPermissionChange
}: PermissionsModalProps) {
  const navigate = useNavigate();
  const [showSaveDialog, setShowSaveDialog] = useState(false);
  const [saving, setSaving] = useState(false);
  const [pendingChanges, setPendingChanges] = useState<Record<string, boolean>>(permissions);

  const handlePermissionChange = (permission: string, value: boolean) => {
    setPendingChanges(prev => ({ ...prev, [permission]: value }));
    setShowSaveDialog(true);
  };

  const handleSave = async () => {
    setSaving(true);
    try {
      await onPermissionChange(Object.entries(pendingChanges).filter(
        ([key, value]) => value !== permissions[key as keyof typeof permissions]
      )[0][0], pendingChanges[Object.keys(pendingChanges)[0]]);
      toast.success("Permissions updated");
      setShowSaveDialog(false);
    } catch (error) {
      toast.error("Failed to update permissions");
      // Revert changes
      setPendingChanges(permissions);
    } finally {
      setSaving(false);
    }
  };

  const handleCancel = () => {
    setPendingChanges(permissions);
    setShowSaveDialog(false);
  };

  return (
    <div className="min-h-screen bg-background">
      {/* Header */}
      <div className="sticky top-0 z-40 bg-background/95 backdrop-blur supports-[backdrop-filter]:bg-background/60 border-b">
        <div className="container flex h-14 max-w-screen-2xl items-center">
          <Button
            variant="ghost"
            size="sm"
            className="mr-2 px-2"
            onClick={() => navigate(-1)}
          >
            <ChevronLeft className="h-5 w-5" />
          </Button>
          <div className="flex-1">
            <h1 className="text-sm font-semibold">Member Permissions</h1>
          </div>
        </div>
      </div>

      <div className="container max-w-screen-2xl py-6 space-y-8">
        {/* Member Info */}
        <div className="flex items-center gap-4 p-4 bg-card rounded-lg border">
          <Avatar className="h-12 w-12">
            {businessLogo ? (
              <AvatarImage src={businessLogo} alt={businessName} />
            ) : (
              <AvatarFallback className="bg-primary/10 text-primary">
                {businessName.charAt(0)}
              </AvatarFallback>
            )}
          </Avatar>
          <div className="flex-1 min-w-0">
            <h2 className="text-base font-medium truncate">{businessName}</h2>
            <p className="text-sm text-muted-foreground truncate">{businessEmail}</p>
          </div>
        </div>
        {/* Permissions */}
        <div className="space-y-4">
          <div className="flex items-start justify-between gap-4 p-4 border rounded-xl bg-card hover:bg-accent/50 transition-colors">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <ShieldCheck className="h-4 w-4 text-primary" />
                </div>
                <Label className="text-sm font-medium cursor-pointer">Edit Logo</Label>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                Allows this member to upload and change the shop's logo image
              </p>
            </div>
            <Switch
              checked={pendingChanges.can_edit_logo}
              onCheckedChange={(checked) => handlePermissionChange('can_edit_logo', checked)}
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-4 border rounded-xl bg-card hover:bg-accent/50 transition-colors">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <Image className="h-4 w-4 text-primary" />
                </div>
                <Label className="text-sm font-medium cursor-pointer">Edit Images</Label>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                Allows this member to upload and modify the shop's cover image and gallery photos
              </p>
            </div>
            <Switch
              checked={pendingChanges.can_edit_images}
              onCheckedChange={(checked) => handlePermissionChange('can_edit_images', checked)}
            />
          </div>

          <div className="flex items-start justify-between gap-4 p-4 border rounded-xl bg-card hover:bg-accent/50 transition-colors">
            <div className="flex-1 space-y-1.5">
              <div className="flex items-center gap-2">
                <div className="p-1.5 bg-primary/10 rounded-md">
                  <FileEdit className="h-4 w-4 text-primary" />
                </div>
                <Label className="text-sm font-medium cursor-pointer">Edit Details</Label>
              </div>
              <p className="text-[13px] text-muted-foreground leading-relaxed">
                Allows this member to edit the shop's name, address, and other business details
              </p>
            </div>
            <Switch
              checked={pendingChanges.can_edit_details}
              onCheckedChange={(checked) => handlePermissionChange('can_edit_details', checked)}
            />
          </div>
        </div>
      </div>

      {/* Save Changes Dialog - Floating */}
      {showSaveDialog && (
        <div className="fixed bottom-6 left-1/2 -translate-x-1/2 z-50 w-full max-w-lg px-4">
          <div className="bg-white dark:bg-gray-800 rounded-lg shadow-xl border border-gray-200 dark:border-gray-700 p-3 animate-in slide-in-from-bottom-5">
            <div className="flex items-center justify-between gap-6">
              <div className="flex-1 min-w-0">
                <h3 className="text-gray-900 dark:text-white font-semibold text-sm whitespace-nowrap">Save Changes?</h3>
                <p className="text-gray-600 dark:text-gray-400 text-xs whitespace-nowrap">Update permissions for {businessName}</p>
              </div>
              <div className="flex gap-2 flex-shrink-0">
                <Button
                  variant="ghost"
                  onClick={handleCancel}
                  disabled={saving}
                  className="text-red-500 hover:text-red-600 hover:bg-red-50 dark:hover:bg-red-950/20 border border-red-300 dark:border-red-800 text-sm h-8 px-3 whitespace-nowrap"
                >
                  Cancel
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
    </div>
  );
}