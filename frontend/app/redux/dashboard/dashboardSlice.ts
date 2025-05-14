import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface IDashboardSlice {
    activeAccount: {
        id: string;
        currencyCode: string;
        balance: string;
    };
}

interface IUpdateActiveAccountPayload {
    id: string;
    currencyCode: string;
    balance: string;
}

const initialState: IDashboardSlice = {
    activeAccount: {
        id: "",
        currencyCode: "",
        balance: "",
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
        },
    },
});
const { actions, reducer } = dashboardSlice;
export const { updateActiveAccount } = actions;

export default reducer;
export const getDashboardData = (state: RootState): IDashboardSlice =>
    state.dashboard;
