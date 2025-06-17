import { useAcceptInviteMutation } from "@/apiSlices/auth/authAPISlice";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { useRouter, useSearchParams } from "next/navigation";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    first_name: "",
    last_name: "",
    password: "",
    confirmPassword: "",
};

const validationSchema = Yup.object({
    first_name: Yup.string().required("First name is required"),
    last_name: Yup.string().required("Last name is required"),
    password: Yup.string().required("Password is required"),
    confirmPassword: Yup.string()
        .oneOf([Yup.ref("password"), ""], "Passwords must match")
        .required("Confirm Password is required"),
});

const useAcceptInvitationController = () => {
    const searchParams = useSearchParams();
    const stateToken = searchParams.get("stateToken") as string;

    const [acceptInvitation, { isLoading, isSuccess }] =
        useAcceptInviteMutation();
    const router = useRouter();

    const acceptInvitationForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                first_name: values.first_name,
                last_name: values.last_name,
                password: values.password,
                stateToken,
            };
            try {
                const response = await acceptInvitation(payload).unwrap();

                if (response.status === APIStatus.Success) {
                    router.push("/login");
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    const passwordValidator = {
        hasOneNumber: /[0-9]/.test(acceptInvitationForm.values.password),
        hasUpperCase: /[A-Z]/.test(acceptInvitationForm.values.password),
        hasSpecialCharacter: /^(?=.*[!@#$%^&*()_+{}\\[\]:;<>,.?~\\/\\|])/g.test(
            acceptInvitationForm.values.password,
        ),
        hasMinLength: acceptInvitationForm.values.password.length >= 8,
        hasLowerCase: /[a-z]/.test(acceptInvitationForm.values.password),
    };

    return {
        acceptInvitationForm,
        isLoading,
        passwordValidator,
        isSuccess,
    };
};

export default useAcceptInvitationController;
