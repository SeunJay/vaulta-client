import { useGenerateAPIKeyMutation } from "@/apiSlices/settings/settingsAPISlice";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

interface InitialValues {
    token: string;
}

export const initialValues: InitialValues = {
    token: "",
};

const validationSchema = Yup.object().shape({
    token: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

const useApproveGenerateAPIKeys = () => {
    const [generateAPIKey] = useGenerateAPIKeyMutation();
    const [apiKey, setApiKey] = useState("");
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);
    const [approvalLoading, setApprovalLoading] = useState(false);

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const generateAPIKeysForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            setApprovalLoading(true);
            const payload = {
                code: values.token,
            };
            try {
                // API call to generate client secret
                const response = await generateAPIKey(payload).unwrap();
                console.log(response);
                setApiKey(response.data.api_key);
                setApprovalLoading(false);
                setIsApprovalSuccessful(true);
            } catch (error: any) {
                setIsApprovalSuccessful(false);
                setApprovalLoading(false);
                toast.error(
                    error.data.message ||
                        "An error occurred while generating API keys.",
                    {
                        position: "top-left",
                    },
                );
            }
        },
    });

    return {
        generateAPIKeysForm,
        approvalLoading,
        isApprovalSuccessful,
        handleSuccessUpdate,
        apiKey,
    };
};

export default useApproveGenerateAPIKeys;
