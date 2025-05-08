import { useCreateCryptoWalletMutation } from "@/apiSlices/crypto-wallet/cryptoWalletAPISlice";
import { APIStatus } from "@/types";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import * as Yup from "yup";

const initialValues = {
    network: "",
    token: "",
};

const validationSchema = Yup.object({
    network: Yup.string().required("Network is required"),
    token: Yup.string().required("Token is required"),
});

interface Params {
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const useCreateCryptoWalletController = ({
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Params) => {
    const [createCryptoWallet, { isLoading }] = useCreateCryptoWalletMutation();
    const createCryptoWalletValues = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            try {
                const response = await createCryptoWallet(values).unwrap();

                if (response.status === APIStatus.Success) {
                    handleConfirmModalVisibility(true);
                    handleModalVisibility(false);
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    return {
        createCryptoWalletValues,
        isLoading,
    };
};

export default useCreateCryptoWalletController;
