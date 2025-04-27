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

const useVerifyEmailFormik = ({ email }: Params) => {
    const [verifyLoading, setVerifyLoading] = useState(false);
    const [verifySuccessful, setVerifySuccessful] = useState(false);

    const handleSuccessUpdate = (status: boolean) => {
        setVerifySuccessful(status);
    };

    const verifyEmailValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {},
    });

    return {
        verifyEmailValues,
        verifyLoading,
        verifySuccessful,
        handleSuccessUpdate,
    };
};

export default useVerifyEmailFormik;
