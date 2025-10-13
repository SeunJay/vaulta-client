import {
    useCryptoWalletToExternalWalletPaymentMutation,
    useSinglePayoutMutation,
} from "@/apiSlices/payments/paymentsAPISlice";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";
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
    invoice: File | null | undefined;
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

const cryptoCurrencies = ["USDT", "USDC"];

const useAuthorizePayout = ({
    account_id,
    wallet_id,
    amount,
    token,
    network,
    wallet_address,
    currencyCode,
    narration,
    invoice,
}: Params) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);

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
            const formData = new FormData();

            try {
                setApprovalLoading(true);

                if (isCryptoPayout) {
                    formData.append("amount", values.amount);
                    formData.append("network", values.network);
                    formData.append("token", values.token);
                    formData.append(
                        "external_wallet_id",
                        values.external_wallet_id,
                    );
                    invoice && formData.append("invoice", invoice);
                    formData.append("narration", narration);
                    formData.append("two_fa_code", values.two_fa_code);

                    const response =
                        await cryptoWalletToExternalWalletPayment(
                            formData,
                        ).unwrap();
                    if (response.status === APIStatus.Success) {
                        setApprovalLoading(false);

                        setIsApprovalSuccessful(true);
                    }
                } else {
                    const amount = currencyDetails[currencyCode]?.has_minor
                        ? parseFloat(values.amount) * 100
                        : parseFloat(values.amount);

                    formData.append("amount", amount.toString());
                    formData.append("currency", currencyCode);
                    formData.append("account_id", values.account_id);
                    formData.append("beneficiary_id", wallet_id);
                    invoice && formData.append("invoice", invoice);
                    formData.append("narration", narration);
                    formData.append("two_fa_code", values.two_fa_code);

                    const response = await singlePayout(formData).unwrap();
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
