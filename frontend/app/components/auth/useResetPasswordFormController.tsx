import { useResetPasswordMutation } from "@/apiSlices/auth/authAPISlice";
import { getAuthData } from "@/redux/auth/authSlice";
import { useAppSelector } from "@/redux/hook";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    password: "",
    confirmPassword: "",
};

const validationSchema = Yup.object({
    password: Yup.string().required("Password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), ""], "Passwords must match")
        .required("Confirm Password is required"),
});

const useResetPasswordFormController = () => {
    const { email, resetPasswordOTP } = useAppSelector(getAuthData);
    const [resetPassword, { isLoading }] = useResetPasswordMutation();
    const router = useRouter();

    const resetPasswordValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                password: values.password,
                email,
                token: resetPasswordOTP,
            };
            try {
                const response = await resetPassword(payload).unwrap();

                if (response.status === APIStatus.Success) {
                    router.push("/password-reset");
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    const passwordValidator = {
        hasOneNumber: /[0-9]/.test(resetPasswordValues.values.password),
        hasUpperCase: /[A-Z]/.test(resetPasswordValues.values.password),
        hasSpecialCharacter: /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(
            resetPasswordValues.values.password,
        ),
        hasMinLength: resetPasswordValues.values.password.length >= 8,
        hasLowerCase: /[a-z]/.test(resetPasswordValues.values.password),
    };

    return {
        resetPasswordValues,
        isLoading,
        passwordValidator,
    };
};

export default useResetPasswordFormController;
