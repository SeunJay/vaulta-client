import { InstantFXPayload } from "@/apiSlices/payments/paymentsAPI.types";
import { useInstantFXMutation } from "@/apiSlices/payments/paymentsAPISlice";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

export const initialValues = {
    token: "",
    source_id: "",
    destination_id: "",
    from_network: "",
};

const validationSchema = Yup.object().shape({
    token: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

interface Params {
    source_id: string;
    destination_id: string;
    paymentMethod: string;
    from_network: string;
    to_network: string;
    from_currency: string;
    to_currency: string;
    narration: string;
    transfer_funding_source_type: string;
    from_amount: number;
}

const cryptoCurrencies = ["USDT", "USDC"];

const useApproveInstantFXTransfer = ({
    source_id,
    destination_id,
    paymentMethod,
    from_network,
    to_network,
    from_currency,
    narration,
    to_currency,
    from_amount,
    transfer_funding_source_type,
}: Params) => {
    const [approvalLoading, setApprovalLoading] = useState(false);
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);

    const [instantFX, { isLoading, isSuccess }] = useInstantFXMutation();

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const approveInstantFXTransfer = useFormik({
        initialValues: {
            source_id,
            destination_id,
            token: "",
            from_network,
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            const payload = {
                source_id,
                destination_id,
                source: cryptoCurrencies.includes(from_currency)
                    ? "crypto-wallet"
                    : "account",
                destination: cryptoCurrencies.includes(to_currency)
                    ? "external-wallet"
                    : "beneficiary",
                from_network,
                to_network,
                from_currency,
                to_currency,
                narration,
                two_fa_code: values.token,
                source_type: transfer_funding_source_type,
                from_amount,
            };

            const streamlinedPayload = removeEmptyObjectKeys(
                payload,
            ) as InstantFXPayload;

            try {
                setApprovalLoading(true);
                const response = await instantFX(streamlinedPayload).unwrap();

                if (response.status === APIStatus.Success) {
                    setApprovalLoading(false);
                    setIsApprovalSuccessful(true);
                }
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
