import { axiosClient } from "@/apiSlices";
import { useLoginMutation } from "@/apiSlices/auth/authAPISlice";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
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
    const [login, { isLoading }] = useLoginMutation();
    const router = useRouter();

    const loginValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                email: values.email.trim(),
                password: values.password.trim(),
            };
            try {
                const response = await login(payload).unwrap();

                const status = response.data.user.status;
                console.log(status, " status");

                axiosClient.defaults.headers.common["Authorization"] =
                    `Bearer ${response.data.access_token}`;
                localStorage.setItem("accessToken", response.data.access_token);
                localStorage.setItem(
                    "refreshToken",
                    response.data.refresh_token,
                );

                if (!response.data.user.password_changed) {
                    router.push("/create-password");
                } else {
                    router.push("/welcome");
                }

                // if (
                //     status !== "active" &&
                //     !response.data.user.password_changed
                // ) {
                //     router.push("/create-password");
                // } else if (
                //     status !== "active" &&
                //     response.data.user.password_changed
                // ) {
                //     router.push("/welcome");
                // } else {
                //     router.push("/dashboard");
                // }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    return {
        loginValues,
        isLoading,
    };
};

export default useLoginFormController;
