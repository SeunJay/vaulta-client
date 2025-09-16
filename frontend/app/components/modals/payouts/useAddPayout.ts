import { getFXNarration, getSelectedBeneficiaryId } from "@/redux/fx/fxSlice";
import { useAppSelector } from "@/redux/hook";
import { useFormik } from "formik";
import * as Yup from "yup";

interface Params {
    balance: number;
}

export interface AddPayoutForm {
    beneficiary: string;
    payment_method: string;
    amount?: string;
    remarks: string;
    invoice?: File | null;
}

const initialValues: AddPayoutForm = {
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

const getValidationSchema = (balance: number) =>
    Yup.object().shape({
        beneficiary: Yup.string().required("Beneficiary is required"),
        remarks: Yup.string()
            .required("Remark is required")
            .min(3, "Remark is too short"),
        amount: Yup.string()
            .required("Amount is required")
            .test(
                "sufficient-balance",
                "Insufficient balance",
                function (value) {
                    if (value === undefined || value === null) return true; // skip if empty
                    return Number(value) <= balance;
                },
            ),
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

const useAddPayoutController = ({ balance }: Params) => {
    const selectedBeneficiaryId = useAppSelector(getSelectedBeneficiaryId);
    const remarks = useAppSelector(getFXNarration);

    const addPayoutForm = useFormik({
        initialValues:
            selectedBeneficiaryId !== ""
                ? {
                      ...initialValues,
                      beneficiary: selectedBeneficiaryId,
                      remarks,
                  }
                : initialValues,
        validationSchema: getValidationSchema(balance),
        enableReinitialize: true,
        onSubmit: async values => {},
    });

    return {
        addPayoutForm,
    };
};

export default useAddPayoutController;
