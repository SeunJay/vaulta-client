import { useFormik } from "formik";
import { useState } from "react";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    password: "",
    confirmPassword: "",
};

const validationSchema = Yup.object({
    password: Yup.string().required("Password is required"),
    // .min(8, "Password must be at least 8 characters long")
    // .test(
    //     "has-alphanumeric",
    //     "Password must have at least one number",
    //     value => /[0-9]/.test(value),
    // )
    // .test(
    //     "has-special-character",
    //     "Password must have at least one special character",
    //     value => /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(value),
    // )
    // .test(
    //     "has-uppercase",
    //     "Password must have at least one uppercase character",
    //     value => /[A-Z]/.test(value),
    // )
    // .test(
    //     "has-lowercase",
    //     "Password must have at least one lower case",
    //     value => /[a-z]/.test(value),
    // ),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), ""], "Passwords must match")
        .required("Confirm Password is required"),
});

const useCreatePasswordFormController = () => {
    const [loading, setLoading] = useState(false);

    const createPasswordValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {},
    });

    const passwordValidator = {
        hasOneNumber: /[0-9]/.test(createPasswordValues.values.password),
        hasUpperCase: /[A-Z]/.test(createPasswordValues.values.password),
        hasSpecialCharacter: /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(
            createPasswordValues.values.password,
        ),
        hasMinLength: createPasswordValues.values.password.length >= 8,
        hasLowerCase: /[a-z]/.test(createPasswordValues.values.password),
    };

    return {
        createPasswordValues,
        loading,
        passwordValidator
    };
};

export default useCreatePasswordFormController;
