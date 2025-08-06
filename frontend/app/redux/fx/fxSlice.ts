import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface Acct {
    id: string;
    currencyCode: string;
    amount: string;
    network: string;
}

interface SourceAcct extends Acct {
    balance: string;
}

interface FXSlice {
    sourceAccount: SourceAcct;
    destinationAccount: {
        id: string;
        currencyCode: string;
        amount: string;
        balance?: string;
        network: string;
    };
    payment_method: string;
    selectedBeneficiaryId: string;
    remarks: string;
    exchangeRateText: string;
    fees: string;
    totalPayableAmount: string;
}

interface UpdateFXAcctPayload {
    id: string;
    currencyCode: string;
    amount: string;
    network: string;
}

interface UpdateFXSourceAcctPayload extends UpdateFXAcctPayload {
    balance: string;
}

const initialState: FXSlice = {
    sourceAccount: {
        id: "",
        currencyCode: "",
        amount: "",
        balance: "",
        network: "",
    },
    destinationAccount: {
        id: "",
        currencyCode: "",
        amount: "",
        network: "",
    },
    payment_method: "",
    selectedBeneficiaryId: "",
    remarks: "",
    exchangeRateText: "",
    fees: "",
    totalPayableAmount: "",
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
            const { currencyCode, amount, balance, network, id } = payload;
            state.sourceAccount = {
                ...state.sourceAccount,
                id,
                currencyCode,
                amount,
                balance,
                network,
            };
        },

        updateDestinationAcct: (
            state: FXSlice,
            action: PayloadAction<UpdateFXAcctPayload>,
        ) => {
            const { payload } = action;
            const { currencyCode, amount, network, id } = payload;
            state.destinationAccount = {
                id,
                currencyCode,
                amount,
                network,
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

        updateFXNarration: (state: FXSlice, action: PayloadAction<string>) => {
            const { payload } = action;
            state.remarks = payload;
        },

        updateExchangeRateText: (
            state: FXSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.exchangeRateText = payload;
        },

        updateTotalPayableAmount: (
            state: FXSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.totalPayableAmount = payload;
        },

        updateFXFees: (state: FXSlice, action: PayloadAction<string>) => {
            const { payload } = action;
            state.fees = payload;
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
    updateFXNarration,
    updateExchangeRateText,
    updateFXFees,
    updateTotalPayableAmount,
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

export const getFXNarration = (state: RootState): string => state.fx.remarks;
export const getExchangeRateText = (state: RootState): string =>
    state.fx.exchangeRateText;
export const getTotalPayableAmount = (state: RootState): string =>
    state.fx.totalPayableAmount;
export const getFXFees = (state: RootState): string => state.fx.fees;

export default reducer;
