import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface Acct {
    currencyCode: string;
    amount: string;
}

interface SourceAcct extends Acct {
    balance: string;
}

interface FXSlice {
    sourceAccount: SourceAcct;
    destinationAccount: {
        currencyCode: string;
        amount: string;
        balance?: string;
    };
    payment_method: string;
    selectedBeneficiaryId: string;
}

interface UpdateFXAcctPayload {
    currencyCode: string;
    amount: string;
}

interface UpdateFXSourceAcctPayload extends UpdateFXAcctPayload {
    balance: string;
}

const initialState: FXSlice = {
    sourceAccount: {
        currencyCode: "",
        amount: "",
        balance: "",
    },
    destinationAccount: {
        currencyCode: "",
        amount: "",
    },
    payment_method: "",
    selectedBeneficiaryId: "",
};

export const fxSlice = createSlice({
    name: "fx",
    initialState,
    reducers: {
        updateSourceAcct: (
            state: FXSlice,
            action: PayloadAction<UpdateFXSourceAcctPayload>,
        ) => {
            const { payload } = action;
            const { currencyCode, amount, balance } = payload;
            state.sourceAccount = {
                ...state.sourceAccount,
                currencyCode,
                amount,
                balance,
            };
        },

        updateDestinationAcct: (
            state: FXSlice,
            action: PayloadAction<UpdateFXAcctPayload>,
        ) => {
            const { payload } = action;
            const { currencyCode, amount } = payload;
            state.destinationAccount = {
                ...state.destinationAccount,
                currencyCode,
                amount,
            };
        },

        updateFXPaymentMethod: (
            state: FXSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.payment_method = payload;
        },

        updateBeneficiaryId: (
            state: FXSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.selectedBeneficiaryId = payload;
        },

        resetFX: () => initialState,
    },
});

const { actions, reducer } = fxSlice;

export const {
    updateSourceAcct,
    updateDestinationAcct,
    updateFXPaymentMethod,
    updateBeneficiaryId,
    resetFX,
} = actions;

export const getSourceAcct = (state: RootState): SourceAcct =>
    state.fx.sourceAccount;

export const getDestinationAcct = (state: RootState): Acct =>
    state.fx.destinationAccount;

export const getFXPaymentMethod = (state: RootState): string =>
    state.fx.payment_method;

export const getSelectedBeneficiaryId = (state: RootState): string =>
    state.fx.selectedBeneficiaryId;

export default reducer;
