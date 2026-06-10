import { get } from "@vercel/blob";
import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

type VideoRecord = {
  id: string;
  user_id: string;
  title: string | null;
  video_url: string;
  visibility: string | null;
};

async function getVideoRecord(id: string, userId: string | null) {
  const supabase = await createClient();

  let query = supabase
    .from("videos")
    .select("id,user_id,title,video_url,visibility")
    .eq("id", id)
    .limit(1);

  if (userId) {
    query = query.or(`user_id.eq.${userId},visibility.eq.public`);
  } else {
    query = query.eq("visibility", "public");
  }

  const { data, error } = await query.single();
  return { data: data as VideoRecord | null, error };
}

export async function GET(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { id } = await context.params;
  const url = new URL(request.url);
  const forceDownload = url.searchParams.get("download") === "1";

  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  const { data: video, error } = await getVideoRecord(id, user?.id ?? null);

  if (error || !video) {
    return NextResponse.json({ error: "Video not found" }, { status: 404 });
  }

  const tryFetch = async (access: "private" | "public") =>
    get(video.video_url, {
      access,
      token: process.env.BLOB_READ_WRITE_TOKEN,
    });

  let blob = null;
  try {
    blob = await tryFetch("private");
  } catch {
    blob = await tryFetch("public").catch(() => null);
  }

  if (!blob || blob.statusCode !== 200 || !blob.stream) {
    return NextResponse.json(
      { error: "Unable to stream video file" },
      { status: 404 },
    );
  }

  const contentType = blob.blob.contentType || "video/mp4";
  const headers = new Headers();
  headers.set("Content-Type", contentType);
  headers.set("Cache-Control", "private, max-age=0, must-revalidate");
  headers.set("Accept-Ranges", "bytes");

  const safeTitle = (video.title || "video").replace(/[^a-zA-Z0-9-_]/g, "_");
  if (forceDownload) {
    headers.set(
      "Content-Disposition",
      `attachment; filename="${safeTitle}.mp4"`,
    );
  } else {
    headers.set("Content-Disposition", "inline");
  }

  return new NextResponse(blob.stream as ReadableStream, {
    status: 200,
    headers,
  });
}

