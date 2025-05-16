import { useFormik } from "formik";
import * as Yup from "yup";

const FILE_SIZE = 1024 * 1024 * 4; // 4MB max file size
const SUPPORTED_FORMATS = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
];

const validationSchema = Yup.object().shape({
    amount: Yup.number().required("Amount is required"),
    remarks: Yup.string(),
    invoice: Yup.mixed()
        .notRequired()
        .nullable()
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
    amount: "",
    remarks: "",
    invoice: null as File | null,
};

const useSinglePayoutController = () => {
    const singlePayoutForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            // Handle form submission
            console.log("Form submitted with values:", values);
        },
    });

    return {
        singlePayoutForm,
    };
};

export default useSinglePayoutController;
