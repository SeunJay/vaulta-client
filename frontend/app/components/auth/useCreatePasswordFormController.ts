import { useUpdatePasswordMutation } from "@/apiSlices/settings/settingsAPISlice";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    old_password: "",
    new_password: "",
    confirmPassword: "",
};

const validationSchema = Yup.object({
    old_password: Yup.string().required("Old password is required"),
    new_password: Yup.string().required("New password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("new_password"), ""], "Passwords must match")
        .required("Confirm Password is required"),
});

const useCreatePasswordFormController = () => {
    const [changePassword, { isLoading }] = useUpdatePasswordMutation();
    const router = useRouter();

    const createPasswordValues = useFormik({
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
                    router.push("/password-created");
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    const passwordValidator = {
        hasOneNumber: /[0-9]/.test(createPasswordValues.values.new_password),
        hasUpperCase: /[A-Z]/.test(createPasswordValues.values.new_password),
        hasSpecialCharacter: /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(
            createPasswordValues.values.new_password,
        ),
        hasMinLength: createPasswordValues.values.new_password.length >= 8,
        hasLowerCase: /[a-z]/.test(createPasswordValues.values.new_password),
    };

    return {
        createPasswordValues,
        isLoading,
        passwordValidator,
    };
};

export default useCreatePasswordFormController;
