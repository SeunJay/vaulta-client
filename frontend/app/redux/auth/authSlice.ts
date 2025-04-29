import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";

interface IAuthSlice {
    email: string;
    resetPasswordOTP: string;
}

const initialState: IAuthSlice = {
    email: "",
    resetPasswordOTP: "",
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setEmail: (state: IAuthSlice, action: PayloadAction<string>) => {
            const { payload } = action;
            console.log(payload);
            state.email = payload;
            // localStorage.setItem("signinEmail", payload.email);
        },
        setResetPasswordOTP: (
            state: IAuthSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.resetPasswordOTP = payload;
        },
    },
});

const { actions, reducer } = authSlice;
export const { setEmail, setResetPasswordOTP } = actions;

export const getAuthData = (state: RootState): IAuthSlice => state.auth;

export default reducer;
