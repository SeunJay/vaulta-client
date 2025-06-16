import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus, BaseAPIResponse } from "@/types";
import { useParams } from "next/navigation";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import {
    useResubmitCompanyInfoMutation,
    useSubmitCompanyInfoMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { CompanyInfoPayload } from "@/apiSlices/kyb/kybAPI.types";
import { SubmitCompanyInfoValidationMessage } from "./types";
import { useAppDispatch } from "@/redux/hook";
import { countryCodeToNameMap, countryNameToCodeMap } from "@/constants/maps";
import { updateBusinessInfoActiveTab } from "@/redux/kyb/kybSlice";

const validationSchema = Yup.object().shape({
    company_name: Yup.string()
        .trim()
        .required(SubmitCompanyInfoValidationMessage.CompanyNameRequired),
    country_of_incorporation: Yup.string()
        .trim()
        .required(
            SubmitCompanyInfoValidationMessage.CountryOfIncorporationRequired,
        ),
    client_countries: Yup.array()
        .of(Yup.string().trim())
        .min(1, SubmitCompanyInfoValidationMessage.ClientCountriesMinCharacter)
        .required(SubmitCompanyInfoValidationMessage.ClientCountriesRequired),
    incorporation_date: Yup.string()
        .trim()
        .required(SubmitCompanyInfoValidationMessage.IncorporationDateRequired),
    incorporation_number: Yup.string()
        .trim()
        .required(
            SubmitCompanyInfoValidationMessage.IncorporationNumberRequired,
        ),
    is_regulated: Yup.string().trim(),
    regulatory_body: Yup.string()
        .trim()
        .when("is_regulated", {
            is: "yes",
            then: schema =>
                schema.required(
                    SubmitCompanyInfoValidationMessage.RegulatoryBodyRequired,
                ),
            otherwise: schema => schema.notRequired(),
        }),
    previous_company_name: Yup.string().trim(),
    registration_type: Yup.string()
        .trim()
        .required(SubmitCompanyInfoValidationMessage.RegistrationTypeRequired),
    tax_number: Yup.string()
        .trim()
        .required(SubmitCompanyInfoValidationMessage.TaxNumberRequired),
});

const initialValues = {
    company_name: "",
    client_countries: [] as string[],
    country_of_incorporation: "",
    incorporation_date: "",
    incorporation_number: "",
    is_regulated: "",
    previous_company_name: "",
    registration_type: "",
    regulatory_body: "",
    tax_number: "",
};

const useCompanyInfoController = () => {
    const params = useParams();
    const id = params.id as string;

    const dispatch = useAppDispatch();

    const { data: businessInfo, isFetching: companyInfoLoading } =
        useFetchBusinessQuery(null);

    const [submitCompanyInfo] = useSubmitCompanyInfoMutation();
    const [resubmitCompanyInfo] = useResubmitCompanyInfoMutation();

    const [loading, setLoading] = useState(false);
    const [isSuccessful, setIsSuccessful] = useState(false);
    const [kybStatus, setKybStatus] = useState("");

    useEffect(() => {
        if (
            businessInfo !== undefined &&
            businessInfo.data.kyb.business_information.company_information !==
                undefined
        ) {
            setKybStatus(
                businessInfo.data.kyb.business_information.company_information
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

    const submitCompanyInfoValues = useFormik({
        initialValues: {
            company_name: businessInfo?.data.company_name || "",
            previous_company_name:
                businessInfo?.data.previous_company_name || "",
            incorporation_number: businessInfo?.data.incorporation_number || "",
            tax_number: businessInfo?.data.tax_number || "",
            regulatory_body: businessInfo?.data.regulatory_body || "",
            registration_type: businessInfo?.data.registration_type || "",
            client_countries: businessInfo?.data.client_countries || [],
            incorporation_date: businessInfo?.data.incorporation_date || "",
            country_of_incorporation: businessInfo?.data
                .country_of_incorporation
                ? countryCodeToNameMap[
                      businessInfo.data.country_of_incorporation
                  ]
                : "",
            is_regulated: businessInfo?.data.regulatory_body ? "yes" : "no",
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            try {
                let payload = {
                    id,
                    client_countries: values.client_countries.map(
                        country => countryNameToCodeMap[country],
                    ),
                    country_of_incorporation:
                        countryNameToCodeMap[values.country_of_incorporation],
                    incorporation_date: values.incorporation_date.split("T")[0],
                    incorporation_number: values.incorporation_number,
                    is_regulated: values.is_regulated === "yes" ? true : false,
                    previous_company_name: values.previous_company_name,
                    registration_type: values.registration_type,
                    regulatory_body: values.regulatory_body,
                    tax_number: values.tax_number,
                };
                const streamlinedPayload = removeEmptyObjectKeys(
                    payload,
                ) as CompanyInfoPayload;

                setLoading(true);

                const mutation = kybStatus
                    ? resubmitCompanyInfo
                    : submitCompanyInfo;
                const response: BaseAPIResponse =
                    await mutation(streamlinedPayload).unwrap();

                if (response.status === APIStatus.Success) {
                    setLoading(false);
                    // dispatch(updateBusinessInfoActiveTab("transaction-info"));
                    setIsSuccessful(true);
                }
            } catch (error: any) {
                setLoading(false);
                setIsSuccessful(false);
                toast.error(error.data.message);
            }
        },
    });

    return {
        submitCompanyInfoValues,
        loading,
        isSuccessful,
        kybStatus,
        companyInfoLoading,
        approvalStatus,
    };
};

export default useCompanyInfoController;
