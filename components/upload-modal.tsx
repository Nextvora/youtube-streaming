"use client";

import { useState } from "react";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogHeader,
  DialogTitle,
  DialogTrigger,
} from "@/components/ui/dialog";
import { Progress } from "@/components/ui/progress";
import { Upload, X, FileVideo } from "lucide-react";

export interface UploadedStudioVideo {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  duration: string;
  views: number;
  uploadedAt: string;
  status: "processing" | "ready" | "failed";
  tags: string[];
  category: string;
  visibility?: string;
  videoUrl?: string;
  streamUrl?: string;
  downloadUrl?: string;
}

interface UploadModalProps {
  onUploadComplete?: (videoData: UploadedStudioVideo) => void;
  children?: React.ReactNode;
}

export function UploadModal({ onUploadComplete, children }: UploadModalProps) {
  const [isOpen, setIsOpen] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadProgress, setUploadProgress] = useState(0);
  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [error, setError] = useState<string | null>(null);
  const [uploadData, setUploadData] = useState({
    title: "",
    description: "",
    tags: "",
    category: "Technology",
    visibility: "public",
  });

  const handleFileSelect = (event: React.ChangeEvent<HTMLInputElement>) => {
    const file = event.target.files?.[0];
    if (file && file.type.startsWith("video/")) {
      setSelectedFile(file);
      setError(null);
      setUploadData((prev) => ({
        ...prev,
        title: file.name.replace(/\.[^/.]+$/, ""),
      }));
    }
  };

  const resetForm = () => {
    setUploadProgress(0);
    setIsUploading(false);
    setSelectedFile(null);
    setError(null);
    setUploadData({
      title: "",
      description: "",
      tags: "",
      category: "Technology",
      visibility: "public",
    });
    setIsOpen(false);
  };

  const handleUpload = async () => {
    if (!selectedFile) return;

    setIsUploading(true);
    setError(null);
    setUploadProgress(10);

    const progressTimer = window.setInterval(() => {
      setUploadProgress((prev) => {
        if (prev >= 90) return prev;
        return prev + 10;
      });
    }, 300);

    try {
      const formData = new FormData();
      formData.append("video", selectedFile);
      formData.append("title", uploadData.title.trim());
      formData.append("description", uploadData.description.trim());
      formData.append("tags", uploadData.tags.trim());
      formData.append("category", uploadData.category);
      formData.append("visibility", uploadData.visibility);

      const response = await fetch("/api/videos", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        video?: UploadedStudioVideo;
        error?: string;
        details?: string;
      };

      if (!response.ok || !payload.video) {
        throw new Error(payload.details || payload.error || "Upload failed");
      }

      setUploadProgress(100);
      onUploadComplete?.(payload.video);
      resetForm();
    } catch (uploadError) {
      setError(
        uploadError instanceof Error
          ? uploadError.message
          : "Upload failed. Please try again.",
      );
      setIsUploading(false);
    } finally {
      window.clearInterval(progressTimer);
    }
  };

  return (
    <Dialog open={isOpen} onOpenChange={setIsOpen}>
      <DialogTrigger asChild>
        {children || (
          <Button>
            <Upload className="w-4 h-4 mr-2" />
            Upload Video
          </Button>
        )}
      </DialogTrigger>
      <DialogContent className="sm:max-w-[600px] max-h-[90vh] overflow-y-auto">
        <DialogHeader>
          <DialogTitle>Upload New Video</DialogTitle>
          <DialogDescription>
            Share your content with the world. Supported formats: MP4, MOV, AVI
            (Max 2GB)
          </DialogDescription>
        </DialogHeader>

        <div className="space-y-6">
          <div className="border-2 border-dashed border-border rounded-lg p-6 text-center">
            {selectedFile ? (
              <div className="space-y-4">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mx-auto">
                  <FileVideo className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">{selectedFile.name}</p>
                  <p className="text-xs text-muted-foreground">
                    {(selectedFile.size / (1024 * 1024)).toFixed(2)} MB
                  </p>
                </div>
                <Button
                  variant="outline"
                  size="sm"
                  onClick={() => setSelectedFile(null)}
                  disabled={isUploading}
                >
                  <X className="w-3 h-3 mr-1" />
                  Remove
                </Button>
              </div>
            ) : (
              <div className="space-y-3">
                <div className="flex items-center justify-center w-12 h-12 bg-primary/10 rounded-full mx-auto">
                  <Upload className="w-6 h-6 text-primary" />
                </div>
                <div>
                  <p className="font-medium text-sm">Drop your video here</p>
                  <p className="text-xs text-muted-foreground">
                    or click to browse
                  </p>
                </div>
                <input
                  type="file"
                  accept="video/*"
                  onChange={handleFileSelect}
                  className="hidden"
                  id="modal-video-upload"
                  disabled={isUploading}
                />
                <Button asChild size="sm">
                  <label htmlFor="modal-video-upload" className="cursor-pointer">
                    <Upload className="w-3 h-3 mr-1" />
                    Choose Video
                  </label>
                </Button>
              </div>
            )}
          </div>

          {isUploading && (
            <div className="space-y-2">
              <div className="flex items-center justify-between">
                <span className="text-sm font-medium">Uploading...</span>
                <span className="text-sm text-muted-foreground">
                  {uploadProgress}%
                </span>
              </div>
              <Progress value={uploadProgress} className="w-full" />
            </div>
          )}

          {error && <p className="text-sm text-red-500">{error}</p>}

          <div className="grid grid-cols-1 gap-4">
            <div>
              <Label htmlFor="modal-title">Title</Label>
              <Input
                id="modal-title"
                value={uploadData.title}
                onChange={(e) =>
                  setUploadData((prev) => ({ ...prev, title: e.target.value }))
                }
                placeholder="Enter video title"
                disabled={isUploading}
              />
            </div>

            <div>
              <Label htmlFor="modal-description">Description</Label>
              <Textarea
                id="modal-description"
                value={uploadData.description}
                onChange={(e) =>
                  setUploadData((prev) => ({
                    ...prev,
                    description: e.target.value,
                  }))
                }
                placeholder="Describe your video"
                rows={3}
                disabled={isUploading}
              />
            </div>

            <div className="grid grid-cols-2 gap-4">
              <div>
                <Label htmlFor="modal-category">Category</Label>
                <select
                  id="modal-category"
                  value={uploadData.category}
                  onChange={(e) =>
                    setUploadData((prev) => ({
                      ...prev,
                      category: e.target.value,
                    }))
                  }
                  className="w-full p-2 border border-border rounded-md bg-background text-sm"
                  disabled={isUploading}
                >
                  <option>Technology</option>
                  <option>Education</option>
                  <option>Entertainment</option>
                  <option>Gaming</option>
                  <option>Music</option>
                  <option>Sports</option>
                  <option>News</option>
                </select>
              </div>

              <div>
                <Label htmlFor="modal-tags">Tags</Label>
                <Input
                  id="modal-tags"
                  value={uploadData.tags}
                  onChange={(e) =>
                    setUploadData((prev) => ({ ...prev, tags: e.target.value }))
                  }
                  placeholder="webdev, tutorial, react"
                  disabled={isUploading}
                />
              </div>
            </div>

            <div>
              <Label>Visibility</Label>
              <div className="flex gap-4 mt-2">
                {["public", "unlisted", "private"].map((visibility) => (
                  <label key={visibility} className="flex items-center space-x-2">
                    <input
                      type="radio"
                      value={visibility}
                      checked={uploadData.visibility === visibility}
                      onChange={(e) =>
                        setUploadData((prev) => ({
                          ...prev,
                          visibility: e.target.value,
                        }))
                      }
                      disabled={isUploading}
                    />
                    <span className="text-sm capitalize">{visibility}</span>
                  </label>
                ))}
              </div>
            </div>
          </div>

          <div className="flex gap-3">
            <Button
              variant="outline"
              onClick={() => setIsOpen(false)}
              disabled={isUploading}
              className="flex-1"
            >
              Cancel
            </Button>
            <Button
              onClick={handleUpload}
              disabled={!selectedFile || isUploading}
              className="flex-1"
            >
              {isUploading ? (
                <>
                  <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
                  Uploading...
                </>
              ) : (
                <>
                  <Upload className="w-4 h-4 mr-2" />
                  Upload Video
                </>
              )}
            </Button>
          </div>
        </div>
      </DialogContent>
    </Dialog>
  );
}
