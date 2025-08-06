import { configureStore } from '@reduxjs/toolkit';

// 临时的空store，后续可以添加具体的slice
export const store = configureStore({
  reducer: {
    // 这里会添加各种slice
  },
});

export type RootState = ReturnType<typeof store.getState>;
export type AppDispatch = typeof store.dispatch;