import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus, BaseAPIResponse } from "@/types";
import { useParams } from "next/navigation";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";

import {
    useSubmitEntityAddressMutation,
    useResubmitEntityAddressMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { EntityAddressPayload } from "@/apiSlices/kyb/kybAPI.types";
import { SubmitEntityAddressValidationMessage } from "./types";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { KybHistory } from "@/types/business";

const initialValues = {
    city: "",
    country_of_operation: "",
    full_business_address: "",
    operational_address: "",
    postal_code: "",
    same_as_office_address: false,
    state: "",
};

const validationSchema = Yup.object().shape({
    country_of_operation: Yup.string()
        .trim()
        .required(
            SubmitEntityAddressValidationMessage.CountryOfOperationRequired,
        ),
    state: Yup.string()
        .trim()
        .required(SubmitEntityAddressValidationMessage.StateRequired),
    city: Yup.string()
        .trim()
        .required(SubmitEntityAddressValidationMessage.CityRequired),
    full_business_address: Yup.string()
        .trim()
        .required(SubmitEntityAddressValidationMessage.BusinessAddressRequired),
    postal_code: Yup.string()
        .trim()
        .required(SubmitEntityAddressValidationMessage.PostalCodeRequired),
    operational_address: Yup.string().trim().notRequired(),
    same_as_office_address: Yup.boolean().default(false).notRequired(),
});

const useEntityAddressController = () => {
    const params = useParams();
    const id = params.id as string;

    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);

    const [submitEntityAddress] = useSubmitEntityAddressMutation();
    const [resubmitEntityAddress] = useResubmitEntityAddressMutation();

    const [loading, setLoading] = useState(false);
    const [isSuccessful, setIsSuccessful] = useState(false);

    const companyData = businessInfo?.data;
    const kybInfo = companyData?.kyb?.business_information?.entity_address;
    const kybStatus = kybInfo?.status || "";

    const approvalStatus = useMemo(() => {
        if (!businessInfo) return "";
        return businessInfo?.data.kyb?.business_information?.entity_address
            ?.status;
    }, [businessInfo]);

    const history: KybHistory = useMemo(() => {
        if (kybStatus === "disputed" || kybStatus === "rejected") {
            const histories = kybInfo?.history || [];
            return histories[histories.length - 1] || ({} as KybHistory);
        }
        return {} as KybHistory;
    }, [kybStatus, kybInfo]);

    const entityAddressValues = useFormik({
        initialValues: {
            country_of_operation:
                businessInfo?.data.country_of_incorporation || "",
            state: businessInfo?.data.state || "",
            city: businessInfo?.data.city || "",
            full_business_address:
                businessInfo?.data.full_business_address || "",
            postal_code: businessInfo?.data.postal_code || "",
            operational_address: businessInfo?.data.operational_address || "",
            same_as_office_address: Boolean(
                businessInfo?.data.operational_address,
            )
                ? true
                : false,
        },
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            try {
                let payload = {
                    id,
                    ...values,
                };

                const streamlinedPayload = removeEmptyObjectKeys(
                    payload,
                ) as EntityAddressPayload;

                setLoading(true);

                let response = {} as BaseAPIResponse;

                if (kybStatus !== "") {
                    response =
                        await resubmitEntityAddress(
                            streamlinedPayload,
                        ).unwrap();
                    if (response.status === APIStatus.Success) {
                        setLoading(false);
                        setIsSuccessful(true);
                    }
                } else {
                    response =
                        await submitEntityAddress(streamlinedPayload).unwrap();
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
        entityAddressValues,
        loading,
        isSuccessful,
        kybStatus,
        isFetching,
        approvalStatus,
        history,
    };
};

export default useEntityAddressController;
