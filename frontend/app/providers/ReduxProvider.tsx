"use client";
import React from "react";
import { Provider } from "react-redux";
import { store } from "../redux/store";
import { PersistGate } from "redux-persist/integration/react";
import { persistor } from "../redux/store";
import PageSpinner from "@/components/ui/PageSpinner";

function ReduxProvider({ children }: { children: React.ReactNode }) {
    return (
        <Provider store={store}>
            <PersistGate loading={<PageSpinner />} persistor={persistor}>
                {children}
            </PersistGate>
        </Provider>
    );
}
export default ReduxProvider;
