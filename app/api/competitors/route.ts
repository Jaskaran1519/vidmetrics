import { NextRequest } from "next/server";

const YT_API = "https://www.googleapis.com/youtube/v3";
const SERPER_API = "https://google.serper.dev/videos";

interface SerperVideo {
  channelId?: string;
  channel?: string;
  link?: string;
}

interface SerperResponse {
  videos?: SerperVideo[];
}

async function fetchChannelData(channelId: string, apiKey: string) {
  const res = await fetch(
    `${YT_API}/channels?id=${channelId}&part=snippet,statistics,contentDetails,brandingSettings&key=${apiKey}`
  );
  const data = await res.json();

  if (!data.items || data.items.length === 0) return null;

  const ch = data.items[0];
  const stats = ch.statistics;
  const videoCount = parseInt(stats.videoCount || "0");
  const publishedAt = ch.snippet.publishedAt;

  // Calculate posting frequency
  const daysSinceCreated = Math.max(
    1,
    Math.floor(
      (Date.now() - new Date(publishedAt).getTime()) / (1000 * 60 * 60 * 24)
    )
  );
  const videosPerWeek = (videoCount / daysSinceCreated) * 7;
  let postingFrequency = "Inactive";
  if (videosPerWeek >= 5) postingFrequency = "Daily";
  else if (videosPerWeek >= 2) postingFrequency = `${Math.round(videosPerWeek)}x/week`;
  else if (videosPerWeek >= 0.5) postingFrequency = "Weekly";
  else if (videosPerWeek >= 0.2) postingFrequency = "Bi-weekly";
  else if (videosPerWeek > 0) postingFrequency = "Monthly";

  const viewCount = parseInt(stats.viewCount || "0");

  return {
    id: ch.id,
    title: ch.snippet.title,
    handle: ch.snippet.customUrl || "",
    thumbnail:
      ch.snippet.thumbnails?.high?.url ||
      ch.snippet.thumbnails?.default?.url ||
      "",
    subscriberCount: parseInt(stats.subscriberCount || "0"),
    viewCount,
    videoCount,
    avgViewsPerVideo: videoCount > 0 ? Math.round(viewCount / videoCount) : 0,
    publishedAt,
    postingFrequency,
    keywords:
      ch.brandingSettings?.channel?.keywords
        ?.match(/"[^"]+"|[\S]+/g)
        ?.map((k: string) => k.replace(/"/g, "")) || [],
  };
}

async function discoverViaSerper(query: string, serperKey: string): Promise<string[]> {
  const res = await fetch(SERPER_API, {
    method: "POST",
    headers: {
      "X-API-KEY": serperKey,
      "Content-Type": "application/json",
    },
    body: JSON.stringify({
      q: query + " youtube",
      num: 30,
    }),
  });

  const data = (await res.json()) as SerperResponse;

  if (!data.videos) return [];

  // Extract unique channel identifiers from video results
  const channelNames = new Set<string>();
  for (const video of data.videos) {
    if (video.channel) {
      channelNames.add(video.channel);
    }
  }

  return Array.from(channelNames).slice(0, 15);
}

async function resolveChannelByName(name: string, apiKey: string): Promise<string | null> {
  const res = await fetch(
    `${YT_API}/search?q=${encodeURIComponent(name)}&type=channel&part=id&maxResults=1&key=${apiKey}`
  );
  const data = await res.json();
  return data.items?.[0]?.id?.channelId || null;
}

export async function POST(request: NextRequest) {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    const serperKey = process.env.SERPER_API_KEY;

    if (!apiKey) {
      return Response.json(
        { error: "YouTube API key not configured" },
        { status: 500 }
      );
    }
    if (!serperKey) {
      return Response.json(
        { error: "Serper API key not configured" },
        { status: 500 }
      );
    }

    const body = await request.json();
    const { url, keywords } = body as { url?: string; keywords?: string };

    if (!url && !keywords) {
      return Response.json(
        { error: "Provide a channel URL or keywords" },
        { status: 400 }
      );
    }

    let sourceChannel: Awaited<ReturnType<typeof fetchChannelData>> = null;
    let searchQuery = keywords || "";

    // If URL is provided, fetch the source channel first
    if (url) {
      // Parse URL to get channel
      const channelRes = await fetch(
        `${request.nextUrl.origin}/api/channel?url=${encodeURIComponent(url)}`
      );
      if (channelRes.ok) {
        const channelData = await channelRes.json();
        sourceChannel = await fetchChannelData(channelData.id, apiKey);
        // Use keywords from the source channel
        if (sourceChannel && sourceChannel.keywords.length > 0) {
          searchQuery = sourceChannel.keywords.slice(0, 5).join(" ");
        } else if (sourceChannel) {
          searchQuery = sourceChannel.title;
        }
      }
    }

    // Discover competitors via Serper
    const channelNames = await discoverViaSerper(searchQuery, serperKey);

    const candidateChannelIds = new Set<string>();

    // Fallback/additive: Direct YouTube channel search
    const ytSearchRes = await fetch(
      `${YT_API}/search?q=${encodeURIComponent(searchQuery)}&type=channel&part=id&maxResults=10&key=${apiKey}`
    );
    if (ytSearchRes.ok) {
      const ytData = await ytSearchRes.json();
      if (ytData.items) {
        for (const item of ytData.items) {
          if (item.id?.channelId) candidateChannelIds.add(item.id.channelId);
        }
      }
    }

    // Resolve Serper channel names to IDs in parallel
    const resolvePromises = channelNames.map(async (name) => {
      if (sourceChannel && name.toLowerCase() === sourceChannel.title.toLowerCase()) return;
      const channelId = await resolveChannelByName(name, apiKey);
      if (channelId) candidateChannelIds.add(channelId);
    });
    await Promise.allSettled(resolvePromises);

    const competitors: any[] = [];
    const idsToFetch = Array.from(candidateChannelIds)
      .filter((id) => !sourceChannel || id !== sourceChannel.id)
      .slice(0, 10); // Limit to 10 lookups to keep it fast

    // Fetch competitor data in parallel
    const fetchPromises = idsToFetch.map(async (id) => {
      const data = await fetchChannelData(id, apiKey);
      if (data) competitors.push(data);
    });
    
    await Promise.allSettled(fetchPromises);

    // Sort by subscriber count similarity to source
    if (sourceChannel) {
      const sourceSubs = sourceChannel.subscriberCount;
      competitors.sort(
        (a, b) =>
          Math.abs(a.subscriberCount - sourceSubs) -
          Math.abs(b.subscriberCount - sourceSubs)
      );
    }

    return Response.json({
      sourceChannel,
      competitors,
    });
  } catch (error) {
    console.error("Competitors API error:", error);
    return Response.json(
      { error: "Internal server error" },
      { status: 500 }
    );
  }
}
