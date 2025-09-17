import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { hexColors } from "@/constants";

export interface BulkPayoutBeneficiary {
    id: string;
    name: string;
    payment_method: string;
    routing_number: string;
    amount: number;
    formattedAmount: string;
    account_number: string;
    network: string;
    remarks: string;
    currency: string;
    invoice?: File | null;
    backgroundColor: string;
}

interface IPayoutSlice {
    account_id: string;
    beneficiaries: BulkPayoutBeneficiary[];
    totalAmount: number;
    token: string;
}

interface IUpdateBeneficiariesPayload {
    beneficiary: BulkPayoutBeneficiary;
}

interface IEditBeneficiariesPayload {
    id: string;
    amount: number;
    formattedAmount: string;
    remarks: string;
    invoice?: File | null;
}

const initialState: IPayoutSlice = {
    account_id: "",
    totalAmount: 0,
    beneficiaries: [],
    token: "",
};

export const payoutSlice = createSlice({
    name: "payout",
    initialState,
    reducers: {
        updateAccountId: (
            state: IPayoutSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.account_id = payload;
        },
        updatePayoutBeneficiary: (
            state: IPayoutSlice,
            action: PayloadAction<IUpdateBeneficiariesPayload>,
        ) => {
            const { payload } = action;
            const id = payload.beneficiary.id;
            const exists = state.beneficiaries.find(
                beneficiary => beneficiary.id === id,
            );
            if (!exists) {
                state.beneficiaries.push(payload.beneficiary);
                state.totalAmount += payload.beneficiary.amount;
                state.beneficiaries = state.beneficiaries.map(
                    (beneficiary, i) => ({
                        ...beneficiary,
                        backgroundColor: hexColors[i % hexColors.length],
                    }),
                );
            }
        },
        editPayoutBeneficiary: (
            state: IPayoutSlice,
            action: PayloadAction<IEditBeneficiariesPayload>,
        ) => {
            const { payload } = action;
            const id = payload.id;
            const exists = state.beneficiaries.find(
                beneficiary => beneficiary.id === id,
            );
            if (!exists) return;
            state.totalAmount -= exists.amount;
            state.totalAmount += payload.amount;

            state.beneficiaries = state.beneficiaries.map((beneficiary, i) => ({
                ...beneficiary,
                amount:
                    beneficiary.id === id ? payload.amount : beneficiary.amount,

                formattedAmount:
                    beneficiary.id === id
                        ? payload.formattedAmount
                        : beneficiary.formattedAmount,

                remarks:
                    beneficiary.id === id
                        ? payload.remarks
                        : beneficiary.remarks,
                invoice:
                    beneficiary.id === id
                        ? payload.invoice
                        : beneficiary.invoice,
            }));
        },
        removePayoutBeneficiary: (
            state: IPayoutSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            const id = payload;
            const exists = state.beneficiaries.find(
                beneficiary => beneficiary.id === id,
            );
            if (!exists) return;
            state.beneficiaries = state.beneficiaries.filter(
                beneficiary => beneficiary.id !== id,
            );
            state.totalAmount -= exists.amount;
            state.beneficiaries = state.beneficiaries.map((beneficiary, i) => ({
                ...beneficiary,
                backgroundColor: hexColors[i % hexColors.length],
            }));
        },
        resetPayoutFields: () => initialState,
    },
});

const { actions, reducer } = payoutSlice;
export const {
    updateAccountId,
    updatePayoutBeneficiary,
    removePayoutBeneficiary,
    resetPayoutFields,
    editPayoutBeneficiary,
} = actions;

export const getBulkPayoutAccountId = (state: RootState): string =>
    state.payout.account_id;

export const getBulkPayoutAmount = (state: RootState): number =>
    state.payout.totalAmount;

export const getBulkPayoutBeneficiaries = (
    state: RootState,
): BulkPayoutBeneficiary[] => state.payout.beneficiaries;

export default reducer;
