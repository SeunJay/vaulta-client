import { configureStore, ThunkAction, Action } from "@reduxjs/toolkit";
import { combineReducers } from "redux";
import storage from "redux-persist/lib/storage";
import { persistReducer, persistStore } from "redux-persist";

import authReducer from "../redux/auth/authSlice";
import accountReducer from "../redux/accounts/accountsSlice";
import kybReducer from "../redux/kyb/kybSlice";
import dashboardReducer from "../redux/dashboard/dashboardSlice";
import fxReducer from "../redux/fx/fxSlice";
import settingsReducer from "../redux/settings/settingsSlice";
import swapReducer from "../redux/swap/swapSlice";
import payoutReducer from "../redux/payout/payoutSlice";
import { apiService } from "@/apiSlices";

const reducers = combineReducers({
    [apiService.reducerPath]: apiService.reducer,
    auth: authReducer,
    accounts: accountReducer,
    kyb: kybReducer,
    dashboard: dashboardReducer,
    fx: fxReducer,
    settings: settingsReducer,
    swap: swapReducer,
    payout: payoutReducer,
});

const persistConfig = {
    key: "root",
    storage,
    whitelist: ["kyb", "auth", "dashboard", "fx", "settings", "swap"],
};

const persistedReducer = persistReducer(persistConfig, reducers);

const store = configureStore({
    reducer: persistedReducer,
    middleware: getDefaultMiddleware =>
        getDefaultMiddleware({
            serializableCheck: false,
        }).concat(apiService.middleware),
    devTools: process.env.NODE_ENV !== "production",
});

const persistor = persistStore(store);

export { store, persistor };

// Inferred type: {posts: PostsState, comments: CommentsState, users: UsersState}
export type AppDispatch = typeof store.dispatch;
// Infer the `RootState` and `AppDispatch` types from the store itself
export type RootState = ReturnType<typeof store.getState>;
export type AppThunk<ReturnType = void> = ThunkAction<
    ReturnType,
    RootState,
    unknown,
    Action<string>
>;
