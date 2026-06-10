"use client";

import { useState, useCallback, useEffect } from "react";
import { useRouter } from "next/navigation";
import { useUser } from "@/contexts/user-context";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Textarea } from "@/components/ui/textarea";
import { Label } from "@/components/ui/label";
import {
  Card,
  CardContent,
  CardDescription,
  CardHeader,
  CardTitle,
} from "@/components/ui/card";
import { Badge } from "@/components/ui/badge";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import {
  Dialog,
  DialogContent,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { UploadModal, type UploadedStudioVideo } from "@/components/upload-modal";
import { useToast } from "@/hooks/use-toast";
import {
  Upload,
  Eye,
  Calendar,
  Settings,
  BarChart3,
  Users,
  Clock,
  TrendingUp,
  Trash2,
  Edit,
  MoreHorizontal,
  Download,
  Share2,
  Play,
} from "lucide-react";
import Link from "next/link";

interface UploadedVideo extends UploadedStudioVideo {}

export default function StudioPage() {
  const { user, loading } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [videos, setVideos] = useState<UploadedVideo[]>([]);
  const [loadingVideos, setLoadingVideos] = useState(true);
  const [actionError, setActionError] = useState<string | null>(null);
  const [isEditOpen, setIsEditOpen] = useState(false);
  const [editingVideoId, setEditingVideoId] = useState<string | null>(null);
  const [editTitle, setEditTitle] = useState("");
  const [editDescription, setEditDescription] = useState("");
  const [isSavingEdit, setIsSavingEdit] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login?next=/studio");
    }
  }, [loading, user, router]);

  const fetchVideos = useCallback(async () => {
    setLoadingVideos(true);
    setActionError(null);

    try {
      const response = await fetch("/api/videos", {
        method: "GET",
        credentials: "include",
      });

      const payload = (await response.json()) as {
        videos?: UploadedVideo[];
        error?: string;
        details?: string;
      };

      if (!response.ok) {
        throw new Error(payload.details || payload.error || "Failed to load videos");
      }

      setVideos(payload.videos ?? []);
    } catch (error) {
      const message =
        error instanceof Error ? error.message : "Failed to load videos";
      setActionError(message);
      toast({
        variant: "destructive",
        title: "Could not load videos",
        description: message,
      });
    } finally {
      setLoadingVideos(false);
    }
  }, [toast]);

  useEffect(() => {
    if (!loading && user) {
      void fetchVideos();
    }
  }, [loading, user, fetchVideos]);

  const handleUploadComplete = useCallback((newVideo: UploadedVideo) => {
    setVideos((prev) => [newVideo, ...prev]);
  }, []);

  const handleDeleteVideo = useCallback(async (videoId: string) => {
    setActionError(null);

    const response = await fetch(`/api/videos/${videoId}`, {
      method: "DELETE",
      credentials: "include",
    });

    const payload = (await response.json()) as {
      success?: boolean;
      error?: string;
      details?: string;
    };

    if (!response.ok || !payload.success) {
      const message = payload.details || payload.error || "Failed to delete video";
      setActionError(message);
      toast({
        variant: "destructive",
        title: "Delete failed",
        description: message,
      });
      return;
    }

    setVideos((prev) => prev.filter((video) => video.id !== videoId));
    toast({
      title: "Video deleted",
      description: "The video was removed successfully.",
    });
  }, [toast]);

  const openEditVideo = useCallback((videoId: string) => {
    const current = videos.find((video) => video.id === videoId);
    if (!current) return;

    setEditingVideoId(videoId);
    setEditTitle(current.title);
    setEditDescription(current.description || "");
    setIsEditOpen(true);
  }, [videos]);

  const handleShareVideo = useCallback((videoId: string) => {
    void (async () => {
      try {
        const shareUrl = `${window.location.origin}/watch/${videoId}`;
        await navigator.clipboard.writeText(shareUrl);
        toast({
          title: "Link copied",
          description: "Share link copied to clipboard.",
        });
      } catch {
        toast({
          variant: "destructive",
          title: "Clipboard failed",
          description: "Could not copy link. Please copy it manually.",
        });
      }
    })();
  }, [toast]);

  const handleDownloadVideo = useCallback((videoId: string) => {
    window.open(`/api/videos/${videoId}/stream?download=1`, "_blank");
  }, []);

  const handlePreviewVideo = useCallback((videoId: string) => {
    window.open(`/watch/${videoId}`, "_blank");
  }, []);

  const handleSaveEdit = useCallback(async () => {
    if (!editingVideoId) return;
    if (!editTitle.trim()) {
      toast({
        variant: "destructive",
        title: "Title required",
        description: "Please enter a video title.",
      });
      return;
    }

    setIsSavingEdit(true);
    const response = await fetch(`/api/videos/${editingVideoId}`, {
      method: "PATCH",
      credentials: "include",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({
        title: editTitle.trim(),
        description: editDescription.trim(),
      }),
    });

    const payload = (await response.json()) as {
      video?: UploadedVideo;
      error?: string;
      details?: string;
    };

    if (!response.ok || !payload.video) {
      const message = payload.details || payload.error || "Failed to update video";
      setActionError(message);
      toast({
        variant: "destructive",
        title: "Update failed",
        description: message,
      });
      setIsSavingEdit(false);
      return;
    }

    setVideos((prev) =>
      prev.map((item) => (item.id === editingVideoId ? payload.video! : item)),
    );
    setIsEditOpen(false);
    setEditingVideoId(null);
    setEditTitle("");
    setEditDescription("");
    setIsSavingEdit(false);
    toast({
      title: "Video updated",
      description: "Your changes were saved.",
    });
  }, [editingVideoId, editTitle, editDescription, toast]);

  if (loading || !user) {
    return null;
  }

  const getStatusBadge = (status: UploadedVideo["status"]) => {
    const variants = {
      processing: { variant: "secondary" as const, label: "Processing" },
      ready: { variant: "default" as const, label: "Published" },
      failed: { variant: "destructive" as const, label: "Failed" },
    };
    return variants[status];
  };

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-7xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Creator Studio</h1>
            <p className="text-muted-foreground">
              Manage your content and upload new videos
            </p>
          </div>
          <div className="flex items-center gap-4">
            <UploadModal onUploadComplete={handleUploadComplete}>
              <Button>
                <Upload className="w-4 h-4 mr-2" />
                Upload Video
              </Button>
            </UploadModal>
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <BarChart3 className="w-4 h-4 mr-2" />
                Analytics
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/settings">
                <Settings className="w-4 h-4 mr-2" />
                Settings
              </Link>
            </Button>
          </div>
        </div>

        <Tabs defaultValue="upload" className="space-y-6">
          <TabsList className="grid w-full grid-cols-3">
            <TabsTrigger value="upload">Upload</TabsTrigger>
            <TabsTrigger value="content">Content</TabsTrigger>
            <TabsTrigger value="analytics">Analytics</TabsTrigger>
          </TabsList>

          <TabsContent value="upload" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Upload New Video</CardTitle>
                <CardDescription>
                  Share your content with the world using our streamlined upload
                  modal
                </CardDescription>
              </CardHeader>
              <CardContent className="text-center py-12">
                <div className="flex flex-col items-center space-y-4">
                  <div className="w-16 h-16 bg-primary/10 rounded-full flex items-center justify-center">
                    <Upload className="w-8 h-8 text-primary" />
                  </div>
                  <div>
                    <h3 className="text-lg font-medium">Ready to upload?</h3>
                    <p className="text-muted-foreground mt-2">
                      Use the Upload Video button in the header to get started
                    </p>
                  </div>
                  <div className="text-sm text-muted-foreground space-y-1">
                    <p>Supported formats: MP4, MOV, AVI</p>
                    <p>Maximum file size: 2GB</p>
                    <p>Upload progress: Real-time tracking</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="content" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Your Videos</CardTitle>
                <CardDescription>
                  Manage your uploaded videos and their settings
                </CardDescription>
              </CardHeader> 
              <CardContent>
                {actionError && (
                  <p className="text-sm text-red-500 mb-4">{actionError}</p>
                )}
                {loadingVideos ? (
                  <p className="text-sm text-muted-foreground">Loading videos...</p>
                ) : videos.length === 0 ? (
                  <p className="text-sm text-muted-foreground">
                    No videos uploaded yet.
                  </p>
                ) : (
                  <div className="space-y-4">
                    {videos.map((video) => (
                      <div
                        key={video.id}
                        className="flex items-center gap-4 p-4 border border-border rounded-lg"
                      >
                        <div className="w-24 h-16 rounded-lg overflow-hidden flex-shrink-0">
                          <div
                            className="w-full h-full bg-cover bg-center"
                            style={{ background: video.thumbnail }}
                          />
                        </div>
                        <div className="flex-1 min-w-0">
                          <div className="flex items-start justify-between">
                            <div className="min-w-0">
                              <button
                                className="font-medium truncate text-left hover:underline"
                                onClick={() => handlePreviewVideo(video.id)}
                              >
                                {video.title}
                              </button>
                              <p className="text-sm text-muted-foreground truncate">
                                {video.description}
                              </p>
                              <div className="flex items-center gap-4 mt-2 text-sm text-muted-foreground">
                                <span className="flex items-center gap-1">
                                  <Eye className="w-3 h-3" />
                                  {video.views.toLocaleString()}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Calendar className="w-3 h-3" />
                                  {video.uploadedAt}
                                </span>
                                <span className="flex items-center gap-1">
                                  <Clock className="w-3 h-3" />
                                  {video.duration}
                                </span>
                              </div>
                            </div>
                            <div className="flex items-center gap-2">
                              <Badge {...getStatusBadge(video.status)}>
                                {getStatusBadge(video.status).label}
                              </Badge>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => openEditVideo(video.id)}
                              >
                                <Edit className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleShareVideo(video.id)}
                              >
                                <Share2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handleDownloadVideo(video.id)}
                              >
                                <Download className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handlePreviewVideo(video.id)}
                              >
                                <Play className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => void handleDeleteVideo(video.id)}
                                className="text-destructive hover:text-destructive"
                              >
                                <Trash2 className="w-4 h-4" />
                              </Button>
                              <Button
                                variant="ghost"
                                size="sm"
                                onClick={() => handlePreviewVideo(video.id)}
                              >
                                <MoreHorizontal className="w-4 h-4" />
                              </Button>
                            </div>
                          </div>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="analytics" className="space-y-6">
            <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-6">
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Total Views
                  </CardTitle>
                  <Eye className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">45.2K</div>
                  <p className="text-xs text-muted-foreground">
                    +12% from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Watch Time
                  </CardTitle>
                  <Clock className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">1,234h</div>
                  <p className="text-xs text-muted-foreground">
                    +8% from last month
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">
                    Subscribers
                  </CardTitle>
                  <Users className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">892</div>
                  <p className="text-xs text-muted-foreground">
                    +23 from last week
                  </p>
                </CardContent>
              </Card>
              <Card>
                <CardHeader className="flex flex-row items-center justify-between space-y-0 pb-2">
                  <CardTitle className="text-sm font-medium">Revenue</CardTitle>
                  <TrendingUp className="h-4 w-4 text-muted-foreground" />
                </CardHeader>
                <CardContent>
                  <div className="text-2xl font-bold">$1,234</div>
                  <p className="text-xs text-muted-foreground">
                    +15% from last month
                  </p>
                </CardContent>
              </Card>
            </div>
          </TabsContent>
        </Tabs>
      </div>
      <Dialog open={isEditOpen} onOpenChange={setIsEditOpen}>
        <DialogContent>
          <DialogHeader>
            <DialogTitle>Edit Video</DialogTitle>
          </DialogHeader>
          <div className="space-y-4">
            <div>
              <Label htmlFor="edit-title">Title</Label>
              <Input
                id="edit-title"
                value={editTitle}
                onChange={(e) => setEditTitle(e.target.value)}
                disabled={isSavingEdit}
              />
            </div>
            <div>
              <Label htmlFor="edit-description">Description</Label>
              <Textarea
                id="edit-description"
                value={editDescription}
                onChange={(e) => setEditDescription(e.target.value)}
                rows={4}
                disabled={isSavingEdit}
              />
            </div>
          </div>
          <DialogFooter>
            <Button
              variant="outline"
              disabled={isSavingEdit}
              onClick={() => setIsEditOpen(false)}
            >
              Cancel
            </Button>
            <Button onClick={() => void handleSaveEdit()} disabled={isSavingEdit}>
              {isSavingEdit ? "Saving..." : "Save Changes"}
            </Button>
          </DialogFooter>
        </DialogContent>
      </Dialog>
    </div>
  );
}
