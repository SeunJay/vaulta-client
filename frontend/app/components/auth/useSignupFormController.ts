import { axiosClient } from "@/apiSlices";
import { useResendConfirmationEmailMutation } from "@/apiSlices/auth/authAPISlice";
import { countryNameToCodeMap } from "@/constants/maps";
import { APIStatus, BaseAPIResponse } from "@/types";
import { useFormik } from "formik";
import { useRouter } from "next/navigation";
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
    description: "",
    other_business_type: "",
    website: "",
    isChecked: false,
};

const validationSchema = Yup.object().shape({
    first_name: Yup.string().trim().required("First name is required"),
    last_name: Yup.string().trim().required("Last name is required"),
    business_name: Yup.string().trim().required("Business name is required"),
    description: Yup.string()
        .trim()
        .required("Business description is required"),
    business_email: Yup.string()
        .trim()
        .required("Business email is required")
        .email("Email is invalid"),
    phone_number: Yup.string().trim().required("Phone number is required"),
    country: Yup.string().trim().required("Country is required"),
    business_type: Yup.string().trim().required("Business type is required"),
    other_business_type: Yup.string()
        .trim()
        .when("business_type", {
            is: "others",
            then: schema => schema.required("Other business type is required"),
            otherwise: schema => schema.notRequired(),
        }),
    website: Yup.string().trim().url("Website is invalid"),
    isChecked: Yup.boolean(),
});

const useSignupFormController = () => {
    const [isLoading, setIsLoading] = useState(false);
    const [isModalOpen, setIsModalOpen] = useState(false);

    const router = useRouter();

    const handleModalVisibility = (status: boolean) => {
        setIsModalOpen(status);
    };

    const [resendConfirmationEmail] = useResendConfirmationEmailMutation();

    const signUpValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const isWebsiteIncomplete =
                values.website.trim() === "https://" ||
                values.website.trim() === "https//" ||
                values.website.trim() === "";

            const payload: Record<string, any> = {
                first_name: values.first_name,
                last_name: values.last_name,
                business_name: values.business_name,
                email: values.business_email,
                phone_number: values.phone_number,
                country: countryNameToCodeMap[values.country],
                business_type: values.business_type,
                description: values.description,
                other_business_type: values.other_business_type,
            };

            if (!isWebsiteIncomplete) payload.website = values.website.trim();

            try {
                setIsLoading(true);
                const response = await axiosClient.post<BaseAPIResponse>(
                    "/auth/business-sign-up",
                    payload,
                );

                if (response.data.status === APIStatus.Success) {
                    setIsLoading(false);
                    setIsModalOpen(true);
                }
            } catch (error: any) {
                setIsLoading(false);
                if (error.response.data.status === "business-email-exists") {
                    const payload = {
                        email: values.business_email,
                    };
                    const response = await axiosClient.post<BaseAPIResponse>(
                        "/auth/resend-confirmation-email",
                        payload,
                    );
                    if (response.data.status === APIStatus.Success) {
                        setIsModalOpen(true);
                    }
                } else if (
                    error.response.data.status === "business-email-confirmed"
                ) {
                    toast.error(error.response.data.message, {
                        position: "top-left",
                    });
                    router.push("/login");
                } else {
                    // error.data.message
                    toast.error(error.response.data.message, {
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
