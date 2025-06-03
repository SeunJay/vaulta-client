import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface IDashboardSlice {
    activeAccount: {
        id: string;
        currencyCode: string;
        balance: string;
        network: string;
    };
}

interface IUpdateActiveAccountPayload {
    id: string;
    currencyCode: string;
    balance: string;
    network: string;
}

const initialState: IDashboardSlice = {
    activeAccount: {
        id: "",
        currencyCode: "",
        balance: "",
        network: "",
    },
};

export const dashboardSlice = createSlice({
    name: "dashboard",
    initialState,
    reducers: {
        updateActiveAccount: (
            state: IDashboardSlice,
            action: PayloadAction<IUpdateActiveAccountPayload>,
        ) => {
            const { payload } = action;
            state.activeAccount.currencyCode = payload.currencyCode;
            state.activeAccount.balance = payload.balance;
            state.activeAccount.id = payload.id;
            state.activeAccount.network = payload.network;
        },
    },
});
const { actions, reducer } = dashboardSlice;
export const { updateActiveAccount } = actions;

export default reducer;
export const getDashboardData = (state: RootState): IDashboardSlice =>
    state.dashboard;
