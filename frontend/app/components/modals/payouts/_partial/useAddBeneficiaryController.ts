import { BeneficiaryPayload } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { useCreateBeneficiaryMutation } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import { countryNameToCodeMap } from "@/constants/maps";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

interface Params {
    currencyCode: string;
}

export interface IAddBeneficiaryForm {
    account_name: string;
    country: string;
    // currency: string;
    address: string;
    bank_address: string;
    state: string;
    city: string;
    zip_code: string;
    account_number: string | number;
    swift_code?: string | number;
    sort_code?: string;
    bank_code?: string;
    bank_name?: string;
    routing_number?: string | number;
    ach_account_type: string;
    payment_method: string;
    email: string;
}

const initialValues: IAddBeneficiaryForm = {
    account_name: "Oluwaseun Jayeoba Opeyemi",
    country: "",
    address: "",
    bank_address: "",
    state: "",
    city: "",
    zip_code: "",
    account_number: "",
    swift_code: "",
    sort_code: "",
    bank_code: "",
    bank_name: "",
    routing_number: "",
    ach_account_type: "",
    payment_method: "",
    email: "",
};

interface IValidationSchema {}

const getValidationSchema = ({}: IValidationSchema) =>
    Yup.object({
        account_name: Yup.string().required("Account name is required"),
        country: Yup.string().required("Country is required"),
        // currency: Yup.string().required("Currency is required"),
        email: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("Email is required"),
        }),
        address: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("Address is required"),
        }),
        bank_address: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("Bank address is required"),
        }),
        state: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("State is required"),
        }),
        city: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("City is required"),
        }),
        zip_code: Yup.string().when("payment_method", {
            is: "nuban",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("Zip code is required"),
        }),
        account_number: Yup.number().required("Account number is required"),
        swift_code: Yup.number().when("payment_method", {
            is: "swift",
            then: schema => schema.required("Swift code is required"),
            otherwise: schema => schema.notRequired(),
        }),
        sort_code: Yup.number().when("payment_method", {
            is: "faster-payment",
            then: schema => schema.required("Sort code is required"),
            otherwise: schema => schema.notRequired(),
        }),
        bank_code: Yup.number().notRequired(),
        bank_name: Yup.string().required("Bank name is required"),
        routing_number: Yup.string().when("payment_method", {
            is: "ach",
            then: schema => schema.required("Routing number is required"),
            otherwise: schema => schema.notRequired(),
        }),
        payment_method: Yup.string(),
        ach_account_type: Yup.string().when("payment_method", {
            is: "ach",
            then: schema => schema.required("ACH account type is required"),
            otherwise: schema => schema.notRequired(),
        }),
    });

const useAddBeneficiaryController = ({ currencyCode }: Params) => {
    const [createBeneficiary, { isLoading, isSuccess }] =
        useCreateBeneficiaryMutation();

    const addBeneficiaryForm = useFormik({
        initialValues,
        validationSchema: getValidationSchema({}),
        onSubmit: async values => {
            try {
                const payload = {
                    ...values,
                    currency: currencyCode,
                    country: countryNameToCodeMap[values.country],
                    account_number: values.account_number.toString(),
                    routing_number: values.routing_number
                        ? values.routing_number.toString()
                        : "",
                    bank_code: values.payment_method === "nuban" ? "058" : "",
                };

                const streamlinedPayload = removeEmptyObjectKeys(
                    payload,
                ) as BeneficiaryPayload;

                const response =
                    await createBeneficiary(streamlinedPayload).unwrap();
                console.log(response);

                // if (response.status === APIStatus.Success) {
                // }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    return {
        addBeneficiaryForm,
        isLoading,
        isSuccess,
    };
};

export default useAddBeneficiaryController;
