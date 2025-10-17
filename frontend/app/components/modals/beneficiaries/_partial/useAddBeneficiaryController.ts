import { BeneficiaryPayload } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { useCreateBeneficiaryMutation } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import { countryNameToCodeMap } from "@/constants/maps";
import { removeEmptyObjectKeys } from "@/lib/utils";
import { useFormik } from "formik";
import { toast } from "react-toastify";
import { getValidationSchema, IAddBeneficiaryForm } from "./validationSchema";
import { useCreateCryptoBeneficiaryMutation } from "@/apiSlices/external-wallet/externalWalletAPISlice";

interface Params {
    currencyCode: string;
}

const initialValues: IAddBeneficiaryForm = {
    account_name: "",
    wallet_name: "",
    country: "",
    currency: "",
    address: "",
    bank_address: "",
    state: "",
    city: "",
    zip_code: "",
    network: "",
    account_number: "",
    asset: "",
    wallet_address: "",
    swift_code: "",
    sepa_swift_code: "",
    sort_code: "",
    bank_code: "",
    bank_name: "",
    routing_number: "",
    wire_routing_number: "",
    swift_routing_number: "",
    ach_account_type: "",
    payment_method: "",
    email: "",
    mobile_number: "",
    momo_provider: "",
    first_name: "",
    last_name: "",
};

const buildPayload = (
    values: IAddBeneficiaryForm,
    currencyCode: string,
): BeneficiaryPayload => {
    const { payment_method } = values;

    const routing_number =
        payment_method === "ach"
            ? values.routing_number
            : payment_method === "wire"
              ? values.wire_routing_number
              : payment_method === "swift"
                ? values.swift_routing_number
                : "";

    const payload = {
        ...values,
        currency: values.currency,
        account_name:
            values.payment_method === "bank-account"
                ? `${values.last_name} ${values.first_name}`
                : values.payment_method === "mobile-money"
                  ? `${values.last_name} ${values.first_name}`
                  : values.account_name,
        first_name: "",
        last_name: "",
        mobile_number:
            values.payment_method === "mobile-money"
                ? values.mobile_number
                : "",
        country: countryNameToCodeMap[values.country],
        account_number: values.account_number.toString(),
        routing_number: routing_number?.toString(),
        bank_code: payment_method === "nuban" ? values.bank_code : "",
        swift_code:
            payment_method === "swift"
                ? values.swift_code
                : values.sepa_swift_code,
    };

    return removeEmptyObjectKeys(payload) as BeneficiaryPayload;
};

const useAddBeneficiaryController = ({ currencyCode }: Params) => {
    const [createBeneficiary, { isLoading, isSuccess }] =
        useCreateBeneficiaryMutation();

    const [
        createCryptoBeneficiary,
        {
            isLoading: isAddCryptoBeneficiaryLoading,
            isSuccess: isAddCryptoBeneficiarySuccess,
        },
    ] = useCreateCryptoBeneficiaryMutation();

    const addBeneficiaryForm = useFormik({
        initialValues,
        validationSchema: getValidationSchema({}),
        onSubmit: async values => {
            const isCryptoBeneficiary = values.payment_method === "crypto";
            try {
                if (isCryptoBeneficiary) {
                    const payload = {
                        wallet_name: values.wallet_name as string,
                        wallet_address: values.wallet_address,
                        token: values.asset,
                        network: values.network,
                    };

                    await createCryptoBeneficiary(payload).unwrap();
                } else {
                    const payload = buildPayload(values, currencyCode);

                    await createBeneficiary(payload).unwrap();
                }
            } catch (error: any) {
                toast.error(error.data.message, {
                    position: "top-left",
                });
            }
        },
    });

    return {
        addBeneficiaryForm,
        isLoading: isLoading || isAddCryptoBeneficiaryLoading,
        isSuccess: isSuccess || isAddCryptoBeneficiarySuccess,
        resetForm: addBeneficiaryForm.resetForm,
    };
};

export default useAddBeneficiaryController;
