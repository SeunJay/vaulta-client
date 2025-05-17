import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    name: "",
    country: "",
    currency: "2",
    address: "",
    state: "",
    city: "",
    zipCode: "",
};

const validationSchema = Yup.object({
    name: Yup.string().required("Account name is required"),
    country: Yup.string().required("Country is required"),
    // currency: Yup.string().required("Currency is required"),
    address: Yup.string().required("Address is required"),
    state: Yup.string().required("State is required"),
    city: Yup.string().required("City is required"),
    zipCode: Yup.string().required("Zip code is required"),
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
