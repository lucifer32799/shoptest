import { useState } from "react";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useAdmin } from "@/hooks/use-admin";
import { apiRequest } from "@/lib/queryClient";
import { Button } from "@/components/ui/button";
import { Camera } from "lucide-react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

interface EditableImageProps {
  contentKey: string;
  defaultSrc: string;
  className?: string;
  alt?: string;
  'data-testid'?: string;
}

export function EditableImage({ 
  contentKey, 
  defaultSrc, 
  className = "", 
  alt = "",
  'data-testid': testId
}: EditableImageProps) {
  const { isAdminMode } = useAdmin();
  const [showModal, setShowModal] = useState(false);
  const [imageUrl, setImageUrl] = useState("");
  const queryClient = useQueryClient();

  // Get content from cache
  const content = queryClient.getQueryData<Record<string, string>>(['/api/content']);
  const currentSrc = content?.[contentKey] || defaultSrc;

  const updateMutation = useMutation({
    mutationFn: async ({ key, value }: { key: string; value: string }) => {
      const response = await apiRequest('POST', '/api/content', {
        key,
        value,
        type: 'image'
      });
      return response.json();
    },
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ['/api/content'] });
      setShowModal(false);
      setImageUrl("");
    },
  });

  const uploadMutation = useMutation({
    mutationFn: async (file: File) => {
      const formData = new FormData();
      formData.append('image', file);
      const response = await fetch('/api/upload', {
        method: 'POST',
        body: formData,
      });
      if (!response.ok) throw new Error('Upload failed');
      return response.json();
    },
    onSuccess: (data) => {
      updateMutation.mutate({ key: contentKey, value: data.url });
    },
  });

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      uploadMutation.mutate(file);
    }
  };

  const handleUrlUpdate = () => {
    if (imageUrl.trim()) {
      updateMutation.mutate({ key: contentKey, value: imageUrl.trim() });
    }
  };

  const handleOpenModal = () => {
    setImageUrl(currentSrc);
    setShowModal(true);
  };

  return (
    <>
      <div className="relative group">
        {className.includes('bg-') || className.includes('background') ? (
          <div
            className={cn(className, "bg-cover bg-center")}
            style={{ backgroundImage: `url(${currentSrc})` }}
            data-testid={testId}
          >
            {isAdminMode && (
              <Button
                onClick={handleOpenModal}
                className="admin-edit-button opacity-0 group-hover:opacity-100"
                size="sm"
                data-testid={`${testId}-edit-button`}
              >
                <Camera className="w-4 h-4" />
              </Button>
            )}
          </div>
        ) : (
          <>
            <img 
              src={currentSrc} 
              alt={alt} 
              className={className}
              data-testid={testId}
            />
            {isAdminMode && (
              <Button
                onClick={handleOpenModal}
                className="admin-edit-button opacity-0 group-hover:opacity-100"
                size="sm"
                data-testid={`${testId}-edit-button`}
              >
                <Camera className="w-4 h-4" />
              </Button>
            )}
          </>
        )}
      </div>

      <Dialog open={showModal} onOpenChange={setShowModal}>
        <DialogContent className="max-w-md" data-testid={`${testId}-edit-modal`}>
          <DialogHeader>
            <DialogTitle className="text-2xl font-retro font-bold text-center">
              Change Image
            </DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="image-upload" className="block text-sm font-medium mb-2">
                Upload New Image
              </Label>
              <Input
                id="image-upload"
                type="file"
                accept="image/*"
                onChange={handleFileUpload}
                disabled={uploadMutation.isPending || updateMutation.isPending}
                data-testid={`${testId}-file-input`}
              />
            </div>
            <div>
              <Label htmlFor="image-url" className="block text-sm font-medium mb-2">
                Or Enter Image URL
              </Label>
              <Input
                id="image-url"
                type="url"
                value={imageUrl}
                onChange={(e) => setImageUrl(e.target.value)}
                placeholder="https://example.com/image.jpg"
                disabled={uploadMutation.isPending || updateMutation.isPending}
                data-testid={`${testId}-url-input`}
              />
            </div>
            <div className="flex space-x-4">
              <Button
                onClick={handleUrlUpdate}
                className="flex-1 bg-classic-blue hover:bg-opacity-90"
                disabled={uploadMutation.isPending || updateMutation.isPending}
                data-testid={`${testId}-update-button`}
              >
                {uploadMutation.isPending || updateMutation.isPending ? "Updating..." : "Update"}
              </Button>
              <Button
                variant="outline"
                className="flex-1"
                onClick={() => setShowModal(false)}
                disabled={uploadMutation.isPending || updateMutation.isPending}
                data-testid={`${testId}-cancel-button`}
              >
                Cancel
              </Button>
            </div>
          </div>
        </DialogContent>
      </Dialog>
    </>
  );
}
