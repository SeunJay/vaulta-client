import { axiosClient } from "@/apiSlices";
import { setEmail } from "@/redux/auth/authSlice";
import { useAppDispatch } from "@/redux/hook";
import { APIStatus, BaseAPIResponse } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    email: "",
};

const validationSchema = Yup.object({
    email: Yup.string().required("Email is required").email("Email is invalid"),
});

const useForgotPasswordController = () => {
    const [isLoading, setIsLoading] = useState(false);

    const router = useRouter();

    const dispatch = useAppDispatch();

    const forgotPasswordValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                email: values.email.trim(),
            };
            try {
                setIsLoading(true);
                const response = await axiosClient.patch<BaseAPIResponse>(
                    "/auth/reset-password",
                    payload,
                );
                dispatch(setEmail(payload.email));
                setIsLoading(false);
                if (response.data.status === APIStatus.Success) {
                    router.push("/forgot-password-otp");
                }
            } catch (error: any) {
                setIsLoading(false);
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    return {
        forgotPasswordValues,
        isLoading,
    };
};

export default useForgotPasswordController;
