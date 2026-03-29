import { NextRequest } from "next/server";

const YT_API = "https://www.googleapis.com/youtube/v3";

function parseChannelUrl(url: string): { type: "id" | "handle" | "custom"; value: string } {
  // Remove trailing slashes, whitespace
  const cleaned = url.trim().replace(/\/+$/, "");

  // @handle format: youtube.com/@handle or just @handle
  const handleMatch = cleaned.match(/@([\w.-]+)/);
  if (handleMatch) {
    return { type: "handle", value: handleMatch[1] };
  }

  // /channel/UCxxxx format
  const channelIdMatch = cleaned.match(/\/channel\/(UC[\w-]+)/);
  if (channelIdMatch) {
    return { type: "id", value: channelIdMatch[1] };
  }

  // /c/customname or /user/username format
  const customMatch = cleaned.match(/\/(c|user)\/([\w.-]+)/);
  if (customMatch) {
    return { type: "custom", value: customMatch[2] };
  }

  // Direct channel ID
  if (cleaned.startsWith("UC") && cleaned.length >= 24) {
    return { type: "id", value: cleaned };
  }

  // Fallback: try as handle
  return { type: "handle", value: cleaned.replace(/^https?:\/\/(www\.)?youtube\.com\//, "") };
}

async function resolveChannelId(parsed: { type: string; value: string }, apiKey: string): Promise<string | null> {
  if (parsed.type === "id") {
    return parsed.value;
  }

  if (parsed.type === "handle") {
    // Use forHandle parameter
    const res = await fetch(
      `${YT_API}/channels?forHandle=${parsed.value}&part=id&key=${apiKey}`
    );
    const data = await res.json();
    if (data.items && data.items.length > 0) {
      return data.items[0].id;
    }

    // Fallback: try search
    const searchRes = await fetch(
      `${YT_API}/search?q=${parsed.value}&type=channel&part=id&maxResults=1&key=${apiKey}`
    );
    const searchData = await searchRes.json();
    if (searchData.items && searchData.items.length > 0) {
      return searchData.items[0].id.channelId;
    }
  }

  if (parsed.type === "custom") {
    const searchRes = await fetch(
      `${YT_API}/search?q=${parsed.value}&type=channel&part=id&maxResults=1&key=${apiKey}`
    );
    const searchData = await searchRes.json();
    if (searchData.items && searchData.items.length > 0) {
      return searchData.items[0].id.channelId;
    }
  }

  return null;
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "YouTube API key not configured" }, { status: 500 });
    }

    const url = request.nextUrl.searchParams.get("url");
    if (!url) {
      return Response.json({ error: "Missing 'url' parameter" }, { status: 400 });
    }

    const parsed = parseChannelUrl(url);
    const channelId = await resolveChannelId(parsed, apiKey);

    if (!channelId) {
      return Response.json({ error: "Could not find channel" }, { status: 404 });
    }

    // Fetch full channel data
    const res = await fetch(
      `${YT_API}/channels?id=${channelId}&part=snippet,statistics,contentDetails,brandingSettings&key=${apiKey}`
    );
    const data = await res.json();

    if (!data.items || data.items.length === 0) {
      return Response.json({ error: "Channel not found" }, { status: 404 });
    }

    const channel = data.items[0];
    const snippet = channel.snippet;
    const stats = channel.statistics;
    const branding = channel.brandingSettings;

    // Extract keywords from branding settings
    const keywordsStr = branding?.channel?.keywords || "";
    const keywords = keywordsStr
      ? keywordsStr.match(/"[^"]+"|[\S]+/g)?.map((k: string) => k.replace(/"/g, "")) || []
      : [];

    const result = {
      id: channel.id,
      title: snippet.title,
      handle: snippet.customUrl || "",
      description: snippet.description,
      thumbnail: snippet.thumbnails?.high?.url || snippet.thumbnails?.default?.url || "",
      subscriberCount: parseInt(stats.subscriberCount || "0"),
      viewCount: parseInt(stats.viewCount || "0"),
      videoCount: parseInt(stats.videoCount || "0"),
      publishedAt: snippet.publishedAt,
      country: snippet.country || "Unknown",
      uploadsPlaylistId: channel.contentDetails?.relatedPlaylists?.uploads || "",
      keywords,
    };

    return Response.json(result);
  } catch (error) {
    console.error("Channel API error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
