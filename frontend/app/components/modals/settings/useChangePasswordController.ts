import { useFormik } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus } from "@/types";
import { useUpdatePasswordMutation } from "@/apiSlices/settings/settingsAPISlice";

const initialValues = {
    old_password: "",
    new_password: "",
    confirmPassword: "",
};

const validationSchema = Yup.object().shape({
    new_password: Yup.string().required("New password is required"),
    old_password: Yup.string().required("Old password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("new_password"), ""], "Passwords must match")
        .required("Confirm Password is required"),
});

const useChangePasswordController = () => {
    const [changePassword, { isLoading, isSuccess }] =
        useUpdatePasswordMutation();

    const changePasswordForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                old_password: values.old_password,
                new_password: values.new_password,
            };
            try {
                const response = await changePassword(payload).unwrap();

                if (response.status === APIStatus.Success) {
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    const passwordValidator = {
        hasOneNumber: /[0-9]/.test(changePasswordForm.values.new_password),
        hasUpperCase: /[A-Z]/.test(changePasswordForm.values.new_password),
        hasSpecialCharacter: /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(
            changePasswordForm.values.new_password,
        ),
        hasMinLength: changePasswordForm.values.new_password.length >= 8,
        hasLowerCase: /[a-z]/.test(changePasswordForm.values.new_password),
    };

    return {
        changePasswordForm,
        isLoading,
        isSuccess,
        passwordValidator,
    };
};

export default useChangePasswordController;
