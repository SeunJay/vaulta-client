import { createSlice, type PayloadAction } from "@reduxjs/toolkit";
import { RootState } from "../store";
import { authAPISlice } from "@/apiSlices/auth/authAPISlice";

interface IAuthSlice {
    email: string;
    resetPasswordOTP: string;
    authRedirectPath: string;
    authUser: {
        firstName: string;
        lastName: string;
        email: string;
        role: string;
        is_two_fa_setup: boolean;
    };
}

const initialState: IAuthSlice = {
    email: "",
    resetPasswordOTP: "",
    authRedirectPath: "/dashboard",
    authUser: {
        firstName: "",
        lastName: "",
        email: "",
        role: "",
        is_two_fa_setup: false,
    },
};

export const authSlice = createSlice({
    name: "auth",
    initialState,
    reducers: {
        setEmail: (state: IAuthSlice, action: PayloadAction<string>) => {
            const { payload } = action;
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
        updateAuthRedirectPath: (
            state: IAuthSlice,
            action: PayloadAction<string>,
        ) => {
            const { payload } = action;
            state.authRedirectPath = payload;
        },
    },
    extraReducers: builder => {
        builder.addMatcher(
            authAPISlice.endpoints.fetchAuthUser.matchFulfilled,
            (state, { payload }) => {
                state.authUser.firstName = payload.data.first_name;
                state.authUser.lastName = payload.data.last_name;
                state.authUser.role = payload.data.role;
                state.authUser.email = payload.data.email;
                state.authUser.is_two_fa_setup = payload.data.is_two_fa_setup;
            },
        );
    },
});

const { actions, reducer } = authSlice;
export const { setEmail, setResetPasswordOTP, updateAuthRedirectPath } =
    actions;

export const getAuthData = (state: RootState): IAuthSlice => state.auth;

export default reducer;
