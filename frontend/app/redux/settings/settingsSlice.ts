import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { FormattedCurrencyDetails } from "@/apiSlices/settings/settingsAPI.types";
import { settingsAPISlice } from "@/apiSlices/settings/settingsAPISlice";

interface ISettingsSlice {
    qr_code: string;
    recovery_codes: string[];
    currencyDetails: Record<string, FormattedCurrencyDetails>;
    supportedCurrencies: { label: string; value: string }[];
}

const initialState: ISettingsSlice = {
    qr_code: "",
    recovery_codes: [],
    currencyDetails: {},
    supportedCurrencies: [],
};

export const settingsSlice = createSlice({
    name: "settings",
    initialState,
    reducers: {
        updateQRCode: (
            state: ISettingsSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.qr_code = payload;
        },

        updateRecoveryCodes: (
            state: ISettingsSlice,
            action: PayloadAction<string[]>,
        ) => {
            const { payload } = action;
            state.recovery_codes = payload;
        },
        resetSettings: () => initialState,
    },
    extraReducers: builder => {
        builder.addMatcher(
            settingsAPISlice.endpoints.fetchCurrencySettings.matchFulfilled,
            (state, { payload }) => {
                const { data } = payload;
                state.currencyDetails = data.currencyDetails;
                state.supportedCurrencies = data.currencies || [];
            },
        );
    },
});

const { actions, reducer } = settingsSlice;
export const { updateQRCode, updateRecoveryCodes, resetSettings } = actions;

export const get2FAQRCode = (state: RootState): string =>
    state.settings.qr_code;

export const getRecoveryCodes = (state: RootState): string[] =>
    state.settings.recovery_codes;

export const getSupportedCurrencies = (
    state: RootState,
): { label: string; value: string }[] => state.settings.supportedCurrencies;
export const getCurrencyDetails = (
    state: RootState,
): Record<string, FormattedCurrencyDetails> => state.settings.currencyDetails;

export default reducer;
