import { useAppSelector } from "@/redux/hook";
import {
    getBeneficiariesFile,
    getBulkPayoutAccountId,
    getBulkPayoutAmount,
    getBulkPayoutBeneficiaries,
    getBulkPayoutExternalBeneficiaries,
} from "@/redux/payout/payoutSlice";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

interface AuthorizePayoutFormValues {
    two_fa_code: string;
}

export const initialValues: AuthorizePayoutFormValues = {
    two_fa_code: "",
};

const validationSchema = Yup.object().shape({
    two_fa_code: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

const cryptoCurrencies = ["USDT", "USDC"];

const useAuthorizeBulkPayout = () => {
    const beneficiariesFile = useAppSelector(getBeneficiariesFile);
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);
    const externalBeneficiaries = useAppSelector(
        getBulkPayoutExternalBeneficiaries,
    );
    const totalAmount = useAppSelector(getBulkPayoutAmount);
    const account_id = useAppSelector(getBulkPayoutAccountId);
    const [isApprovalSuccessful, setIsApprovalSuccessful] = useState(false);

    const handleSuccessUpdate = (status: boolean) => {
        setIsApprovalSuccessful(status);
    };

    const authorizeBulkPayoutFormik = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                account_id,
                two_fa_code: values.two_fa_code,
                externalIds: externalBeneficiaries.map(
                    beneficiary => beneficiary.id,
                ),
                externalAmounts: externalBeneficiaries.map(beneficiary =>
                    !cryptoCurrencies.includes(
                        externalBeneficiaries[0].currency,
                    )
                        ? beneficiary.amount * 100
                        : beneficiary.amount,
                ),
                externalNarration: externalBeneficiaries.map(
                    beneficiary => beneficiary.remarks,
                ),
                total_amount: !cryptoCurrencies.includes(
                    beneficiaries[0].currency,
                )
                    ? totalAmount * 100
                    : totalAmount,
                beneficiariesFile,
            };

            console.log(payload, " authorize bulk payout payload");
        },
    });

    return {
        authorizeBulkPayoutFormik,
        isLoading: false,
        isSuccess: false,
        handleSuccessUpdate,
    };
};

export default useAuthorizeBulkPayout;
