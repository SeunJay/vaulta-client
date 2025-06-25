import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface SwapCurrencySlice {
    source_id: string;
    destination_id: string;
    from_amount: number;
    from_currency: string;
    to_currency: string;
    from_network: string;
    to_network: string;
    two_fa_code: string;
    narration: string;
}

const initialState: SwapCurrencySlice = {
    source_id: "",
    destination_id: "",
    from_amount: 0,
    from_currency: "",
    to_currency: "",
    from_network: "",
    to_network: "",
    two_fa_code: "",
    narration: "",
};

export const swapCurrencySlice = createSlice({
    name: "swap",
    initialState,
    reducers: {
        updateSwapCurrencyFields: (
            state: SwapCurrencySlice,
            action: PayloadAction<SwapCurrencySlice>,
        ) => {
            const { payload } = action;
            state.source_id = payload.source_id;
            state.destination_id = payload.destination_id;
            state.from_amount = payload.from_amount;
            state.from_currency = payload.from_currency;
            state.to_currency = payload.to_currency;
            state.to_network = payload.to_network;
            state.from_network = payload.from_network;
            state.narration = payload.narration;
            state.two_fa_code = payload.two_fa_code;
        },
        resetSwap: () => initialState,
    },
});

const { actions, reducer } = swapCurrencySlice;

export const { updateSwapCurrencyFields, resetSwap } = actions;

export const getSwapCurrencyFields = (state: RootState): SwapCurrencySlice =>
    state.swap;

export default reducer;
