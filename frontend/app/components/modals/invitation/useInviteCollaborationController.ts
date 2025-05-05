import { useFormik } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

import { APIStatus } from "@/types";
import { useInviteCollaboratorMutation } from "@/apiSlices/auth/authAPISlice";

const validationSchema = Yup.object().shape({
    email: Yup.string().required("Email is required").email("Email is invalid"),
});

const initialValues = {
    email: "",
};

interface Params {
    handler: () => void;
    handleEmailChange: (email: string) => void;
}

const useInviteCollaborationController = ({
    handler,
    handleEmailChange,
}: Params) => {
    const [inviteCollaborator, { isLoading }] = useInviteCollaboratorMutation();
    const formValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                email: values.email,
            };
            handleEmailChange(values.email);
            try {
                const response = await inviteCollaborator(payload).unwrap();
                if (response.status === APIStatus.Success) {
                    handler();
                }
            } catch (error: any) {
                toast.error(error.data.message);
            }
        },
    });

    return {
        formValues,
        isLoading,
    };
};

export default useInviteCollaborationController;
