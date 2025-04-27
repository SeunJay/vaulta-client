import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    email: "",
};

const validationSchema = Yup.object({
    email: Yup.string().required("Email is required").email("Email is invalid"),
});

const useForgotPasswordController = () => {
    const [loading, setLoading] = useState(false);

    const forgotPasswordValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {},
    });

    return {
        forgotPasswordValues,
        loading,
    };
};

export default useForgotPasswordController;
