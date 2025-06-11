import { useCryptoWalletToExternalWalletPaymentMutation } from "@/apiSlices/payments/paymentsAPISlice";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

interface Params {
    amount: string;
    wallet_address: string;
    wallet_id: string;
    token: string;
    network: string;
    currencyCode: string;
}

interface AuthorizePayoutFormValues {
    amount: string;
    external_wallet_id: string;
    network: string;
    token: string;
    two_fa_code: string;
}

export const initialValues: AuthorizePayoutFormValues = {
    amount: "",
    external_wallet_id: "",
    network: "",
    token: "",
    two_fa_code: "",
};

const validationSchema = Yup.object().shape({
    amount: Yup.string().trim().required("Amount is required"),
    external_wallet_id: Yup.string().trim().notRequired(),
    network: Yup.string().trim().notRequired(),
    token: Yup.string().trim().notRequired(),
    two_fa_code: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

const useAuthorizePayout = ({
    wallet_id,
    amount,
    token,
    network,
    wallet_address,
    currencyCode,
}: Params) => {
    const [approvalLoading, setApprovalLoading] = useState(false);
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);

    const [cryptoWalletToExternalWalletPayment] =
        useCryptoWalletToExternalWalletPaymentMutation();

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const authorizePayout = useFormik({
        initialValues: {
            ...initialValues,
            amount,
            wallet_address,
            external_wallet_id: wallet_id,
            token,
            network,
            two_fa_code: "",
        },
        enableReinitialize: true,
        validationSchema,
        onSubmit: async values => {
            const isCryptoPayout =
                currencyCode === "USDT" || currencyCode === "USDC";

            const payload = {
                ...values,
                amount: parseFloat(values.amount),
                narration: "Narration for payout",
            };

            console.log("Payload for Authorize Payout: ", payload);

            try {
                setApprovalLoading(true);
                const response =
                    await cryptoWalletToExternalWalletPayment(payload).unwrap();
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
        authorizePayout,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    };
};

export default useAuthorizePayout;
