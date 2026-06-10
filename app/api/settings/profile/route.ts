import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";
import {
  ensureCoreSchema,
  isMissingProfilesTableError,
  isMissingVideosTableError,
} from "@/lib/db/ensure-schema";

type ProfileRow = {
  id: string;
  username: string;
  display_name: string | null;
  bio: string | null;
  avatar_url: string | null;
  subscriber_count: number | null;
  created_at: string;
};

const DEFAULT_NOTIFICATION_SETTINGS = {
  emailNotifications: true,
  pushNotifications: true,
  newSubscribers: true,
  videoComments: true,
  channelMentions: true,
  weeklyReports: false,
  productUpdates: false,
};

const DEFAULT_PRIVACY_SETTINGS = {
  showEmail: false,
  showLocation: true,
  showSubscriberCount: true,
  allowMessages: true,
  allowCollaborations: true,
};

function buildFallbackUsername(email: string | null, userId: string) {
  const base = (email?.split("@")[0] || `user_${userId.slice(0, 8)}`)
    .toLowerCase()
    .replace(/[^a-z0-9_]/g, "_")
    .slice(0, 24);
  return base || `user_${userId.slice(0, 8)}`;
}

async function ensureProfile(
  supabase: Awaited<ReturnType<typeof createClient>>,
  userId: string,
  email: string | null,
) {
  const username = buildFallbackUsername(email, userId);
  const { data, error } = await supabase
    .from("profiles")
    .upsert(
      {
        id: userId,
        username,
        display_name: email || username,
      },
      { onConflict: "id" },
    )
    .select("id,username,display_name,bio,avatar_url,subscriber_count,created_at")
    .single();

  if (error) {
    throw new Error(error.message);
  }

  return data as ProfileRow;
}

async function delay(ms: number) {
  await new Promise((resolve) => setTimeout(resolve, ms));
}

async function getSettingsPayload() {
  const supabase = await createClient();
  const {
    data: { user },
  } = await supabase.auth.getUser();

  if (!user) {
    return { error: NextResponse.json({ error: "Unauthorized" }, { status: 401 }) };
  }

  let { data: profileData, error: profileError } = await supabase
    .from("profiles")
    .select("id,username,display_name,bio,avatar_url,subscriber_count,created_at")
    .eq("id", user.id)
    .maybeSingle();

  if (profileError && isMissingProfilesTableError(profileError.message)) {
    await ensureCoreSchema();
    await delay(500);
    const retry = await supabase
      .from("profiles")
      .select("id,username,display_name,bio,avatar_url,subscriber_count,created_at")
      .eq("id", user.id)
      .maybeSingle();
    profileData = retry.data;
    profileError = retry.error;
  }

  let profile = profileData as ProfileRow | null;

  if (profileError) {
    throw new Error(profileError.message);
  }

  if (!profile) {
    try {
      profile = await ensureProfile(supabase, user.id, user.email ?? null);
    } catch (error) {
      const message = error instanceof Error ? error.message : String(error);
      if (isMissingProfilesTableError(message)) {
        await ensureCoreSchema();
        await delay(500);
        profile = await ensureProfile(supabase, user.id, user.email ?? null);
      } else {
        throw error;
      }
    }
  }

  let { count: videoCount, error: countError } = await supabase
    .from("videos")
    .select("id", { count: "exact", head: true })
    .eq("user_id", user.id);

  if (countError && isMissingVideosTableError(countError.message)) {
    await ensureCoreSchema();
    await delay(500);
    const retry = await supabase
      .from("videos")
      .select("id", { count: "exact", head: true })
      .eq("user_id", user.id);
    videoCount = retry.count;
    countError = retry.error;
  }

  if (countError) {
    throw new Error(countError.message);
  }

  let { data: viewRows, error: viewsError } = await supabase
    .from("videos")
    .select("view_count")
    .eq("user_id", user.id);

  if (viewsError && isMissingVideosTableError(viewsError.message)) {
    await ensureCoreSchema();
    await delay(500);
    const retry = await supabase
      .from("videos")
      .select("view_count")
      .eq("user_id", user.id);
    viewRows = retry.data;
    viewsError = retry.error;
  }

  if (viewsError) {
    throw new Error(viewsError.message);
  }

  const totalViews = (viewRows ?? []).reduce((sum, row) => sum + (row.view_count ?? 0), 0);

  const metadata = user.user_metadata || {};
  const displayName = profile.display_name || user.email || profile.username;

  return {
    data: {
      profile: {
        id: profile.id,
        username: profile.username,
        email: user.email || "",
        displayName,
        bio: profile.bio || "",
        location: typeof metadata.location === "string" ? metadata.location : "",
        website: typeof metadata.website === "string" ? metadata.website : "",
        phone: typeof metadata.phone === "string" ? metadata.phone : "",
        joinedAt: profile.created_at,
        avatar: profile.avatar_url,
        channelName:
          typeof metadata.channel_name === "string"
            ? metadata.channel_name
            : displayName,
        subscriberCount: profile.subscriber_count ?? 0,
        videoCount: videoCount ?? 0,
        totalViews,
      },
      notifications:
        typeof metadata.notification_settings === "object" &&
        metadata.notification_settings !== null
          ? {
              ...DEFAULT_NOTIFICATION_SETTINGS,
              ...(metadata.notification_settings as Record<string, boolean>),
            }
          : DEFAULT_NOTIFICATION_SETTINGS,
      privacy:
        typeof metadata.privacy_settings === "object" &&
        metadata.privacy_settings !== null
          ? {
              ...DEFAULT_PRIVACY_SETTINGS,
              ...(metadata.privacy_settings as Record<string, boolean>),
            }
          : DEFAULT_PRIVACY_SETTINGS,
    },
  };
}

export async function GET() {
  try {
    const payload = await getSettingsPayload();

    if ("error" in payload) {
      return payload.error;
    }

    return NextResponse.json(payload.data);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to fetch settings profile",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}

export async function PATCH(request: Request) {
  try {
    const supabase = await createClient();
    const {
      data: { user },
    } = await supabase.auth.getUser();

    if (!user) {
      return NextResponse.json({ error: "Unauthorized" }, { status: 401 });
    }

    const body = (await request.json()) as {
      username?: string;
      displayName?: string;
      bio?: string;
      website?: string;
      location?: string;
      phone?: string;
      channelName?: string;
      email?: string;
      notifications?: Record<string, boolean>;
      privacy?: Record<string, boolean>;
    };

    const username = (body.username || "").trim();
    if (!username) {
      return NextResponse.json({ error: "Username is required" }, { status: 400 });
    }

    let { error: updateProfileError } = await supabase
      .from("profiles")
      .upsert(
        {
          id: user.id,
          username,
          display_name: (body.displayName || "").trim() || username,
          bio: (body.bio || "").trim() || null,
          updated_at: new Date().toISOString(),
        },
        { onConflict: "id" },
      );

    if (updateProfileError && isMissingProfilesTableError(updateProfileError.message)) {
      await ensureCoreSchema();
      await delay(500);
      const retry = await supabase
        .from("profiles")
        .upsert(
          {
            id: user.id,
            username,
            display_name: (body.displayName || "").trim() || username,
            bio: (body.bio || "").trim() || null,
            updated_at: new Date().toISOString(),
          },
          { onConflict: "id" },
        );
      updateProfileError = retry.error;
    }

    if (updateProfileError) {
      return NextResponse.json(
        { error: "Failed to update profile", details: updateProfileError.message },
        { status: 500 },
      );
    }

    const metadataUpdate = {
      website: (body.website || "").trim(),
      location: (body.location || "").trim(),
      phone: (body.phone || "").trim(),
      channel_name: (body.channelName || "").trim(),
      notification_settings: body.notifications ?? DEFAULT_NOTIFICATION_SETTINGS,
      privacy_settings: body.privacy ?? DEFAULT_PRIVACY_SETTINGS,
    };

    const emailChanged =
      typeof body.email === "string" &&
      body.email.trim().length > 0 &&
      body.email.trim() !== (user.email || "");

    const updatePayload: {
      email?: string;
      data?: Record<string, unknown>;
    } = {
      data: metadataUpdate,
    };

    if (emailChanged) {
      updatePayload.email = body.email?.trim();
    }

    const { error: authUpdateError } = await supabase.auth.updateUser(updatePayload);
    if (authUpdateError) {
      return NextResponse.json(
        {
          error: "Profile saved but auth metadata/email update failed",
          details: authUpdateError.message,
        },
        { status: 400 },
      );
    }

    const payload = await getSettingsPayload();
    if ("error" in payload) {
      return payload.error;
    }

    return NextResponse.json(payload.data);
  } catch (error) {
    return NextResponse.json(
      {
        error: "Failed to update settings profile",
        details: error instanceof Error ? error.message : String(error),
      },
      { status: 500 },
    );
  }
}
