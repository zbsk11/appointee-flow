import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Switch } from "@/components/ui/switch";
import { ShieldCheck, Image, FileEdit } from "lucide-react";

interface PermissionsModalProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  businessName: string;
  permissions: {
    can_edit_logo: boolean;
    can_edit_images: boolean;
    can_edit_details: boolean;
  };
  onPermissionChange: (permission: string, value: boolean) => void;
}

export function PermissionsModal({
  open,
  onOpenChange,
  businessName,
  permissions,
  onPermissionChange
}: PermissionsModalProps) {
  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-[500px]">
        <DialogHeader>
          <DialogTitle className="flex items-center gap-2">
            <ShieldCheck className="h-5 w-5 text-primary" />
            Member Permissions
          </DialogTitle>
          <DialogDescription>
            Manage what {businessName} can edit in your shop
          </DialogDescription>
        </DialogHeader>
        <div className="space-y-6 py-4">
          <div className="space-y-4">
            <div className="flex items-start justify-between gap-4 p-4 border rounded-lg">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-4 w-4 text-muted-foreground" />
                  <Label className="text-base font-medium cursor-pointer">Edit Logo</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Allows this member to upload and change the shop's logo image
                </p>
              </div>
              <Switch
                checked={permissions.can_edit_logo}
                onCheckedChange={(checked) => onPermissionChange('can_edit_logo', checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-4 border rounded-lg">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <Image className="h-4 w-4 text-muted-foreground" />
                  <Label className="text-base font-medium cursor-pointer">Edit Images</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Allows this member to upload and modify the shop's cover image and gallery photos
                </p>
              </div>
              <Switch
                checked={permissions.can_edit_images}
                onCheckedChange={(checked) => onPermissionChange('can_edit_images', checked)}
              />
            </div>

            <div className="flex items-start justify-between gap-4 p-4 border rounded-lg">
              <div className="flex-1 space-y-1">
                <div className="flex items-center gap-2">
                  <FileEdit className="h-4 w-4 text-muted-foreground" />
                  <Label className="text-base font-medium cursor-pointer">Edit Details</Label>
                </div>
                <p className="text-sm text-muted-foreground">
                  Allows this member to edit the shop's name, address, and other business details
                </p>
              </div>
              <Switch
                checked={permissions.can_edit_details}
                onCheckedChange={(checked) => onPermissionChange('can_edit_details', checked)}
              />
            </div>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
