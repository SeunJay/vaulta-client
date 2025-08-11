import { useFormik } from "formik";
import { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus, BaseAPIResponse } from "@/types";
import { useParams } from "next/navigation";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import {
    useSubmitContactPersonInfoMutation,
    useResubmitContactPersonInfoMutation,
} from "@/apiSlices/kyb/kybAPISlice";
import { ContactPersonInfoPayload } from "@/apiSlices/kyb/kybAPI.types";
import { SubmitContactPersonInfoValidationMessage } from "./types";
import { KybHistory } from "@/types/business";
import { updateDirectorsInfoActiveTab } from "@/redux/kyb/kybSlice";
import { useAppDispatch } from "@/redux/hook";

// -------------------- Validation Schema --------------------
const validationSchema = Yup.object().shape({
    first_name: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.FirstNameRequired),
    last_name: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.LastNameRequired),
    email: Yup.string()
        .trim()
        .email(SubmitContactPersonInfoValidationMessage.EmailInvalid)
        .required(SubmitContactPersonInfoValidationMessage.EmailRequired),
    gender: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.GenderRequired),
    phone_number: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.PhoneNumberRequired),
    date_of_birth: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.DateRequired),
    government_issued_id_number: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.IdRequired),
    government_issued_id_type: Yup.string()
        .trim()
        .required(SubmitContactPersonInfoValidationMessage.IdTypeRequired),
});

// -------------------- Initial Values --------------------
const defaultValues = {
    first_name: "",
    last_name: "",
    email: "",
    gender: "",
    phone_number: "",
    date_of_birth: "",
    government_issued_id_number: "",
    government_issued_id_type: "",
};

const useContactPersonInfoController = () => {
    const { id } = useParams() as { id: string };
    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);

    const [submitContactPersonInfo] = useSubmitContactPersonInfoMutation();
    const [resubmitContactPersonInfo] = useResubmitContactPersonInfoMutation();

    const dispatch = useAppDispatch();

    const [loading, setLoading] = useState(false);
    const [isSuccessful, setIsSuccessful] = useState(false);
    const [countryPhoneNumber, setCountryPhoneNumber] = useState("");
    const [areAllApproved, setAreAllApproved] = useState(false);
    const [isBusinessInfoSignedOff, setIsBusinessInfoSignedOff] =
        useState(false);

    const companyData = businessInfo?.data;
    const contactInfo =
        companyData?.kyb?.business_information?.contact_person_information;
    const kybStatus = contactInfo?.status || "";

    // -------------------- Prepopulate + Status Extraction --------------------
    useEffect(() => {
        const contactInfo =
            businessInfo?.data.kyb?.business_information
                ?.contact_person_information;
        if (!businessInfo || !contactInfo) {
            return;
        }

        let stageStatuses = Object.values(
            businessInfo.data.kyb.business_information,
        )
            .slice(0, 4)
            .map(stage => stage.status);
        stageStatuses = [...stageStatuses.slice(0, 2), stageStatuses[3]];

        setAreAllApproved(stageStatuses.every(status => status === "approved"));
        setIsBusinessInfoSignedOff(
            businessInfo.data.kyb.business_information.signed_off,
        );
    }, [businessInfo]);

    const history: KybHistory = useMemo(() => {
        if (kybStatus === "disputed" || kybStatus === "rejected") {
            const histories = contactInfo?.history || [];
            return histories[histories.length - 1] || ({} as KybHistory);
        }
        return {} as KybHistory;
    }, [kybStatus, contactInfo]);

    const approvalStatus = useMemo(() => {
        if (!businessInfo) return "";
        return businessInfo?.data.kyb?.business_information
            ?.contact_person_information?.status;
    }, [businessInfo]);

    // -------------------- Memoized Initial Values --------------------
    const initialValues = useMemo(() => {
        if (!businessInfo || !businessInfo.data?.contact_person_phone_number) {
            return defaultValues;
        }

        return {
            first_name: businessInfo.data?.contact_person_first_name || "",
            last_name: businessInfo.data?.contact_person_last_name || "",
            email: businessInfo.data?.contact_person_email || "",
            gender: businessInfo.data?.contact_person_gender || "",
            phone_number:
                businessInfo.data?.contact_person_phone_number.replace(
                    "+",
                    "",
                ) || "",
            date_of_birth:
                businessInfo.data?.contact_person_date_of_birth || "",
            government_issued_id_number:
                businessInfo.data?.contact_person_government_issued_id_number ||
                "",
            government_issued_id_type:
                businessInfo.data?.contact_person_government_issued_id_type ||
                "",
        };
    }, [businessInfo]);

    // -------------------- Formik Handler --------------------
    const contactPersonInfoValues = useFormik({
        initialValues,
        validationSchema,
        enableReinitialize: true,
        onSubmit: async values => {
            setLoading(true);
            const payload: ContactPersonInfoPayload = {
                ...values,
                date_of_birth: values.date_of_birth.split("T")[0],
            };

            try {
                const mutation = kybStatus
                    ? resubmitContactPersonInfo
                    : submitContactPersonInfo;
                const response: BaseAPIResponse =
                    await mutation(payload).unwrap();

                if (response.status === APIStatus.Success) {
                    setLoading(false);
                    setIsSuccessful(true);
                    dispatch(updateDirectorsInfoActiveTab("director-info"));
                }
            } catch (error: any) {
                setIsSuccessful(false);
                toast.error(error.data?.message || "Submission failed");
            } finally {
                setLoading(false);
            }
        },
    });

    return {
        contactPersonInfoValues,
        loading,
        isSuccessful,
        kybStatus,
        isFetching,
        countryPhoneNumber,
        areAllApproved,
        isBusinessInfoSignedOff,
        approvalStatus,
        history,
    };
};

export default useContactPersonInfoController;
