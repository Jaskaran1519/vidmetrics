import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { ChannelData } from "../types";

interface ChannelState {
  channel: ChannelData | null;
  loading: boolean;
  error: string | null;
}

const initialState: ChannelState = {
  channel: null,
  loading: false,
  error: null,
};

export const fetchChannel = createAsyncThunk(
  "channel/fetchChannel",
  async (url: string, { rejectWithValue }) => {
    try {
      const res = await fetch(`/api/channel?url=${encodeURIComponent(url)}`);
      if (!res.ok) {
        const data = await res.json();
        return rejectWithValue(data.error || "Failed to fetch channel");
      }
      return (await res.json()) as ChannelData;
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

const channelSlice = createSlice({
  name: "channel",
  initialState,
  reducers: {
    clearChannel: (state) => {
      state.channel = null;
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchChannel.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchChannel.fulfilled, (state, action) => {
        state.loading = false;
        state.channel = action.payload;
      })
      .addCase(fetchChannel.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearChannel } = channelSlice.actions;
export default channelSlice.reducer;
