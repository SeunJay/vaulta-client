import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    first_name: "",
    last_name: "",
    business_name: "",
    business_email: "",
    phone_number: "",
    country: "",
    business_type: "",
    website: "https://",
    isChecked: false,
};

const validationSchema = Yup.object().shape({
    first_name: Yup.string().trim().required("First name is required"),
    last_name: Yup.string().trim().required("Last name is required"),
    business_name: Yup.string().trim().required("Business name is required"),
    business_email: Yup.string()
        .trim()
        .required("Business email is required")
        .email("Email is invalid"),
    phone_number: Yup.string().trim().required("Phone number is required"),
    country: Yup.string().trim().required("Country is required"),
    business_type: Yup.string().trim().required("Business type is required"),
    website: Yup.string()
        .trim()
        .required("Website is required")
        .url("Website is invalid"),
    isChecked: Yup.boolean(),
});

const useSignupFormController = () => {
    const [loading, setLoading] = useState(false);

    const signUpValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {},
    });

    return {
        signUpValues,
        loading,
    };
};

export default useSignupFormController;
