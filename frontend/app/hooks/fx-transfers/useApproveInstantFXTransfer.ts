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

const useApproveInstantFXTransfer = () => {
    const [approvalLoading, setApprovalLoading] = useState(false);
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const approveInstantFXTransfer = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                ...values,
            };

            try {
                // setApprovalLoading(true);
                setIsApprovalSuccessful(true);
            } catch (error: any) {
                setApprovalLoading(false);
                setIsApprovalSuccessful(false);
                toast.error(error.data.message);
            }
        },
    });

    return {
        approveInstantFXTransfer,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    };
};

export default useApproveInstantFXTransfer;
