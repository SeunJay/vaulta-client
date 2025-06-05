import { useFormik } from "formik";
import * as Yup from "yup";

const initialValues = {
    beneficiary: "",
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

const validationSchema = Yup.object().shape({
    beneficiary: Yup.string().required("Beneficiary is required"),
    remarks: Yup.string(),
    invoice: Yup.mixed()
        .notRequired()
        .nullable()
        .test("fileSize", "File size should be less than 4MB", (value: any) => {
            return !value || (value instanceof File && value.size <= FILE_SIZE);
        })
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

const useInstantFXController = () => {
    const instantFXForm = useFormik({
        initialValues,
        validationSchema,
        onSubmit: async values => {
            console.log(values);
        },
    });

    return {
        instantFXForm,
    };
};

export default useInstantFXController;
