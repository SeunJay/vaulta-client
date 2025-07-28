import {
    CryptoPaymentPayload,
    InternalPaymentPayload,
} from "@/apiSlices/payments/paymentsAPI.types";
import {
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
} from "@/apiSlices/payments/paymentsAPISlice";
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
    account_id: string;
    beneficiary_id: string;
    narration: string;
}

interface AuthorizePayoutFormValues {
    amount: string;
    external_wallet_id: string;
    network: string;
    token: string;
    account_id: string;
    beneficiary_id: string;
    two_fa_code: string;
}

export const initialValues: AuthorizePayoutFormValues = {
    amount: "",
    external_wallet_id: "",
    network: "",
    token: "",
    account_id: "",
    beneficiary_id: "",
    two_fa_code: "",
};

const validationSchema = Yup.object().shape({
    amount: Yup.string().trim().required("Amount is required"),
    external_wallet_id: Yup.string().trim().notRequired(),
    network: Yup.string().trim().notRequired(),
    token: Yup.string().trim().notRequired(),
    account_id: Yup.string().trim().notRequired(),
    beneficiary_id: Yup.string().trim().notRequired(),
    from_currency: Yup.string().trim().notRequired(),
    two_fa_code: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

const useAuthorizePayout = ({
    account_id,
    wallet_id,
    amount,
    token,
    network,
    wallet_address,
    currencyCode,
    narration,
}: Params) => {
    const [approvalLoading, setApprovalLoading] = useState(false);
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);

    const [cryptoWalletToExternalWalletPayment] =
        useCryptoWalletToExternalWalletPaymentMutation();

    const [singlePayout] = useSinglePayoutMutation();

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const authorizePayout = useFormik({
        initialValues: {
            ...initialValues,
            account_id: account_id,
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

            try {
                setApprovalLoading(true);

                if (isCryptoPayout) {
                    const payload = {
                        amount: parseFloat(values.amount),
                        narration,
                        token: values.token,
                        two_fa_code: values.two_fa_code,
                        network: values.network,
                        external_wallet_id: values.external_wallet_id,
                    } as CryptoPaymentPayload;

                    const response =
                        await cryptoWalletToExternalWalletPayment(
                            payload,
                        ).unwrap();
                    if (response.status === APIStatus.Success) {
                        setApprovalLoading(false);

                        setIsApprovalSuccessful(true);
                    }
                } else {
                    const payload = {
                        amount:
                            currencyCode === "NGN"
                                ? parseFloat(values.amount) * 100
                                : parseFloat(values.amount),
                        two_fa_code: values.two_fa_code,
                        currency: currencyCode,
                        account_id: values.account_id,
                        beneficiary_id: wallet_id,
                        narration,
                    };


                    const response = await singlePayout(payload).unwrap();
                    if (response.status === APIStatus.Success) {
                        setApprovalLoading(false);

                        setIsApprovalSuccessful(true);
                    }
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
