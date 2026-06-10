import { put } from "@vercel/blob";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import { ensureCoreSchema, isMissingVideosTableError } from "@/lib/db/ensure-schema";

type VideoRow = {
  id: string;
  title: string;
  description: string | null;
  thumbnail_url: string | null;
  video_url: string;
  duration: number | null;
  view_count: number | null;
  category: string | null;
  visibility: string | null;
  created_at: string;
};

const ALLOWED_VISIBILITY = new Set(["public", "private", "unlisted"]);

function toStudioVideo(row: VideoRow) {
  return {
    id: row.id,
    title: row.title,
    description: row.description ?? "",
    thumbnail:
      row.thumbnail_url ?? "linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)",
    duration: row.duration ? `${Math.floor(row.duration / 60)}:${String(row.duration % 60).padStart(2, "0")}` : "0:00",
    views: row.view_count ?? 0,
    uploadedAt: row.created_at.split("T")[0],
    status: "ready" as const,
    tags: [] as string[],
    category: row.category ?? "General",
    visibility: row.visibility ?? "private",
    videoUrl: row.video_url,
    streamUrl: `/api/videos/${row.id}/stream`,
    downloadUrl: `/api/videos/${row.id}/stream?download=1`,
  };
}

async function delay(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function ensureUserProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  user: { id: string; email?: string | null; user_metadata?: Record<string, unknown> },
) {
  const username =
    (typeof user.user_metadata?.username === "string" &&
      user.user_metadata.username.trim()) ||
    (user.email?.split("@")[0]?.toLowerCase().replace(/[^a-z0-9_]/g, "_") ?? "") ||
    `user_${user.id.slice(0, 8)}`;

  const displayName =
    (typeof user.user_metadata?.display_name === "string" &&
      user.user_metadata.display_name.trim()) ||
    user.email ||
    username;

  await supabase
    .from("profiles")
    .upsert(
      {
        id: user.id,
        username: username.slice(0, 24),
        display_name: displayName,
      },
      { onConflict: "id" },
    );
}

export async function GET() {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    let { data, error } = await supabase
      .from("videos")
      .select(
        "id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
      )
      .eq("user_id", user.id)
      .order("created_at", { ascending: false });

    if (error && isMissingVideosTableError(error.message)) {
      await ensureCoreSchema();
      await delay(500);
      const retry = await supabase
        .from("videos")
        .select(
          "id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
        )
        .eq("user_id", user.id)
        .order("created_at", { ascending: false });
      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json(
        { error: "Failed to fetch videos", details: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({
      videos: (data ?? []).map((row) => toStudioVideo(row as VideoRow)),
    });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unexpected fetch error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export async function POST(request: Request) {
  try {
    if (!process.env.BLOB_READ_WRITE_TOKEN) {
      return NextResponse.json(
        { error: "Missing BLOB_READ_WRITE_TOKEN server env variable" },
        { status: 500 },
      );
    }

    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const formData = await request.formData();
    const file = formData.get("video");

    if (!(file instanceof File)) {
      return NextResponse.json(
        { error: "Video file is required" },
        { status: 400 },
      );
    }

    if (!file.type.startsWith("video/")) {
      return NextResponse.json(
        { error: "Only video files are allowed" },
        { status: 400 },
      );
    }

    const title =
      String(formData.get("title") || "").trim() ||
      file.name.replace(/\.[^/.]+$/, "");
    const description = String(formData.get("description") || "").trim();
    const category = String(formData.get("category") || "General").trim() || "General";
    const visibilityRaw = String(formData.get("visibility") || "private")
      .trim()
      .toLowerCase();
    const visibility = ALLOWED_VISIBILITY.has(visibilityRaw)
      ? visibilityRaw
      : "private";

    const ext = file.name.includes(".") ? file.name.split(".").pop() : "mp4";
    const safeExt = ext ? ext.toLowerCase().replace(/[^a-z0-9]/g, "") : "mp4";
    const safeFileName = `${user.id}/${Date.now()}-${Math.random()
      .toString(36)
      .slice(2)}.${safeExt || "mp4"}`;

    const access =
      process.env.BLOB_UPLOAD_ACCESS === "public" ? "public" : "private";

    const blob = await put(safeFileName, file, {
      access,
      addRandomSuffix: false,
      contentType: file.type,
    });

    await ensureUserProfile(supabase, user);

    let { data, error } = await supabase
      .from("videos")
      .insert({
        user_id: user.id,
        title,
        description: description || null,
        category,
        visibility,
        is_published: visibility !== "private",
        published_at: visibility !== "private" ? new Date().toISOString() : null,
        duration: 0,
        video_url: blob.url,
      })
      .select(
        "id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
      )
      .single();

    if (error && isMissingVideosTableError(error.message)) {
      await ensureCoreSchema();
      await delay(500);
      await ensureUserProfile(supabase, user);

      const retry = await supabase
        .from("videos")
        .insert({
          user_id: user.id,
          title,
          description: description || null,
          category,
          visibility,
          is_published: visibility !== "private",
          published_at:
            visibility !== "private" ? new Date().toISOString() : null,
          duration: 0,
          video_url: blob.url,
        })
        .select(
          "id,title,description,thumbnail_url,video_url,duration,view_count,category,visibility,created_at",
        )
        .single();

      data = retry.data;
      error = retry.error;
    }

    if (error) {
      return NextResponse.json(
        { error: "Video metadata save failed", details: error.message },
        { status: 500 },
      );
    }

    return NextResponse.json({ video: toStudioVideo(data as VideoRow) }, { status: 201 });
  } catch (error) {
    return NextResponse.json(
      {
        error: "Unexpected upload error",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
