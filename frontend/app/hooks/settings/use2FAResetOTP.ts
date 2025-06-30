import { useConfirmEmailMutation } from "@/apiSlices/auth/authAPISlice";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

export const initialValues = {
    token: "",
};

const validationSchema = Yup.object().shape({
    token: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

interface Params {
    email: string;
}

const use2FAResetOTP = ({ email }: Params) => {
    const [isLoading, setIsLoading] = useState(false);
    const [isSuccessful, setIsSuccessful] = useState(false);

    const handleSuccessUpdate = (status: boolean) => {
        setIsSuccessful(status);
    };

    const [confirmEmail] = useConfirmEmailMutation();

    const twoFAResetOTPValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            try {
                setIsLoading(true);
                const payload = {
                    email,
                    ...values,
                };

                setIsSuccessful(true);

                // const response = await confirmEmail(payload).unwrap();
                // if (response) {
                //     setIsLoading(false);
                //     setIsSuccessful(true);
                // }
            } catch (error: any) {
                setIsLoading(false);
                toast.error(error.data.message);
            }
        },
    });

    return {
        twoFAResetOTPValues,
        isLoading,
        isSuccessful,
        handleSuccessUpdate,
    };
};

export default use2FAResetOTP;
