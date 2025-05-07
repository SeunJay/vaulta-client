import { APIStatus } from "@/types";
import { useFormik } from "formik";
import * as Yup from "yup";

const initialValues = {
    network: "",
    token: "",
};

const validationSchema = Yup.object({
    network: Yup.string().required("Network is required"),
    token: Yup.string().required("Token is required"),
});

const useCreateCryptoWalletController = () => {
    const createCryptoWalletValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            console.log(values);
        },
    });

    return {
        createCryptoWalletValues,
    };
};

export default useCreateCryptoWalletController;
