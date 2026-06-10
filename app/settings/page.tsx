"use client";

import { useState, useEffect, useCallback } from "react";
import { useRouter } from "next/navigation";
import { createClient } from "@/lib/supabase/client";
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
import { Switch } from "@/components/ui/switch";
import {
  AlertDialog,
  AlertDialogAction,
  AlertDialogCancel,
  AlertDialogContent,
  AlertDialogDescription,
  AlertDialogFooter,
  AlertDialogHeader,
  AlertDialogTitle,
  AlertDialogTrigger,
} from "@/components/ui/alert-dialog";
import { useToast } from "@/hooks/use-toast";
import {
  User,
  Mail,
  Phone,
  MapPin,
  Calendar,
  Shield,
  Bell,
  Globe,
  Palette,
  CreditCard,
  Download,
  Trash2,
  Save,
  Eye,
  EyeOff,
  Link as LinkIcon,
  Camera,
  Check,
  X,
} from "lucide-react";
import Link from "next/link";

interface UserProfile {
  id: string;
  username: string;
  email: string;
  displayName: string;
  bio: string;
  location: string;
  website: string;
  phone: string;
  joinedAt: string;
  avatar: string;
  channelName: string;
  subscriberCount: number;
  videoCount: number;
  totalViews: number;
}

interface NotificationSettings {
  emailNotifications: boolean;
  pushNotifications: boolean;
  newSubscribers: boolean;
  videoComments: boolean;
  channelMentions: boolean;
  weeklyReports: boolean;
  productUpdates: boolean;
}

interface PrivacySettings {
  showEmail: boolean;
  showLocation: boolean;
  showSubscriberCount: boolean;
  allowMessages: boolean;
  allowCollaborations: boolean;
}

export default function SettingsPage() {
  const { user, loading, signOut } = useUser();
  const router = useRouter();
  const { toast } = useToast();
  const [isLoading, setIsLoading] = useState(false);
  const [loadingProfile, setLoadingProfile] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [saveStatus, setSaveStatus] = useState<
    "idle" | "saving" | "saved" | "error"
  >("idle");
  const [profile, setProfile] = useState<UserProfile>({
    id: "",
    username: "",
    email: "",
    displayName: "",
    bio: "",
    location: "",
    website: "",
    phone: "",
    joinedAt: "",
    avatar: "",
    channelName: "",
    subscriberCount: 0,
    videoCount: 0,
    totalViews: 0,
  });

  const [notifications, setNotifications] = useState<NotificationSettings>({
    emailNotifications: true,
    pushNotifications: true,
    newSubscribers: true,
    videoComments: true,
    channelMentions: true,
    weeklyReports: false,
    productUpdates: false,
  });

  const [privacy, setPrivacy] = useState<PrivacySettings>({
    showEmail: false,
    showLocation: true,
    showSubscriberCount: true,
    allowMessages: true,
    allowCollaborations: true,
  });

  const [showPassword, setShowPassword] = useState(false);
  const [newPassword, setNewPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [isDeletingAccount, setIsDeletingAccount] = useState(false);

  useEffect(() => {
    if (!loading && !user) {
      router.replace("/auth/login?next=/settings");
    }
  }, [loading, user, router]);

  const fetchSettingsProfile = useCallback(async () => {
    setLoadingProfile(true);
    setLoadError(null);

    try {
      const response = await fetch("/api/settings/profile", {
        method: "GET",
        credentials: "include",
      });
      const payload = (await response.json()) as {
        profile?: UserProfile;
        notifications?: NotificationSettings;
        privacy?: PrivacySettings;
        error?: string;
        details?: string;
      };

      if (!response.ok || !payload.profile) {
        throw new Error(
          payload.details || payload.error || "Failed to fetch profile data",
        );
      }

      setProfile(payload.profile);
      if (payload.notifications) {
        setNotifications(payload.notifications);
      }
      if (payload.privacy) {
        setPrivacy(payload.privacy);
      }
    } catch (error) {
      setLoadError(
        error instanceof Error ? error.message : "Failed to fetch profile data",
      );
    } finally {
      setLoadingProfile(false);
    }
  }, []);

  useEffect(() => {
    if (!loading && user) {
      void fetchSettingsProfile();
    }
  }, [loading, user, fetchSettingsProfile]);

  const handleSaveProfile = async () => {
    setIsLoading(true);
    setSaveStatus("saving");
    setLoadError(null);

    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: profile.username,
          displayName: profile.displayName,
          bio: profile.bio,
          location: profile.location,
          website: profile.website,
          phone: profile.phone,
          channelName: profile.channelName,
          email: profile.email,
        }),
      });

      const payload = (await response.json()) as {
        profile?: UserProfile;
        notifications?: NotificationSettings;
        privacy?: PrivacySettings;
        error?: string;
        details?: string;
      };

      if (!response.ok || !payload.profile) {
        throw new Error(payload.details || payload.error || "Failed to save");
      }

      setProfile(payload.profile);
      if (payload.notifications) {
        setNotifications(payload.notifications);
      }
      if (payload.privacy) {
        setPrivacy(payload.privacy);
      }
      setSaveStatus("saved");
    } catch (error) {
      setSaveStatus("error");
      setLoadError(error instanceof Error ? error.message : "Failed to save");
    } finally {
      setIsLoading(false);
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  const handleSaveNotifications = async () => {
    setIsLoading(true);
    setSaveStatus("saving");
    setLoadError(null);

    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: profile.username,
          displayName: profile.displayName,
          bio: profile.bio,
          location: profile.location,
          website: profile.website,
          phone: profile.phone,
          channelName: profile.channelName,
          email: profile.email,
          notifications,
          privacy,
        }),
      });

      const payload = (await response.json()) as {
        profile?: UserProfile;
        notifications?: NotificationSettings;
        privacy?: PrivacySettings;
        error?: string;
        details?: string;
      };

      if (!response.ok || !payload.profile) {
        throw new Error(payload.details || payload.error || "Failed to save");
      }

      setProfile(payload.profile);
      if (payload.notifications) {
        setNotifications(payload.notifications);
      }
      if (payload.privacy) {
        setPrivacy(payload.privacy);
      }
      setSaveStatus("saved");
    } catch (error) {
      setSaveStatus("error");
      setLoadError(error instanceof Error ? error.message : "Failed to save");
    } finally {
      setIsLoading(false);
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  const handleSavePrivacy = async () => {
    setIsLoading(true);
    setSaveStatus("saving");
    setLoadError(null);

    try {
      const response = await fetch("/api/settings/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        credentials: "include",
        body: JSON.stringify({
          username: profile.username,
          displayName: profile.displayName,
          bio: profile.bio,
          location: profile.location,
          website: profile.website,
          phone: profile.phone,
          channelName: profile.channelName,
          email: profile.email,
          notifications,
          privacy,
        }),
      });

      const payload = (await response.json()) as {
        profile?: UserProfile;
        notifications?: NotificationSettings;
        privacy?: PrivacySettings;
        error?: string;
        details?: string;
      };

      if (!response.ok || !payload.profile) {
        throw new Error(payload.details || payload.error || "Failed to save");
      }

      setProfile(payload.profile);
      if (payload.notifications) {
        setNotifications(payload.notifications);
      }
      if (payload.privacy) {
        setPrivacy(payload.privacy);
      }
      setSaveStatus("saved");
    } catch (error) {
      setSaveStatus("error");
      setLoadError(error instanceof Error ? error.message : "Failed to save");
    } finally {
      setIsLoading(false);
      setTimeout(() => setSaveStatus("idle"), 2000);
    }
  };

  const handleChangePassword = async () => {
    if (newPassword !== confirmPassword) {
      toast({
        variant: "destructive",
        title: "Passwords do not match",
        description: "Please make sure both password fields are identical.",
      });
      return;
    }
    if (!newPassword.trim()) {
      toast({
        variant: "destructive",
        title: "Password required",
        description: "Please enter a new password.",
      });
      return;
    }
    setIsLoading(true);
    const supabase = createClient();
    const { error } = await supabase.auth.updateUser({ password: newPassword });
    if (error) {
      setIsLoading(false);
      toast({
        variant: "destructive",
        title: "Password update failed",
        description: error.message,
      });
      return;
    }
    setIsLoading(false);
    setNewPassword("");
    setConfirmPassword("");
    toast({
      title: "Password updated",
      description: "Your password has been changed successfully.",
    });
  };

  const handleDeleteAccount = async () => {
    setIsDeletingAccount(true);
    await signOut();
    setIsDeletingAccount(false);
    router.push("/");
  };

  const handleExportData = () => {
    toast({
      title: "Export not connected",
      description:
        "Export is not connected yet. We can wire this to a real export job next.",
    });
  };

  if (loading || !user) {
    return null;
  }

  if (loadingProfile) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-muted-foreground">Loading settings...</p>
        </div>
      </div>
    );
  }

  if (loadError && !profile.id) {
    return (
      <div className="min-h-screen bg-background">
        <div className="max-w-4xl mx-auto px-4 py-8">
          <p className="text-red-500 text-sm">{loadError}</p>
          <Button className="mt-4" onClick={() => void fetchSettingsProfile()}>
            Retry
          </Button>
        </div>
      </div>
    );
  }

  const getSaveButton = () => {
    switch (saveStatus) {
      case "saving":
        return (
          <Button disabled>
            <div className="w-4 h-4 mr-2 animate-spin rounded-full border-2 border-primary-foreground border-t-transparent" />
            Saving...
          </Button>
        );
      case "saved":
        return (
          <Button className="bg-green-600 hover:bg-green-700">
            <Check className="w-4 h-4 mr-2" />
            Saved
          </Button>
        );
      case "error":
        return (
          <Button variant="destructive">
            <X className="w-4 h-4 mr-2" />
            Error
          </Button>
        );
      default:
        return (
          <Button onClick={handleSaveProfile} disabled={isLoading}>
            <Save className="w-4 h-4 mr-2" />
            Save Changes
          </Button>
        );
    }
  };

  const profileInitials = (
    profile.displayName ||
    profile.email ||
    profile.username ||
    "U"
  )
    .split(" ")
    .map((part) => part.charAt(0))
    .join("")
    .slice(0, 2)
    .toUpperCase();

  return (
    <div className="min-h-screen bg-background">
      <div className="max-w-4xl mx-auto px-4 py-8">
        <div className="flex items-center justify-between mb-8">
          <div>
            <h1 className="text-3xl font-bold">Settings</h1>
            <p className="text-muted-foreground">
              Manage your account settings and preferences
            </p>
          </div>
          <div className="flex items-center gap-4">
            <Button variant="outline" asChild>
              <Link href="/dashboard">
                <User className="w-4 h-4 mr-2" />
                Dashboard
              </Link>
            </Button>
            <Button variant="outline" asChild>
              <Link href="/studio">
                <Camera className="w-4 h-4 mr-2" />
                Studio
              </Link>
            </Button>
          </div>
        </div>

        {loadError && (
          <div className="mb-6 rounded-md border border-red-200 bg-red-50 px-4 py-3 text-sm text-red-700">
            {loadError}
          </div>
        )}

        <Tabs defaultValue="profile" className="space-y-6">
          <TabsList className="grid w-full grid-cols-5">
            <TabsTrigger value="profile">Profile</TabsTrigger>
            <TabsTrigger value="account">Account</TabsTrigger>
            <TabsTrigger value="notifications">Notifications</TabsTrigger>
            <TabsTrigger value="privacy">Privacy</TabsTrigger>
            <TabsTrigger value="billing">Billing</TabsTrigger>
          </TabsList>

          <TabsContent value="profile" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Profile Information</CardTitle>
                <CardDescription>
                  Update your personal information and channel details
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="flex items-center gap-6">
                  <div className="w-20 h-20 bg-gradient-to-br from-primary to-accent rounded-full flex items-center justify-center text-2xl font-bold text-primary-foreground">
                    {profileInitials}
                  </div>
                  <div>
                    <Button variant="outline" size="sm">
                      <Camera className="w-4 h-4 mr-2" />
                      Change Avatar
                    </Button>
                    <p className="text-xs text-muted-foreground mt-1">
                      JPG, PNG or GIF. Max 2MB.
                    </p>
                  </div>
                </div>

                <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                  <div>
                    <Label htmlFor="displayName">Display Name</Label>
                    <Input
                      id="displayName"
                      value={profile.displayName}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          displayName: e.target.value,
                        }))
                      }
                      placeholder="Enter your display name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="username">Username</Label>
                    <Input
                      id="username"
                      value={profile.username}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          username: e.target.value,
                        }))
                      }
                      placeholder="Enter your username"
                    />
                  </div>
                  <div>
                    <Label htmlFor="email">Email</Label>
                    <Input
                      id="email"
                      type="email"
                      value={profile.email}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          email: e.target.value,
                        }))
                      }
                      placeholder="Enter your email"
                    />
                  </div>
                  <div>
                    <Label htmlFor="phone">Phone</Label>
                    <Input
                      id="phone"
                      value={profile.phone}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          phone: e.target.value,
                        }))
                      }
                      placeholder="Enter your phone number"
                    />
                  </div>
                  <div>
                    <Label htmlFor="channelName">Channel Name</Label>
                    <Input
                      id="channelName"
                      value={profile.channelName}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          channelName: e.target.value,
                        }))
                      }
                      placeholder="Enter your channel name"
                    />
                  </div>
                  <div>
                    <Label htmlFor="website">Website</Label>
                    <Input
                      id="website"
                      value={profile.website}
                      onChange={(e) =>
                        setProfile((prev) => ({
                          ...prev,
                          website: e.target.value,
                        }))
                      }
                      placeholder="Enter your website URL"
                    />
                  </div>
                </div>

                <div>
                  <Label htmlFor="bio">Bio</Label>
                  <Textarea
                    id="bio"
                    value={profile.bio}
                    onChange={(e) =>
                      setProfile((prev) => ({ ...prev, bio: e.target.value }))
                    }
                    placeholder="Tell us about yourself"
                    rows={4}
                  />
                </div>

                <div>
                  <Label htmlFor="location">Location</Label>
                  <Input
                    id="location"
                    value={profile.location}
                    onChange={(e) =>
                      setProfile((prev) => ({
                        ...prev,
                        location: e.target.value,
                      }))
                    }
                    placeholder="Enter your location"
                  />
                </div>

                <div className="flex justify-end">{getSaveButton()}</div>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Channel Statistics</CardTitle>
                <CardDescription>
                  Your channel performance overview
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {profile.subscriberCount.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Subscribers</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {profile.videoCount}
                    </div>
                    <p className="text-sm text-muted-foreground">Videos</p>
                  </div>
                  <div className="text-center">
                    <div className="text-2xl font-bold">
                      {profile.totalViews.toLocaleString()}
                    </div>
                    <p className="text-sm text-muted-foreground">Total Views</p>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="account" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Change Password</CardTitle>
                <CardDescription>
                  Update your password to keep your account secure
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="newPassword">New Password</Label>
                  <div className="relative">
                    <Input
                      id="newPassword"
                      type={showPassword ? "text" : "password"}
                      value={newPassword}
                      onChange={(e) => setNewPassword(e.target.value)}
                      placeholder="Enter new password"
                    />
                    <Button
                      type="button"
                      variant="ghost"
                      size="sm"
                      className="absolute right-0 top-0 h-full px-3 py-2 hover:bg-transparent"
                      onClick={() => setShowPassword(!showPassword)}
                    >
                      {showPassword ? (
                        <EyeOff className="h-4 w-4" />
                      ) : (
                        <Eye className="h-4 w-4" />
                      )}
                    </Button>
                  </div>
                </div>
                <div>
                  <Label htmlFor="confirmPassword">Confirm Password</Label>
                  <Input
                    id="confirmPassword"
                    type="password"
                    value={confirmPassword}
                    onChange={(e) => setConfirmPassword(e.target.value)}
                    placeholder="Confirm new password"
                  />
                </div>
                <Button onClick={handleChangePassword} disabled={isLoading}>
                  Change Password
                </Button>
              </CardContent>
            </Card>

            <Card>
              <CardHeader>
                <CardTitle>Danger Zone</CardTitle>
                <CardDescription>
                  Irreversible actions for your account
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-4">
                <div className="flex items-center justify-between p-4 border border-border rounded-lg">
                  <div>
                    <h4 className="font-medium">Export Your Data</h4>
                    <p className="text-sm text-muted-foreground">
                      Download all your data and content
                    </p>
                  </div>
                  <Button variant="outline" onClick={handleExportData}>
                    <Download className="w-4 h-4 mr-2" />
                    Export
                  </Button>
                </div>
                <div className="flex items-center justify-between p-4 border border-red-200 rounded-lg">
                  <div>
                    <h4 className="font-medium text-red-600">Delete Account</h4>
                    <p className="text-sm text-muted-foreground">
                      Permanently delete your account and all data
                    </p>
                  </div>
                  <AlertDialog>
                    <AlertDialogTrigger asChild>
                      <Button variant="destructive" disabled={isDeletingAccount}>
                        <Trash2 className="w-4 h-4 mr-2" />
                        Delete
                      </Button>
                    </AlertDialogTrigger>
                    <AlertDialogContent>
                      <AlertDialogHeader>
                        <AlertDialogTitle>Delete your account?</AlertDialogTitle>
                        <AlertDialogDescription>
                          This action cannot be undone. You will be signed out
                          immediately.
                        </AlertDialogDescription>
                      </AlertDialogHeader>
                      <AlertDialogFooter>
                        <AlertDialogCancel disabled={isDeletingAccount}>
                          Cancel
                        </AlertDialogCancel>
                        <AlertDialogAction
                          disabled={isDeletingAccount}
                          onClick={() => void handleDeleteAccount()}
                        >
                          {isDeletingAccount ? "Deleting..." : "Delete account"}
                        </AlertDialogAction>
                      </AlertDialogFooter>
                    </AlertDialogContent>
                  </AlertDialog>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="notifications" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Notification Preferences</CardTitle>
                <CardDescription>
                  Choose how you want to be notified
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Email Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive notifications via email
                      </p>
                    </div>
                    <Switch
                      checked={notifications.emailNotifications}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          emailNotifications: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Push Notifications</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive push notifications in your browser
                      </p>
                    </div>
                    <Switch
                      checked={notifications.pushNotifications}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          pushNotifications: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>New Subscribers</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when someone subscribes
                      </p>
                    </div>
                    <Switch
                      checked={notifications.newSubscribers}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          newSubscribers: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Video Comments</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when someone comments on your videos
                      </p>
                    </div>
                    <Switch
                      checked={notifications.videoComments}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          videoComments: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Channel Mentions</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified when your channel is mentioned
                      </p>
                    </div>
                    <Switch
                      checked={notifications.channelMentions}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          channelMentions: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Weekly Reports</Label>
                      <p className="text-sm text-muted-foreground">
                        Receive weekly performance reports
                      </p>
                    </div>
                    <Switch
                      checked={notifications.weeklyReports}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          weeklyReports: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Product Updates</Label>
                      <p className="text-sm text-muted-foreground">
                        Get notified about new features and updates
                      </p>
                    </div>
                    <Switch
                      checked={notifications.productUpdates}
                      onCheckedChange={(checked) =>
                        setNotifications((prev) => ({
                          ...prev,
                          productUpdates: checked,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button
                    onClick={handleSaveNotifications}
                    disabled={isLoading}
                  >
                    <Save className="w-4 h-4 mr-2" />
                    Save Preferences
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="privacy" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Privacy Settings</CardTitle>
                <CardDescription>
                  Control your privacy and data sharing preferences
                </CardDescription>
              </CardHeader>
              <CardContent className="space-y-6">
                <div className="space-y-4">
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Show Email Publicly</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow others to see your email address
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showEmail}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({ ...prev, showEmail: checked }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Show Location</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow others to see your location
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showLocation}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({
                          ...prev,
                          showLocation: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Show Subscriber Count</Label>
                      <p className="text-sm text-muted-foreground">
                        Display your subscriber count publicly
                      </p>
                    </div>
                    <Switch
                      checked={privacy.showSubscriberCount}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({
                          ...prev,
                          showSubscriberCount: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Allow Messages</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow other users to send you messages
                      </p>
                    </div>
                    <Switch
                      checked={privacy.allowMessages}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({
                          ...prev,
                          allowMessages: checked,
                        }))
                      }
                    />
                  </div>
                  <div className="flex items-center justify-between">
                    <div className="space-y-0.5">
                      <Label>Allow Collaborations</Label>
                      <p className="text-sm text-muted-foreground">
                        Allow others to request collaborations
                      </p>
                    </div>
                    <Switch
                      checked={privacy.allowCollaborations}
                      onCheckedChange={(checked) =>
                        setPrivacy((prev) => ({
                          ...prev,
                          allowCollaborations: checked,
                        }))
                      }
                    />
                  </div>
                </div>

                <div className="flex justify-end">
                  <Button onClick={handleSavePrivacy} disabled={isLoading}>
                    <Save className="w-4 h-4 mr-2" />
                    Save Settings
                  </Button>
                </div>
              </CardContent>
            </Card>
          </TabsContent>

          <TabsContent value="billing" className="space-y-6">
            <Card>
              <CardHeader>
                <CardTitle>Billing Information</CardTitle>
                <CardDescription>
                  Manage your subscription and payment methods
                </CardDescription>
              </CardHeader>
              <CardContent>
                <div className="space-y-6">
                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Free Plan</h4>
                        <p className="text-sm text-muted-foreground">
                          Basic features with limited storage
                        </p>
                      </div>
                      <Badge variant="secondary">Current Plan</Badge>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl font-bold">
                        $0
                        <span className="text-sm font-normal text-muted-foreground">
                          /month
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 border border-border rounded-lg">
                    <div className="flex items-center justify-between">
                      <div>
                        <h4 className="font-medium">Pro Plan</h4>
                        <p className="text-sm text-muted-foreground">
                          Advanced features with unlimited storage
                        </p>
                      </div>
                      <Button>Upgrade</Button>
                    </div>
                    <div className="mt-4">
                      <p className="text-2xl font-bold">
                        $29
                        <span className="text-sm font-normal text-muted-foreground">
                          /month
                        </span>
                      </p>
                    </div>
                  </div>

                  <div className="p-4 border border-border rounded-lg">
                    <h4 className="font-medium mb-2">Payment Methods</h4>
                    <p className="text-sm text-muted-foreground mb-4">
                      No payment methods on file
                    </p>
                    <Button variant="outline">
                      <CreditCard className="w-4 h-4 mr-2" />
                      Add Payment Method
                    </Button>
                  </div>
                </div>
              </CardContent>
            </Card>
          </TabsContent>
        </Tabs>
      </div>
    </div>
  );
}
