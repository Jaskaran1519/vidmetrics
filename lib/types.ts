export interface ChannelData {
  id: string;
  title: string;
  handle: string;
  description: string;
  thumbnail: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  publishedAt: string;
  country: string;
  uploadsPlaylistId: string;
  keywords: string[];
}

export interface VideoData {
  id: string;
  title: string;
  description: string;
  thumbnail: string;
  publishedAt: string;
  duration: string;
  durationSeconds: number;
  viewCount: number;
  likeCount: number;
  commentCount: number;
  engagementRate: number;
  viralVelocity: number;
  viralScore: number;
  videoType: "shorts" | "short" | "long";
  isTrending: boolean;
}

export interface CompetitorChannel {
  id: string;
  title: string;
  handle: string;
  thumbnail: string;
  subscriberCount: number;
  viewCount: number;
  videoCount: number;
  avgViewsPerVideo: number;
  publishedAt: string;
  postingFrequency: string;
}

export interface VideoFilters {
  sort: "views" | "date" | "engagement" | "viralScore";
  timeRange: "all" | "year" | "month" | "week";
  videoType: "all" | "long" | "short" | "shorts";
  search: string;
}

export interface VideosResponse {
  videos: VideoData[];
  nextPageToken?: string;
}
