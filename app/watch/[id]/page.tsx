import Link from "next/link";
import { notFound, redirect } from "next/navigation";
import { Download, ArrowLeft } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardContent, CardHeader, CardTitle } from "@/components/ui/card";
import { createClient } from "@/lib/supabase/server";

type WatchParams = { id: string };

export default async function WatchPage({
  params,
}: {
  params: Promise<WatchParams>;
}) {
  const { id } = await params;
  const supabase = await createClient();

  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: video, error } = await supabase
    .from("videos")
    .select("id,user_id,title,description,visibility,view_count,created_at")
    .eq("id", id)
    .single();

  if (error || !video) {
    notFound();
  }

  const isOwner = user?.id === video.user_id;
  const isPublic = video.visibility === "public";

  if (!isOwner && !isPublic) {
    if (!user) {
      redirect(`/auth/login?next=/watch/${id}`);
    }
    notFound();
  }

  return (
    <div className="min-h-screen bg-background">
      <main className="max-w-5xl mx-auto px-4 py-8 space-y-6">
        <div className="flex items-center justify-between">
          <Button variant="outline" asChild>
            <Link href="/studio">
              <ArrowLeft className="w-4 h-4 mr-2" />
              Back to Studio
            </Link>
          </Button>
          <Button asChild>
            <a href={`/api/videos/${id}/stream?download=1`}>
              <Download className="w-4 h-4 mr-2" />
              Download
            </a>
          </Button>
        </div>

        <div className="rounded-xl overflow-hidden border border-border bg-card">
          <video
            className="w-full aspect-video bg-black"
            controls
            preload="metadata"
            src={`/api/videos/${id}/stream`}
          />
        </div>

        <Card>
          <CardHeader>
            <CardTitle className="text-2xl">{video.title}</CardTitle>
          </CardHeader>
          <CardContent className="space-y-2 text-sm text-muted-foreground">
            <p>{video.description || "No description provided."}</p>
            <p>
              {video.view_count ?? 0} views • {new Date(video.created_at).toLocaleDateString()}
            </p>
          </CardContent>
        </Card>
      </main>
    </div>
  );
}
