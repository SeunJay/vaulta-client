import { apiService, axiosClient } from "@/apiSlices";
import { LoggedInUserResponse } from "@/apiSlices/auth/authAPI.types";
import { authAPISlice } from "@/apiSlices/auth/authAPISlice";
import { useAuth } from "@/context/AuthContext";
import { getAuthData } from "@/redux/auth/authSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    email: "",
    password: "",
};

const validationSchema = Yup.object().shape({
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Email is invalid"),
    password: Yup.string().trim().required("Password is required"),
});

const useLoginFormController = () => {
    const { authRedirectPath } = useAppSelector(getAuthData);
    const [isLoading, setIsLoading] = useState(false);
    const router = useRouter();
    const { updateAuthStatus } = useAuth();

    const dispatch = useAppDispatch();

    const loginValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                email: values.email.trim(),
                password: values.password.trim(),
            };
            try {
                setIsLoading(true);
                const response = await axiosClient.post<LoggedInUserResponse>(
                    "/auth/login",
                    payload,
                );

                const businessStatus = response.data.data.user.business_status;

                axiosClient.defaults.headers.common["Authorization"] =
                    `Bearer ${response.data.data.access_token}`;
                localStorage.setItem(
                    "accessToken",
                    response.data.data.access_token,
                );
                localStorage.setItem(
                    "refreshToken",
                    response.data.data.refresh_token,
                );

                setIsLoading(false);
                updateAuthStatus(true);

                dispatch(
                    authAPISlice.endpoints.fetchAuthUser.initiate(null, {
                        forceRefetch: true,
                    }),
                );

                if (
                    businessStatus !== "active" &&
                    !response.data.data.user.password_changed
                ) {
                    router.push("/create-password");
                } else if (
                    businessStatus !== "active" &&
                    response.data.data.user.password_changed
                ) {
                    router.push("/welcome");
                } else {
                    router.push(
                        authRedirectPath ? authRedirectPath : "/dashboard",
                    );
                }
            } catch (error: any) {
                setIsLoading(false);
                toast.error(error.response.data.message, {
                    position: "top-left",
                });
                return;
            }
        },
    });

    return {
        loginValues,
        isLoading,
    };
};

export default useLoginFormController;
