import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    email: "",
    password: "",
};

const validationSchema = Yup.object().shape({
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Email is invalid"),
    password: Yup.string().trim().required("Password is required"),
});

const useLoginFormController = () => {
    const [loading, setLoading] = useState(false);

    const loginValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {},
    });

    return {
        loginValues,
        loading,
    };
};

export default useLoginFormController;
