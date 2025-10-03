import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { hexColors } from "@/constants";

export interface BulkPayoutBeneficiary {
    id: string;
    customId: string;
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
    isFromFile: boolean;
}

interface IPayoutSlice {
    account_id: string;
    beneficiaries: BulkPayoutBeneficiary[];
    externalBeneficiaries: BulkPayoutBeneficiary[];
    totalAmount: number;
    token: string;
    beneficiariesFile: File | null;
}

interface IUpdateBeneficiariesPayload {
    beneficiary: BulkPayoutBeneficiary;
}

interface IEditBeneficiariesPayload {
    id: string;
    customId: string;
    amount: number;
    formattedAmount: string;
    remarks: string;
    invoice?: File | null;
}

const initialState: IPayoutSlice = {
    account_id: "",
    totalAmount: 0,
    beneficiaries: [],
    externalBeneficiaries: [],
    token: "",
    beneficiariesFile: null,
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
        updateBeneficiariesFile: (
            state: IPayoutSlice,
            action: PayloadAction<File>,
        ) => {
            const { payload } = action;
            state.beneficiariesFile = payload;
        },
        updateBulkBeneficiaries: (
            state: IPayoutSlice,
            action: PayloadAction<BulkPayoutBeneficiary[]>,
        ) => {
            const { payload } = action;
            state.beneficiaries = payload;
            state.totalAmount = payload.reduce(
                (acc, beneficiary) => (acc += beneficiary.amount),
                0,
            );
        },
        updatePayoutBeneficiary: (
            state: IPayoutSlice,
            action: PayloadAction<IUpdateBeneficiariesPayload>,
        ) => {
            const { payload } = action;
            const id = payload.beneficiary.customId;
            const exists = state.beneficiaries.find(
                beneficiary => beneficiary.customId === id,
            );
            if (!exists) {
                //external beneficiaries
                state.externalBeneficiaries.push(payload.beneficiary);
                state.externalBeneficiaries = state.externalBeneficiaries.map(
                    (beneficiary, i) => ({
                        ...beneficiary,
                        backgroundColor: hexColors[i % hexColors.length],
                    }),
                );

                // beneficiaries for review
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
            const id = payload.customId;

            const externalExist = state.externalBeneficiaries.find(
                beneficiary => beneficiary.customId === id,
            );

            // console.log(externalExist);
            if (!externalExist) return;

            state.externalBeneficiaries = state.externalBeneficiaries.map(
                (beneficiary, i) => ({
                    ...beneficiary,
                    amount:
                        beneficiary.customId === id
                            ? payload.amount
                            : beneficiary.amount,

                    formattedAmount:
                        beneficiary.customId === id
                            ? payload.formattedAmount
                            : beneficiary.formattedAmount,

                    remarks:
                        beneficiary.customId === id
                            ? payload.remarks
                            : beneficiary.remarks,
                    invoice:
                        beneficiary.customId === id
                            ? payload.invoice
                            : beneficiary.invoice,
                }),
            );

            // Review
            const exists = state.beneficiaries.find(
                beneficiary => beneficiary.customId === id,
            );
            if (!exists) return;
            state.totalAmount -= exists.amount;
            state.totalAmount += payload.amount;

            state.beneficiaries = state.beneficiaries.map((beneficiary, i) => ({
                ...beneficiary,
                amount:
                    beneficiary.customId === id
                        ? payload.amount
                        : beneficiary.amount,

                formattedAmount:
                    beneficiary.customId === id
                        ? payload.formattedAmount
                        : beneficiary.formattedAmount,

                remarks:
                    beneficiary.customId === id
                        ? payload.remarks
                        : beneficiary.remarks,
                invoice:
                    beneficiary.customId === id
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
                beneficiary => beneficiary.customId === id,
            );
            if (!exists) return;
            state.beneficiaries = state.beneficiaries.filter(
                beneficiary => beneficiary.customId !== id,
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
    updateBulkBeneficiaries,
    updateBeneficiariesFile,
} = actions;

export const getBulkPayoutAccountId = (state: RootState): string =>
    state.payout.account_id;

export const getBulkPayoutAmount = (state: RootState): number =>
    state.payout.totalAmount;

export const getBeneficiariesFile = (state: RootState): File | null =>
    state.payout.beneficiariesFile;

export const getBulkPayoutBeneficiaries = (
    state: RootState,
): BulkPayoutBeneficiary[] => state.payout.beneficiaries;

export const getBulkPayoutExternalBeneficiaries = (
    state: RootState,
): BulkPayoutBeneficiary[] => state.payout.externalBeneficiaries;

export default reducer;
