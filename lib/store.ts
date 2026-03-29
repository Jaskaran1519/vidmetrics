import { configureStore } from "@reduxjs/toolkit";
import channelReducer from "./features/channelSlice";
import videosReducer from "./features/videosSlice";
import competitorReducer from "./features/competitorSlice";

export const makeStore = () => {
  return configureStore({
    reducer: {
      channel: channelReducer,
      videos: videosReducer,
      competitors: competitorReducer,
    },
  });
};

export type AppStore = ReturnType<typeof makeStore>;
export type RootState = ReturnType<AppStore["getState"]>;
export type AppDispatch = AppStore["dispatch"];
