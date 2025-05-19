import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

export interface IAddBeneficiaryForm {
    name: string;
    country: string;
    currency: string;
    address: string;
    state: string;
    city: string;
    zipCode: string;
    accountNumber?: string | number;
    bicCode?: string | number;
    sortCode?: string;
    bankCode?: string;
    bankName?: string;
}

const initialValues: IAddBeneficiaryForm = {
    name: "",
    country: "",
    currency: "",
    address: "",
    state: "",
    city: "",
    zipCode: "",
    accountNumber: "",
    bicCode: "",
    sortCode: "",
    bankCode: "",
    bankName: "",
};

const validationSchema = Yup.object({
    name: Yup.string().required("Account name is required"),
    country: Yup.string().required("Country is required"),
    currency: Yup.string().required("Currency is required"),
    address: Yup.string().required("Address is required"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    zipCode: Yup.string().required("Zip code is required"),
    accountNumber: Yup.number().notRequired(),
    bicCode: Yup.number().notRequired(),
    sortCode: Yup.number().notRequired(),
    bankCode: Yup.number().notRequired(),
    bankName: Yup.string().notRequired(),
});

const useAddBeneficiaryController = () => {
    const [isLoading, setIsLoading] = useState(false);

    const addBeneficiaryForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            try {
                console.log(values);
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
    };
};

export default useAddBeneficiaryController;
