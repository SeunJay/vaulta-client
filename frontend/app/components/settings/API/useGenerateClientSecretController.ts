import { useFormik } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    client_id: "",
    client_secret: "",
};

const validationSchema = Yup.object().shape({
    client_id: Yup.string().trim(),
    client_secret: Yup.string().trim(),
});

const useGenerateClientSecretController = () => {
    const generateClientSecretValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            const payload = {
                client_id: values.client_id.trim(),
                client_secret: values.client_secret.trim(),
            };
            console.log(payload);
            try {
                // API call to generate client secret
            } catch (error) {
                toast.error(
                    "An error occurred while generating client secret.",
                );
            }
        },
    });

    return {
        generateClientSecretValues,
    };
};

export default useGenerateClientSecretController;
