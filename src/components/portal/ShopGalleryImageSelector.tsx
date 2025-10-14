import { useState, useEffect } from "react";
import { Dialog, DialogContent, DialogHeader, DialogTitle, DialogDescription } from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Button } from "@/components/ui/button";
import { Upload, Check, Camera } from "lucide-react";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import { getShopImageUrl, uploadShopGalleryImage } from "@/lib/portal-queries";

interface ShopGalleryImageSelectorProps {
  open: boolean;
  onOpenChange: (open: boolean) => void;
  shopId: string;
  imageNumber: number;
  shopMembers: any[];
  currentImagePath?: string | null;
  onImageSelected: () => void;
  canEdit: boolean;
}

interface BusinessImage {
  id: string;
  business_id: string;
  path: string;
  business_name: string;
  url: string;
}

export function ShopGalleryImageSelector({
  open,
  onOpenChange,
  shopId,
  imageNumber,
  shopMembers,
  currentImagePath,
  onImageSelected,
  canEdit
}: ShopGalleryImageSelectorProps) {
  const [memberImages, setMemberImages] = useState<BusinessImage[]>([]);
  const [selectedImagePath, setSelectedImagePath] = useState<string | null>(currentImagePath || null);
  const [loading, setLoading] = useState(false);
  const [uploading, setUploading] = useState(false);

  useEffect(() => {
    if (open) {
      loadMemberImages();
      setSelectedImagePath(currentImagePath || null);
    }
  }, [open, shopMembers, currentImagePath]);

  const loadMemberImages = async () => {
    try {
      setLoading(true);
      const businessIds = shopMembers
        .filter(m => m.status === 'approved')
        .map(m => m.businesses?.id)
        .filter(Boolean);

      if (businessIds.length === 0) {
        setMemberImages([]);
        return;
      }

      const { data: images, error } = await supabase
        .from('business_images')
        .select('id, business_id, path')
        .in('business_id', businessIds)
        .order('created_at', { ascending: false });

      if (error) throw error;

      // Get business names and URLs
      const imagesWithDetails = await Promise.all(
        (images || []).map(async (img) => {
          const member = shopMembers.find(m => m.businesses?.id === img.business_id);
          const url = supabase.storage
            .from('business-images')
            .getPublicUrl(img.path).data.publicUrl;

          return {
            ...img,
            business_name: member?.businesses?.name || 'Unknown',
            url
          };
        })
      );

      setMemberImages(imagesWithDetails);
    } catch (error) {
      console.error('Error loading member images:', error);
      toast.error('Failed to load member images');
    } finally {
      setLoading(false);
    }
  };

  const handleUseSelectedImage = async () => {
    if (!selectedImagePath) {
      toast.error('Please select an image');
      return;
    }

    try {
      setLoading(true);
      
      // Copy the selected image from business-images to shop-images
      const response = await fetch(selectedImagePath);
      const blob = await response.blob();
      const file = new File([blob], `shop-gallery-${imageNumber}.jpg`, { type: blob.type });

      await uploadShopGalleryImage(shopId, file, imageNumber);
      
      toast.success('Image added to gallery');
      onImageSelected();
      onOpenChange(false);
    } catch (error) {
      console.error('Error using selected image:', error);
      toast.error('Failed to use selected image');
    } finally {
      setLoading(false);
    }
  };

  const handleUploadNew = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    if (file.size > 5 * 1024 * 1024) {
      toast.error('Image must be smaller than 5MB');
      return;
    }

    try {
      setUploading(true);
      await uploadShopGalleryImage(shopId, file, imageNumber);
      toast.success('Image uploaded successfully');
      onImageSelected();
      onOpenChange(false);
    } catch (error) {
      console.error('Error uploading image:', error);
      toast.error('Failed to upload image');
    } finally {
      setUploading(false);
    }
  };

  if (!canEdit) {
    return null;
  }

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="max-w-4xl max-h-[80vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Select Gallery Image {imageNumber}</DialogTitle>
          <DialogDescription>
            Choose an image from your members' galleries or upload a new one
          </DialogDescription>
        </DialogHeader>

        <Tabs defaultValue="members" className="w-full">
          <TabsList className="grid w-full grid-cols-2">
            <TabsTrigger value="members">Member Images ({memberImages.length})</TabsTrigger>
            <TabsTrigger value="upload">Upload New</TabsTrigger>
          </TabsList>

          <TabsContent value="members" className="space-y-4">
            {loading ? (
              <div className="text-center py-12">
                <div className="animate-spin rounded-full h-12 w-12 border-b-2 border-primary mx-auto mb-4"></div>
                <p className="text-muted-foreground">Loading images...</p>
              </div>
            ) : memberImages.length === 0 ? (
              <div className="text-center py-12">
                <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4 opacity-20" />
                <p className="text-muted-foreground">No images available from members</p>
                <p className="text-sm text-muted-foreground mt-2">
                  Members can upload images to their business profiles
                </p>
              </div>
            ) : (
              <>
                <div className="grid grid-cols-2 md:grid-cols-3 gap-4">
                  {memberImages.map((image) => (
                    <div
                      key={image.id}
                      className={`relative group cursor-pointer rounded-lg overflow-hidden border-2 transition-all ${
                        selectedImagePath === image.url
                          ? 'border-primary ring-2 ring-primary'
                          : 'border-border hover:border-primary/50'
                      }`}
                      onClick={() => setSelectedImagePath(image.url)}
                    >
                      <div className="aspect-video">
                        <img
                          src={image.url}
                          alt={`Image from ${image.business_name}`}
                          className="w-full h-full object-cover"
                        />
                      </div>
                      {selectedImagePath === image.url && (
                        <div className="absolute top-2 right-2 bg-primary text-primary-foreground rounded-full p-1.5">
                          <Check className="w-4 h-4" />
                        </div>
                      )}
                      <div className="absolute bottom-0 left-0 right-0 bg-gradient-to-t from-black/70 to-transparent p-2">
                        <p className="text-white text-xs font-medium truncate">
                          {image.business_name}
                        </p>
                      </div>
                    </div>
                  ))}
                </div>

                <div className="flex justify-end gap-2 pt-4 border-t">
                  <Button variant="outline" onClick={() => onOpenChange(false)}>
                    Cancel
                  </Button>
                  <Button
                    onClick={handleUseSelectedImage}
                    disabled={!selectedImagePath || loading}
                  >
                    {loading ? 'Using Image...' : 'Use Selected Image'}
                  </Button>
                </div>
              </>
            )}
          </TabsContent>

          <TabsContent value="upload" className="space-y-4">
            <div className="border-2 border-dashed border-border rounded-lg p-12 text-center">
              <Camera className="w-12 h-12 text-muted-foreground mx-auto mb-4" />
              <h3 className="font-semibold mb-2">Upload New Image</h3>
              <p className="text-sm text-muted-foreground mb-4">
                Upload a custom image for your shop gallery
              </p>
              <input
                type="file"
                accept="image/*"
                onChange={handleUploadNew}
                disabled={uploading}
                className="hidden"
                id={`upload-new-${imageNumber}`}
              />
              <Button
                type="button"
                onClick={() => document.getElementById(`upload-new-${imageNumber}`)?.click()}
                disabled={uploading}
              >
                <Upload className="w-4 h-4 mr-2" />
                {uploading ? 'Uploading...' : 'Choose File'}
              </Button>
              <p className="text-xs text-muted-foreground mt-4">
                Max 5MB. Recommended: 1200x800px landscape
              </p>
            </div>
          </TabsContent>
        </Tabs>
      </DialogContent>
    </Dialog>
  );
}
