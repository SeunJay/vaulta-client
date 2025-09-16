import { useAppSelector } from "@/redux/hook";
import { getBulkPayoutBeneficiaries } from "@/redux/payout/payoutSlice";
import { useFormik } from "formik";
import { useMemo } from "react";
import * as Yup from "yup";

interface Params {
    id: string;
    balance: number;
}

interface UpdatePayoutForm {
    beneficiary: string;
    payment_method: string;
    amount?: string;
    remarks: string;
    invoice?: File | null;
}

const initialValues: UpdatePayoutForm = {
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
            // .required("Amount is required")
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

const useUpdatePayoutController = ({ id, balance }: Params) => {
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);

    const beneficiaryInfo = useMemo(() => {
        const exists = beneficiaries.find(b => b.id === id);
        if (!exists) return initialValues;

        return {
            beneficiary: exists.id,
            payment_method: exists.payment_method,
            amount: exists.amount.toString(),
            remarks: exists.remarks,
            invoice: exists.invoice,
        };
    }, [beneficiaries, id]);

    const updatePayoutForm = useFormik<UpdatePayoutForm>({
        initialValues: {
            beneficiary: beneficiaryInfo?.beneficiary,
            payment_method: beneficiaryInfo?.payment_method,
            amount: beneficiaryInfo?.amount,
            remarks: beneficiaryInfo?.remarks,
            invoice: beneficiaryInfo?.invoice,
        },
        // initialValues,
        validationSchema: getValidationSchema(balance),
        enableReinitialize: true,
        onSubmit: async values => {},
    });

    return {
        updatePayoutForm,
    };
};

export default useUpdatePayoutController;
