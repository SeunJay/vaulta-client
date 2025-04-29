import { useSendResetPasswordTokenMutation } from "@/apiSlices/auth/authAPISlice";
import { setEmail } from "@/redux/auth/authSlice";
import { useAppDispatch } from "@/redux/hook";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    email: "",
};

const validationSchema = Yup.object({
    email: Yup.string().required("Email is required").email("Email is invalid"),
});

const useForgotPasswordController = () => {
    const router = useRouter();

    const dispatch = useAppDispatch();

    const [sendResetPasswordToken, { isLoading }] =
        useSendResetPasswordTokenMutation();

    const forgotPasswordValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                email: values.email.trim(),
            };
            try {
                const response = await sendResetPasswordToken(payload).unwrap();
                dispatch(setEmail(payload.email));
                if (response.status === APIStatus.Success) {
                    router.push("/forgot-password-otp");
                }
            } catch (error: any) {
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
