import { useFormik } from "formik";
import * as Yup from "yup";

interface Params {
    amount: number;
    balance: number;
}

const initialValues = {
    beneficiary: "",
    payment_method: "",
    amount: "",
    remarks: "",
    invoice: null as File | null,
};

const FILE_SIZE = 1024 * 1024 * 4; // 4MB max file size
const SUPPORTED_FORMATS = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
];

const getValidationSchema = (balance: number, amount: number) =>
    Yup.object().shape({
        beneficiary: Yup.string().required("Beneficiary is required"),
        remarks: Yup.string(),
        payment_method: Yup.string(),
        amount: Yup.string().when("payment_method", {
            is: "wallet",
            then: schema =>
                schema.test(
                    "sufficient-balance",
                    "Insufficient wallet balance. Please select another funding method or top up your wallet",
                    function (value) {
                        return amount <= balance;
                    },
                ),
            otherwise: schema => schema.notRequired(),
        }),
        invoice: Yup.mixed()
            .notRequired()
            .nullable()
            .test(
                "fileSize",
                "File size should be less than 4MB",
                (value: any) => {
                    return (
                        !value ||
                        (value instanceof File && value.size <= FILE_SIZE)
                    );
                },
            )
            .test(
                "fileFormat",
                "Only JPG, JPEG, PNG, and PDF are allowed",
                (value: any) => {
                    return (
                        !value ||
                        (value instanceof File &&
                            SUPPORTED_FORMATS.includes(value.type))
                    );
                },
            ),
    });

const useInstantFXController = ({ balance, amount }: Params) => {
    const instantFXForm = useFormik({
        initialValues,
        validationSchema: getValidationSchema(balance, amount),
        onSubmit: async values => {
            console.log(values);
        },
    });

    return {
        instantFXForm,
    };
};

export default useInstantFXController;
