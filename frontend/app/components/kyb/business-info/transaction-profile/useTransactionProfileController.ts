import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus, BaseAPIResponse } from "@/types";
import {
    useSubmitTransactionProfileMutation,
    useResubmitTransactionProfileMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { useParams } from "next/navigation";
import { SubmitTransactionProfileValidationMessage } from "./types";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { TransactionProfilePayload } from "@/apiSlices/kyb/kybAPI.types";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";

const validationSchema = Yup.object().shape({
    expected_annual_turnover: Yup.string()
        .trim()
        .required(
            SubmitTransactionProfileValidationMessage.AnnualTurnoverRequired,
        ),
    expected_monthly_turnover: Yup.string()
        .trim()
        .required(
            SubmitTransactionProfileValidationMessage.MonthlyTurnoverRequired,
        ),
    expected_transaction_currencies: Yup.array()
        .of(Yup.string().trim())
        .min(
            1,
            SubmitTransactionProfileValidationMessage.TransactionCurrencyMinCharacter,
        )
        .required(
            SubmitTransactionProfileValidationMessage.TransactionCurrencyRequired,
        ),
    number_of_monthly_transaction: Yup.string()
        .trim()
        .required(
            SubmitTransactionProfileValidationMessage.NumberOfMonthlyTransactionRequired,
        ),
    purpose_of_account: Yup.string()
        .trim()
        .required(
            SubmitTransactionProfileValidationMessage.PurposeOfAccountRequired,
        ),
    source_of_fund: Yup.string()
        .trim()
        .required(
            SubmitTransactionProfileValidationMessage.SourceOfFundRequired,
        ),
});

const initialValues = {
    expected_annual_turnover: "",
    expected_monthly_turnover: "",
    expected_transaction_currencies: [] as string[],
    number_of_monthly_transaction: "",
    purpose_of_account: "",
    source_of_fund: "",
};

const useTransactionProfileController = () => {
    const params = useParams();
    const id = params.id as string;

    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);

    const [loading, setLoading] = useState(false);
    const [isSuccessful, setIsSuccessful] = useState(false);
    const [kybStatus, setKybStatus] = useState("");

    const [submitTransactionProfile] = useSubmitTransactionProfileMutation();
    const [resubmitTransactionProfile] =
        useResubmitTransactionProfileMutation();

    useEffect(() => {
        if (
            businessInfo !== undefined &&
            businessInfo.data?.kyb?.business_information
                ?.transaction_profile !== undefined
        ) {
            setKybStatus(
                businessInfo.data.kyb.business_information.transaction_profile
                    .status,
            );
        } else {
            setKybStatus("");
        }
    }, [businessInfo]);

    const approvalStatus = useMemo(() => {
        if (!businessInfo) return "";
        return businessInfo?.data.kyb?.business_information?.company_information
            ?.status;
    }, [businessInfo]);

    const transactionProfileValues = useFormik({
        initialValues:
            businessInfo !== undefined
                ? {
                      expected_annual_turnover:
                          businessInfo.data["expected_annual _turnover"],
                      expected_monthly_turnover:
                          businessInfo.data.expected_monthly_turnover,
                      number_of_monthly_transaction:
                          businessInfo.data.number_of_monthly_transaction,
                      expected_transaction_currencies:
                          businessInfo.data.expected_transaction_currencies,
                      purpose_of_account:
                          businessInfo.data.purpose_of_account || "",
                      source_of_fund: businessInfo.data.source_of_fund || "",
                  }
                : initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            try {
                let response = {} as BaseAPIResponse;
                setLoading(true);

                const payload = {
                    id,
                    ...values,
                };

                const streamlinedPayload = removeEmptyObjectKeys(
                    payload,
                ) as TransactionProfilePayload;

                if (kybStatus !== "") {
                    response =
                        await resubmitTransactionProfile(
                            streamlinedPayload,
                        ).unwrap();
                    if (response.status === APIStatus.Success) {
                        setLoading(false);
                        setIsSuccessful(true);
                    }
                } else {
                    response =
                        await submitTransactionProfile(
                            streamlinedPayload,
                        ).unwrap();
                    if (response.status === APIStatus.Success) {
                        setLoading(false);
                        setIsSuccessful(true);
                    }
                }
            } catch (error: any) {
                setLoading(false);
                setIsSuccessful(false);
                toast.error(error.data.message);
            }
        },
    });

    return {
        transactionProfileValues,
        loading,
        isSuccessful,
        kybStatus,
        approvalStatus,
        isFetching,
    };
};

export default useTransactionProfileController;
