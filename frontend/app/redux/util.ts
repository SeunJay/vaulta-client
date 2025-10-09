import { resetFX } from "@/redux/fx/fxSlice";
import storage from "redux-persist/lib/storage";
import { store } from "./store";
import { resetSettings } from "./settings/settingsSlice";
import { apiService } from "@/apiSlices";
import { resetSwap } from "./swap/swapSlice";
import { resetDashboard } from "./dashboard/dashboardSlice";

export const resetDashboardFully = async () => {
    // 1. Reset in memory
    store.dispatch(resetDashboard());

    // 2. Remove `fx` from redux-persist storage
    const persistedState = await storage.getItem("persist:root");
    if (persistedState) {
        const parsed = JSON.parse(persistedState);

        // Remove just the fx key
        delete parsed.dashboard;

        // Write back updated persisted state
        await storage.setItem("persist:root", JSON.stringify(parsed));
    }
};

// Helper to fully reset fx reducer
export const resetFxFully = async () => {
    // 1. Reset in memory
    store.dispatch(resetDashboard());

    // 2. Remove `fx` from redux-persist storage
    const persistedState = await storage.getItem("persist:root");
    if (persistedState) {
        const parsed = JSON.parse(persistedState);

        // Remove just the fx key
        delete parsed.fx;

        // Write back updated persisted state
        await storage.setItem("persist:root", JSON.stringify(parsed));
    }
};

export const resetSettingsFully = async () => {
    // 1. Reset in memory
    store.dispatch(resetSettings());

    // 2. Remove `fx` from redux-persist storage
    const persistedState = await storage.getItem("persist:root");
    if (persistedState) {
        const parsed = JSON.parse(persistedState);

        // Remove just the fx key
        delete parsed.settings;

        // Write back updated persisted state
        await storage.setItem("persist:root", JSON.stringify(parsed));
    }
};

export const resetSwapFully = async () => {
    // 1. Reset in memory
    store.dispatch(resetSwap());

    // 2. Remove `fx` from redux-persist storage
    const persistedState = await storage.getItem("persist:root");
    if (persistedState) {
        const parsed = JSON.parse(persistedState);

        // Remove just the fx key
        delete parsed.swap;

        // Write back updated persisted state
        await storage.setItem("persist:root", JSON.stringify(parsed));
    }
};

export const resetAllApiState = () => {
    resetDashboardFully();
    resetFxFully();
    resetSettingsFully();
    resetSwapFully();
    store.dispatch(apiService.util.resetApiState());
};
