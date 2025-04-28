import {
    useResendConfirmationEmailMutation,
    useSignUpMutation,
} from "@/apiSlices/auth/authAPISlice";
import { countryNameToCodeMap } from "@/constants/maps";
import { APIStatus } from "@/types";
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
    const [isModalOpen, setIsModalOpen] = useState(false);

    const handleModalVisibility = (status: boolean) => {
        setIsModalOpen(status);
    };

    const [resendConfirmationEmail] = useResendConfirmationEmailMutation();

    const [signUp, { isLoading }] = useSignUpMutation();

    const signUpValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                first_name: values.first_name,
                last_name: values.last_name,
                business_name: values.business_name,
                email: values.business_email,
                phone_number: values.phone_number,
                country: countryNameToCodeMap[values.country],
                business_type: values.business_type,
                website: values.website,
            };

            try {
                const response = await signUp(payload).unwrap();

                if (response.status === APIStatus.Success) {
                    setIsModalOpen(true);
                }
            } catch (error: any) {
                if (error.data.status === "business-email-exists") {
                    const response = await resendConfirmationEmail({
                        email: values.business_email,
                    }).unwrap();
                    if (response.status === APIStatus.Success) {
                        setIsModalOpen(true);
                    }
                } else {
                    toast.error(error.data.message, {
                        position: "top-left",
                    });
                }
            }
        },
    });

    return {
        signUpValues,
        isLoading,
        isModalOpen,
        handleModalVisibility,
    };
};

export default useSignupFormController;
