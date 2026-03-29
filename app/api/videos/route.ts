import { NextRequest } from "next/server";

const YT_API = "https://www.googleapis.com/youtube/v3";

function parseDuration(iso: string): number {
  const match = iso.match(/PT(?:(\d+)H)?(?:(\d+)M)?(?:(\d+)S)?/);
  if (!match) return 0;
  const hours = parseInt(match[1] || "0");
  const minutes = parseInt(match[2] || "0");
  const seconds = parseInt(match[3] || "0");
  return hours * 3600 + minutes * 60 + seconds;
}

function formatDuration(seconds: number): string {
  const h = Math.floor(seconds / 3600);
  const m = Math.floor((seconds % 3600) / 60);
  const s = seconds % 60;
  if (h > 0) return `${h}:${m.toString().padStart(2, "0")}:${s.toString().padStart(2, "0")}`;
  return `${m}:${s.toString().padStart(2, "0")}`;
}

function getVideoType(durationSeconds: number): "shorts" | "short" | "long" {
  if (durationSeconds < 60) return "shorts";
  if (durationSeconds < 600) return "short";
  return "long";
}

export async function GET(request: NextRequest) {
  try {
    const apiKey = process.env.YOUTUBE_API_KEY;
    if (!apiKey) {
      return Response.json({ error: "YouTube API key not configured" }, { status: 500 });
    }

    const playlistId = request.nextUrl.searchParams.get("playlistId");
    const pageToken = request.nextUrl.searchParams.get("pageToken");

    if (!playlistId) {
      return Response.json({ error: "Missing 'playlistId' parameter" }, { status: 400 });
    }

    // Fetch exactly one page of video IDs from playlist (10 at a time)
    const videoIds: string[] = [];
    
    const url = new URL(`${YT_API}/playlistItems`);
    url.searchParams.set("playlistId", playlistId);
    url.searchParams.set("part", "contentDetails");
    url.searchParams.set("maxResults", "10");
    url.searchParams.set("key", apiKey);
    if (pageToken) url.searchParams.set("pageToken", pageToken);

    const res = await fetch(url.toString());
    const data = await res.json();

    if (data.error) {
      return Response.json({ error: data.error.message }, { status: data.error.code || 500 });
    }

    if (data.items) {
      for (const item of data.items) {
        if (item.contentDetails?.videoId) {
          videoIds.push(item.contentDetails.videoId);
        }
      }
    }

    const fetchedNextPageToken = data.nextPageToken;

    if (videoIds.length === 0) {
      return Response.json({ videos: [], nextPageToken: undefined });
    }

    // Step 2: Batch fetch video details
    interface VideoItem {
      id: string;
      snippet: {
        title: string;
        description: string;
        thumbnails: {
          high?: { url: string };
          medium?: { url: string };
          default?: { url: string };
        };
        publishedAt: string;
      };
      statistics: {
        viewCount?: string;
        likeCount?: string;
        commentCount?: string;
      };
      contentDetails: {
        duration: string;
      };
    }

    const allVideos: VideoItem[] = [];

    const videosUrl = new URL(`${YT_API}/videos`);
    videosUrl.searchParams.set("id", videoIds.join(","));
    videosUrl.searchParams.set("part", "snippet,statistics,contentDetails");
    videosUrl.searchParams.set("key", apiKey);

    const videosRes = await fetch(videosUrl.toString());
    const videosData = await videosRes.json();

    if (videosData.items) {
      allVideos.push(...videosData.items);
    }

    // Step 3: Compute metrics
    const now = new Date();

    const processedVideos = allVideos.map((video) => {
      const views = parseInt(video.statistics.viewCount || "0");
      const likes = parseInt(video.statistics.likeCount || "0");
      const comments = parseInt(video.statistics.commentCount || "0");
      const durationSeconds = parseDuration(video.contentDetails.duration);
      const publishedAt = new Date(video.snippet.publishedAt);
      const daysSincePublished = Math.max(1, Math.floor((now.getTime() - publishedAt.getTime()) / (1000 * 60 * 60 * 24)));

      const engagementRate = views > 0 ? ((likes + comments) / views) * 100 : 0;
      const viralVelocity = views / daysSincePublished;

      return {
        id: video.id,
        title: video.snippet.title,
        description: video.snippet.description.substring(0, 200),
        thumbnail: video.snippet.thumbnails?.high?.url || video.snippet.thumbnails?.medium?.url || video.snippet.thumbnails?.default?.url || "",
        publishedAt: video.snippet.publishedAt,
        duration: formatDuration(durationSeconds),
        durationSeconds,
        viewCount: views,
        likeCount: likes,
        commentCount: comments,
        engagementRate: Math.round(engagementRate * 100) / 100,
        viralVelocity: Math.round(viralVelocity),
        viralScore: 0, // Will be computed below
        videoType: getVideoType(durationSeconds),
        isTrending: false, // Will be computed below
      };
    });

    // Compute viral score (normalized 0-100)
    if (processedVideos.length > 0) {
      const maxVelocity = Math.max(...processedVideos.map((v) => v.viralVelocity), 1);
      const maxEngagement = Math.max(...processedVideos.map((v) => v.engagementRate), 1);

      for (const video of processedVideos) {
        const normalizedVelocity = (video.viralVelocity / maxVelocity) * 100;
        const normalizedEngagement = (video.engagementRate / maxEngagement) * 100;
        video.viralScore = Math.round(normalizedVelocity * 0.7 + normalizedEngagement * 0.3);
      }

      // Mark top 10% by velocity as trending
      const sortedByVelocity = [...processedVideos].sort((a, b) => b.viralVelocity - a.viralVelocity);
      const trendingCount = Math.max(1, Math.ceil(sortedByVelocity.length * 0.1));
      const trendingThreshold = sortedByVelocity[trendingCount - 1]?.viralVelocity || 0;

      for (const video of processedVideos) {
        video.isTrending = video.viralVelocity >= trendingThreshold;
      }
    }

    // Sort by date (newest first) by default
    processedVideos.sort((a, b) =>
      new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
    );

    return Response.json({
      videos: processedVideos,
      nextPageToken: fetchedNextPageToken
    });
  } catch (error) {
    console.error("Videos API error:", error);
    return Response.json({ error: "Internal server error" }, { status: 500 });
  }
}
