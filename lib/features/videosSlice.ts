import { createSlice, createAsyncThunk, PayloadAction } from "@reduxjs/toolkit";
import type { VideoData, VideoFilters, VideosResponse } from "../types";

interface VideosState {
  videos: VideoData[];
  filteredVideos: VideoData[];
  filters: VideoFilters;
  loading: boolean;
  loadingMore: boolean;
  nextPageToken: string | null;
  error: string | null;
}

const initialState: VideosState = {
  videos: [],
  filteredVideos: [],
  filters: {
    sort: "date",
    timeRange: "all",
    videoType: "all",
    search: "",
  },
  loading: false,
  loadingMore: false,
  nextPageToken: null,
  error: null,
};

export const fetchVideos = createAsyncThunk(
  "videos/fetchVideos",
  async ({ playlistId, pageToken }: { playlistId: string; pageToken?: string }, { rejectWithValue }) => {
    try {
      let url = `/api/videos?playlistId=${encodeURIComponent(playlistId)}`;
      if (pageToken) {
        url += `&pageToken=${encodeURIComponent(pageToken)}`;
      }
      const res = await fetch(url);
      
      if (!res.ok) {
        const data = await res.json();
        return rejectWithValue(data.error || "Failed to fetch videos");
      }
      return (await res.json()) as VideosResponse;
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

function applyFilters(videos: VideoData[], filters: VideoFilters): VideoData[] {
  let result = [...videos];

  // Time range filter
  if (filters.timeRange !== "all") {
    const now = new Date();
    const cutoff = new Date();
    switch (filters.timeRange) {
      case "week":
        cutoff.setDate(now.getDate() - 7);
        break;
      case "month":
        cutoff.setMonth(now.getMonth() - 1);
        break;
      case "year":
        cutoff.setFullYear(now.getFullYear() - 1);
        break;
    }
    result = result.filter((v) => new Date(v.publishedAt) >= cutoff);
  }

  // Video type filter
  if (filters.videoType !== "all") {
    result = result.filter((v) => v.videoType === filters.videoType);
  }

  // Title search
  if (filters.search.trim()) {
    const query = filters.search.toLowerCase();
    result = result.filter((v) => v.title.toLowerCase().includes(query));
  }

  // Sort
  switch (filters.sort) {
    case "views":
      result.sort((a, b) => b.viewCount - a.viewCount);
      break;
    case "date":
      result.sort(
        (a, b) =>
          new Date(b.publishedAt).getTime() - new Date(a.publishedAt).getTime()
      );
      break;
    case "engagement":
      result.sort((a, b) => b.engagementRate - a.engagementRate);
      break;
    case "viralScore":
      result.sort((a, b) => b.viralScore - a.viralScore);
      break;
  }

  return result;
}

const videosSlice = createSlice({
  name: "videos",
  initialState,
  reducers: {
    setFilters: (state, action: PayloadAction<Partial<VideoFilters>>) => {
      state.filters = { ...state.filters, ...action.payload };
      state.filteredVideos = applyFilters(state.videos, state.filters);
    },
    clearVideos: (state) => {
      state.videos = [];
      state.filteredVideos = [];
      state.error = null;
      state.filters = initialState.filters;
      state.nextPageToken = null;
      state.loadingMore = false;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchVideos.pending, (state, action) => {
        if (action.meta.arg.pageToken) {
          state.loadingMore = true;
        } else {
          state.loading = true;
          state.videos = [];
          state.filteredVideos = [];
        }
        state.error = null;
      })
      .addCase(fetchVideos.fulfilled, (state, action) => {
        state.loading = false;
        state.loadingMore = false;
        state.nextPageToken = action.payload.nextPageToken || null;
        
        if (action.meta.arg.pageToken) {
          state.videos = [...state.videos, ...action.payload.videos];
        } else {
          state.videos = action.payload.videos;
        }
        
        state.filteredVideos = applyFilters(state.videos, state.filters);
      })
      .addCase(fetchVideos.rejected, (state, action) => {
        state.loading = false;
        state.loadingMore = false;
        state.error = action.payload as string;
      });
  },
});

export const { setFilters, clearVideos } = videosSlice.actions;
export default videosSlice.reducer;
