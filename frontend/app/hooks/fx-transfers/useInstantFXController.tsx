import { getFXNarration, getSelectedBeneficiaryId } from "@/redux/fx/fxSlice";
import { useAppSelector } from "@/redux/hook";
import { useFormik } from "formik";
import * as Yup from "yup";

interface Params {
    amount: number;
    balance: number;
}

export interface InstantFXForm {
    beneficiary: string;
    payment_method: string;
    amount?: string;
    remarks: string;
    invoice?: File | null;
}

const initialValues: InstantFXForm = {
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
        remarks: Yup.string().required("Remark is required"),
        payment_method: Yup.string(),
        amount: Yup.string().when("payment_method", {
            is: (value: string) => ["NGN", "USDT", "USDC"].includes(value),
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
    const selectedBeneficiaryId = useAppSelector(getSelectedBeneficiaryId);
    const remarks = useAppSelector(getFXNarration);

    const instantFXForm = useFormik({
        initialValues:
            selectedBeneficiaryId !== ""
                ? {
                      ...initialValues,
                      beneficiary: selectedBeneficiaryId,
                      remarks,
                  }
                : initialValues,
        validationSchema: getValidationSchema(balance, amount),
        enableReinitialize: true,
        onSubmit: async values => {},
    });

    return {
        instantFXForm,
    };
};

export default useInstantFXController;
