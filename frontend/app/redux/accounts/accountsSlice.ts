import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface IAccountSlice {
    isReload: boolean;
}

const initialState: IAccountSlice = {
    isReload: false,
};

export const accountsSlice = createSlice({
    name: "accounts",
    initialState,
    reducers: {
        updateAccountsReloadStatus: (
            state: IAccountSlice,
            action: PayloadAction<boolean>,
        ) => {
            const { payload } = action;
            state.isReload = payload;
        },
    },
});

const { actions, reducer } = accountsSlice;

export const { updateAccountsReloadStatus } = actions;

export const getAccountReloadStatus = (state: RootState): boolean =>
    state.accounts.isReload;

export default reducer;
