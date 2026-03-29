import { createSlice, createAsyncThunk } from "@reduxjs/toolkit";
import type { ChannelData, CompetitorChannel } from "../types";

interface CompetitorState {
  sourceChannel: ChannelData | null;
  competitors: CompetitorChannel[];
  loading: boolean;
  error: string | null;
}

const initialState: CompetitorState = {
  sourceChannel: null,
  competitors: [],
  loading: false,
  error: null,
};

export const fetchCompetitors = createAsyncThunk(
  "competitors/fetchCompetitors",
  async (
    payload: { url?: string; keywords?: string },
    { rejectWithValue }
  ) => {
    try {
      const res = await fetch("/api/competitors", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(payload),
      });
      if (!res.ok) {
        const data = await res.json();
        return rejectWithValue(data.error || "Failed to fetch competitors");
      }
      return await res.json();
    } catch {
      return rejectWithValue("Network error");
    }
  }
);

const competitorSlice = createSlice({
  name: "competitors",
  initialState,
  reducers: {
    clearCompetitors: (state) => {
      state.sourceChannel = null;
      state.competitors = [];
      state.error = null;
    },
  },
  extraReducers: (builder) => {
    builder
      .addCase(fetchCompetitors.pending, (state) => {
        state.loading = true;
        state.error = null;
      })
      .addCase(fetchCompetitors.fulfilled, (state, action) => {
        state.loading = false;
        state.sourceChannel = action.payload.sourceChannel || null;
        state.competitors = action.payload.competitors;
      })
      .addCase(fetchCompetitors.rejected, (state, action) => {
        state.loading = false;
        state.error = action.payload as string;
      });
  },
});

export const { clearCompetitors } = competitorSlice.actions;
export default competitorSlice.reducer;
