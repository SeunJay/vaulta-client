import { useAppSelector } from "@/redux/hook";
import {
    getBulkPayoutAccountId,
    getBulkPayoutAmount,
    getBulkPayoutBeneficiaries,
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

const useAuthorizeBulkPayout = () => {
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);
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
                total_amount:
                    beneficiaries[0].currency === "NGN"
                        ? totalAmount * 100
                        : totalAmount,
                beneficiaries: beneficiaries.map(beneficiary => ({
                    id: beneficiary.id,
                    amount:
                        beneficiary.currency === "NGN"
                            ? beneficiary.amount * 100
                            : beneficiary.amount,
                    account_number: beneficiary.account_number,
                    network: beneficiary.network,
                    currency: beneficiary.currency,
                    narration: beneficiary.remarks,
                })),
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
