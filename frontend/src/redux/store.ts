// store/index.ts
import { configureStore } from "@reduxjs/toolkit";
import { baseApi } from "@/api/baseApi";

export const store = configureStore({
  reducer: {
    [baseApi.reducerPath]: baseApi.reducer,
    // Remove auth: authReducer, since you don't have the file
  },
  middleware: (getDefault) => getDefault().concat(baseApi.middleware),
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;
