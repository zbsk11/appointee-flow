import { useState, useEffect, useRef } from "react";
import { Image, Upload, Trash2, X, Loader2 } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import { supabase } from "@/integrations/supabase/client";
import { toast } from "sonner";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
} from "@/components/ui/alert-dialog";

interface BusinessImageManagerProps {
  businessId: string;
  logoPath: string | null;
  logoUrl: string | null;
  coverImagePath: string | null;
  onUpdate: () => void;
}

const STORAGE_URL = "https://ucmbfzvvhpvffvpnjwxv.supabase.co/storage/v1/object/public/business-images";

export function BusinessImageManager({ 
  businessId, 
  logoPath, 
  logoUrl,
  coverImagePath,
  onUpdate 
}: BusinessImageManagerProps) {
  const [galleryImages, setGalleryImages] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState<string | null>(null);
  const [deleteTarget, setDeleteTarget] = useState<{ type: string; id?: string; path?: string } | null>(null);
  
  const logoInputRef = useRef<HTMLInputElement>(null);
  const coverInputRef = useRef<HTMLInputElement>(null);
  const galleryInputRef = useRef<HTMLInputElement>(null);

  const loadGalleryImages = async () => {
    try {
      const { data, error } = await supabase
        .from('business_images')
        .select('*')
        .eq('business_id', businessId)
        .order('created_at', { ascending: false });
      
      if (error) throw error;
      setGalleryImages(data || []);
    } catch (error) {
      console.error('Error loading gallery:', error);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    loadGalleryImages();
  }, [businessId]);

  const uploadFile = async (file: File, folder: string): Promise<string> => {
    const fileExt = file.name.split('.').pop();
    const fileName = `${businessId}/${folder}/${Date.now()}.${fileExt}`;
    
    const { error } = await supabase.storage
      .from('business-images')
      .upload(fileName, file, { upsert: true });
    
    if (error) throw error;
    return fileName;
  };

  const handleLogoUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading('logo');
    try {
      // Delete old logo if exists
      if (logoPath) {
        await supabase.storage.from('business-images').remove([logoPath]);
      }

      const newPath = await uploadFile(file, 'logo');
      
      const { error } = await supabase
        .from('businesses')
        .update({ 
          logo_path: newPath,
          logo_url: `${STORAGE_URL}/${newPath}`
        })
        .eq('id', businessId);
      
      if (error) throw error;
      toast.success('Logo updated successfully');
      onUpdate();
    } catch (error) {
      console.error('Error uploading logo:', error);
      toast.error('Failed to upload logo');
    } finally {
      setUploading(null);
    }
  };

  const handleCoverUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading('cover');
    try {
      // Delete old cover if exists
      if (coverImagePath) {
        await supabase.storage.from('business-images').remove([coverImagePath]);
      }

      const newPath = await uploadFile(file, 'cover');
      
      const { error } = await supabase
        .from('businesses')
        .update({ 
          cover_image_path: newPath,
          cover_image_url: `${STORAGE_URL}/${newPath}`
        })
        .eq('id', businessId);
      
      if (error) throw error;
      toast.success('Cover image updated successfully');
      onUpdate();
    } catch (error) {
      console.error('Error uploading cover:', error);
      toast.error('Failed to upload cover image');
    } finally {
      setUploading(null);
    }
  };

  const handleGalleryUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;

    setUploading('gallery');
    try {
      const newPath = await uploadFile(file, 'gallery');
      
      const { error } = await supabase
        .from('business_images')
        .insert({
          business_id: businessId,
          path: newPath
        });
      
      if (error) throw error;
      toast.success('Gallery image added');
      loadGalleryImages();
    } catch (error) {
      console.error('Error uploading gallery image:', error);
      toast.error('Failed to upload gallery image');
    } finally {
      setUploading(null);
    }
  };

  const handleDelete = async () => {
    if (!deleteTarget) return;

    try {
      if (deleteTarget.type === 'logo') {
        if (logoPath) {
          await supabase.storage.from('business-images').remove([logoPath]);
        }
        await supabase
          .from('businesses')
          .update({ logo_path: null, logo_url: null })
          .eq('id', businessId);
        toast.success('Logo removed');
      } else if (deleteTarget.type === 'cover') {
        if (coverImagePath) {
          await supabase.storage.from('business-images').remove([coverImagePath]);
        }
        await supabase
          .from('businesses')
          .update({ cover_image_path: null, cover_image_url: null })
          .eq('id', businessId);
        toast.success('Cover image removed');
      } else if (deleteTarget.type === 'gallery' && deleteTarget.id && deleteTarget.path) {
        await supabase.storage.from('business-images').remove([deleteTarget.path]);
        await supabase
          .from('business_images')
          .delete()
          .eq('id', deleteTarget.id);
        toast.success('Gallery image removed');
        loadGalleryImages();
      }
      
      onUpdate();
    } catch (error) {
      console.error('Error deleting image:', error);
      toast.error('Failed to delete image');
    } finally {
      setDeleteTarget(null);
    }
  };

  const getImageUrl = (path: string | null) => {
    if (!path) return null;
    return `${STORAGE_URL}/${path}`;
  };

  return (
    <div className="space-y-6">
      {/* Logo */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Logo</Label>
        <div className="flex items-start gap-4">
          <div className="w-24 h-24 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center overflow-hidden bg-muted">
            {logoPath || logoUrl ? (
              <img 
                src={getImageUrl(logoPath) || logoUrl || ''} 
                alt="Logo" 
                className="w-full h-full object-cover"
              />
            ) : (
              <Image className="w-8 h-8 text-muted-foreground" />
            )}
          </div>
          <div className="flex flex-col gap-2">
            <input
              ref={logoInputRef}
              type="file"
              accept="image/*"
              onChange={handleLogoUpload}
              className="hidden"
            />
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => logoInputRef.current?.click()}
              disabled={!!uploading}
            >
              {uploading === 'logo' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {logoPath ? 'Change' : 'Upload'}
            </Button>
            {(logoPath || logoUrl) && (
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-destructive"
                onClick={() => setDeleteTarget({ type: 'logo' })}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Cover Image */}
      <div className="space-y-3">
        <Label className="text-base font-medium">Cover Image</Label>
        <div className="space-y-3">
          <div className="w-full h-32 rounded-lg border-2 border-dashed border-muted-foreground/30 flex items-center justify-center overflow-hidden bg-muted">
            {coverImagePath ? (
              <img 
                src={getImageUrl(coverImagePath) || ''} 
                alt="Cover" 
                className="w-full h-full object-cover"
              />
            ) : (
              <div className="text-center text-muted-foreground">
                <Image className="w-8 h-8 mx-auto mb-2" />
                <span className="text-sm">No cover image</span>
              </div>
            )}
          </div>
          <div className="flex gap-2">
            <input
              ref={coverInputRef}
              type="file"
              accept="image/*"
              onChange={handleCoverUpload}
              className="hidden"
            />
            <Button 
              size="sm" 
              variant="outline"
              onClick={() => coverInputRef.current?.click()}
              disabled={!!uploading}
            >
              {uploading === 'cover' ? (
                <Loader2 className="w-4 h-4 mr-2 animate-spin" />
              ) : (
                <Upload className="w-4 h-4 mr-2" />
              )}
              {coverImagePath ? 'Change Cover' : 'Upload Cover'}
            </Button>
            {coverImagePath && (
              <Button 
                size="sm" 
                variant="ghost" 
                className="text-destructive"
                onClick={() => setDeleteTarget({ type: 'cover' })}
              >
                <Trash2 className="w-4 h-4 mr-2" />
                Remove
              </Button>
            )}
          </div>
        </div>
      </div>

      {/* Gallery Images */}
      <div className="space-y-3">
        <div className="flex items-center justify-between">
          <Label className="text-base font-medium">Gallery Images</Label>
          <input
            ref={galleryInputRef}
            type="file"
            accept="image/*"
            onChange={handleGalleryUpload}
            className="hidden"
          />
          <Button 
            size="sm" 
            variant="outline"
            onClick={() => galleryInputRef.current?.click()}
            disabled={!!uploading}
          >
            {uploading === 'gallery' ? (
              <Loader2 className="w-4 h-4 mr-2 animate-spin" />
            ) : (
              <Upload className="w-4 h-4 mr-2" />
            )}
            Add Image
          </Button>
        </div>
        
        {loading ? (
          <div className="grid grid-cols-3 gap-3">
            {[1, 2, 3].map(i => (
              <div key={i} className="aspect-square bg-muted animate-pulse rounded-lg" />
            ))}
          </div>
        ) : galleryImages.length > 0 ? (
          <div className="grid grid-cols-3 gap-3">
            {galleryImages.map((img) => (
              <div key={img.id} className="relative aspect-square rounded-lg overflow-hidden group">
                <img 
                  src={getImageUrl(img.path)} 
                  alt="Gallery" 
                  className="w-full h-full object-cover"
                />
                <button
                  onClick={() => setDeleteTarget({ type: 'gallery', id: img.id, path: img.path })}
                  className="absolute top-2 right-2 p-1.5 bg-destructive text-destructive-foreground rounded-full opacity-0 group-hover:opacity-100 transition-opacity"
                >
                  <X className="w-3 h-3" />
                </button>
              </div>
            ))}
          </div>
        ) : (
          <div className="text-center py-8 text-muted-foreground border-2 border-dashed rounded-lg">
            <Image className="w-8 h-8 mx-auto mb-2 opacity-50" />
            <p className="text-sm">No gallery images</p>
          </div>
        )}
      </div>

      {/* Delete Confirmation */}
      <AlertDialog open={!!deleteTarget} onOpenChange={() => setDeleteTarget(null)}>
        <AlertDialogContent>
          <AlertDialogHeader>
            <AlertDialogTitle>Delete Image</AlertDialogTitle>
            <AlertDialogDescription>
              Are you sure you want to delete this image? This action cannot be undone.
            </AlertDialogDescription>
          </AlertDialogHeader>
          <AlertDialogFooter>
            <AlertDialogCancel>Cancel</AlertDialogCancel>
            <AlertDialogAction onClick={handleDelete} className="bg-destructive text-destructive-foreground">
              Delete
            </AlertDialogAction>
          </AlertDialogFooter>
        </AlertDialogContent>
      </AlertDialog>
    </div>
  );
}
