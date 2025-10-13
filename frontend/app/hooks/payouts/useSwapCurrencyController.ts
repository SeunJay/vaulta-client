import { SwapCurrencyPayload } from "@/apiSlices/payments/paymentsAPI.types";
import { useSwapCurrencyMutation } from "@/apiSlices/payments/paymentsAPISlice";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";
import { APIStatus } from "@/types";
import { TransactionSource } from "@/types/payout";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

interface Params {
    senderBalance: number;
    destination_id: string;
    from_amount: number;
    from_currency: string;
    from_network?: string;
    narration: string;
    source_id: string;
    to_currency: string;
    to_network?: string;
    two_fa_code: string;
}

interface SwapCurrencyForm {
    destination_id: string;
    from_amount: string;
    from_currency: string;
    from_network?: string;
    narration: string;
    source_id: string;
    to_currency: string;
    to_network?: string;
    two_fa_code: string;
}

export const initialValues: SwapCurrencyForm = {
    from_amount: "",
    from_network: "",
    to_network: "",
    destination_id: "",
    source_id: "",
    from_currency: "",
    to_currency: "",
    narration: "",
    two_fa_code: "",
};

const getValidationSchema = (balance: number) =>
    Yup.object().shape({
        from_amount: Yup.string().required("Amount is required"),
        destination: Yup.string().trim().notRequired(),
        source: Yup.string().trim().notRequired(),
        from_network: Yup.string().trim().notRequired(),
        to_network: Yup.string().trim().notRequired(),
        destination_id: Yup.string().trim().notRequired(),

        source_id: Yup.string().trim().notRequired(),
        from_currency: Yup.string().trim().notRequired(),
        to_currency: Yup.string().trim().notRequired(),
        narration: Yup.string().trim().notRequired(),
        two_fa_code: Yup.string()
            .trim()
            .min(6, "OTP must be 6 characters")
            .max(6, "OTP must be 6 characters"),
    });

const useSwapCurrencyController = ({ senderBalance, ...rest }: Params) => {
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);
    const currencyDetails = useAppSelector(getCurrencyDetails);

    const [swapCurrency, { isLoading }] = useSwapCurrencyMutation();

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };
    const swapCurrencyForm = useFormik({
        initialValues: {
            ...rest,
        },
        validationSchema: getValidationSchema(senderBalance),
        enableReinitialize: true,
        onSubmit: async values => {
            const cryptoCurrencies = ["USDC", "USDT"];
            const source = cryptoCurrencies.includes(values.from_currency)
                ? TransactionSource.CryptoWallet
                : TransactionSource.Account;
            const destination = cryptoCurrencies.includes(values.to_currency)
                ? TransactionSource.CryptoWallet
                : TransactionSource.Account;

            const payload = {
                source,
                destination,
                ...values,
                from_amount: currencyDetails[values.from_currency]?.has_minor
                    ? values.from_amount * 100
                    : values.from_amount,
                narration: "Swap",
            };

            const streamlinedPayload = removeEmptyObjectKeys(
                payload,
            ) as SwapCurrencyPayload;

            try {
                const response =
                    await swapCurrency(streamlinedPayload).unwrap();
                if (response.status === APIStatus.Success) {
                    setIsApprovalSuccessful(true);
                }
            } catch (error: any) {
                setIsApprovalSuccessful(false);
                toast.error(error.data.message);
            }
        },
    });

    return {
        swapCurrencyForm,
        approvalLoading: isLoading,
        isApprovalSuccessful,
        handleSuccessUpdate,
    };
};

export default useSwapCurrencyController;
