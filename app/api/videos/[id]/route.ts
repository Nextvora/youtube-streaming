import { del } from "@vercel/blob";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data, error } = await supabase
    .from("videos")
    .select(
      "id,user_id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
    )
    .eq("id", id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  if (data.user_id !== user?.id && data.visibility !== "public") {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  return NextResponse.json({
    video: {
      id: data.id,
      title: data.title,
      description: data.description ?? "",
      thumbnail:
        data.thumbnail_url ??
        "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      duration: data.duration
        ? `${Math.floor(data.duration / 60)}:${String(data.duration % 60).padStart(2, "0")}`
        : "0:00",
      views: data.view_count ?? 0,
      uploadedAt: data.created_at.split("T")[0],
      status: "ready",
      category: data.category ?? "General",
      visibility: data.visibility ?? "private",
      streamUrl: `/api/videos/${data.id}/stream`,
      downloadUrl: `/api/videos/${data.id}/stream?download=1`,
    },
  });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const body = (await request.json()) as {
    title?: string;
    description?: string;
    category?: string;
    visibility?: "public" | "private" | "unlisted";
  };

  const updates: Record<string, string | null | boolean> = {};
  if (typeof body.title === "string") updates.title = body.title.trim();
  if (typeof body.description === "string") {
    updates.description = body.description.trim() || null;
  }
  if (typeof body.category === "string") updates.category = body.category.trim();
  if (
    body.visibility === "public" ||
    body.visibility === "private" ||
    body.visibility === "unlisted"
  ) {
    updates.visibility = body.visibility;
    updates.is_published = body.visibility !== "private";
  }
  updates.updated_at = new Date().toISOString();

  const { data, error } = await supabase
    .from("videos")
    .update(updates)
    .eq("id", id)
    .eq("user_id", user.id)
    .select(
      "id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
    )
    .single();

  if (error || !data) {
    return NextResponse.json(
      { error: "Failed to update video", details: error?.message },
      { status: 500 },
    );
  }

  return NextResponse.json({
    video: {
      id: data.id,
      title: data.title,
      description: data.description ?? "",
      thumbnail:
        data.thumbnail_url ??
        "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
      duration: data.duration
        ? `${Math.floor(data.duration / 60)}:${String(data.duration % 60).padStart(2, "0")}`
        : "0:00",
      views: data.view_count ?? 0,
      uploadedAt: data.created_at.split("T")[0],
      status: "ready",
      category: data.category ?? "General",
      visibility: data.visibility ?? "private",
      streamUrl: `/api/videos/${data.id}/stream`,
      downloadUrl: `/api/videos/${data.id}/stream?download=1`,
    },
  });
}

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
  }

  const { data: existing, error: fetchError } = await supabase
    .from("videos")
    .select("id,video_url")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (fetchError || !existing) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const { error: deleteError } = await supabase
    .from("videos")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (deleteError) {
    return NextResponse.json(
      { error: "Failed to delete video", details: deleteError.message },
      { status: 500 },
    );
  }

  if (typeof existing.video_url === "string" && existing.video_url.length > 0) {
    try {
      await del(existing.video_url);
    } catch {
      // Blob cleanup failure should not block DB deletion success.
    }
  }

  return NextResponse.json({ success: true });
}
