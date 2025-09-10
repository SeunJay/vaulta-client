import { useFormik } from "formik";
import * as Yup from "yup";

interface Params {
    balance: number;
}

const FILE_SIZE = 1024 * 1024 * 5; // 4MB max file size
const SUPPORTED_FORMATS = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
];

const getValidationSchema = (balance: number) =>
    Yup.object().shape({
        beneficiary: Yup.string().required("Beneficiary is required"),
        amount: Yup.number()
            .required("Amount is required")
            .moreThan(0, "Amount must be greater than 0")
            .max(balance, "Insufficient balance"),
        remarks: Yup.string()
            .required("Remark is required")
            .min(3, "Remarks must be at least 3 characters"),
        invoice: Yup.mixed()
            .notRequired()
            .nullable()
            .test(
                "fileSize",
                "File size should be less than 5MB",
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

const initialValues = {
    beneficiary: "",
    amount: "",
    remarks: "",
    invoice: null as File | null,
};

const useSinglePayoutController = ({ balance }: Params) => {
    const singlePayoutForm = useFormik({
        initialValues,
        validationSchema: getValidationSchema(balance),
        onSubmit: async values => {
            // Handle form submission
        },
    });

    return {
        singlePayoutForm,
    };
};

export default useSinglePayoutController;
