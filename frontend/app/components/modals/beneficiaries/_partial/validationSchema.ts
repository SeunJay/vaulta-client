import * as Yup from "yup";

export const beneficiaryAddressRequiredMethods = [
    "ach",
    "swift",
    "sepa",
    "wire",
    "faster-payment",
];

interface IValidationSchema {}

export interface IAddBeneficiaryForm {
    account_name: string;
    wallet_name?: string;
    country: string;
    currency: string;
    address: string;
    bank_address: string;
    state: string;
    city: string;
    zip_code: string;
    account_number: string;
    swift_code?: string | number;
    sepa_swift_code?: string | number;
    sort_code?: string;
    bank_code?: string;
    bank_name: string;
    network: string;
    routing_number?: string | number;
    asset: string;
    wallet_address: string;
    wire_routing_number?: string | number;
    swift_routing_number?: string | number;
    ach_account_type: string;
    payment_method: string;
    email: string;
    mobile_number?: string;
    momo_provider: string;
    first_name: string;
    last_name: string;
}

export const getValidationSchema = ({}: IValidationSchema) =>
    Yup.object({
        account_name: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("Account name is required");
            }
        }),
        wallet_name: Yup.string().when("payment_method", {
            is: "crypto",
            then: schema => schema.required("Wallet name is required"),
            otherwise: schema => schema.notRequired(),
        }),
        country: Yup.string().when("payment_method", {
            is: "crypto",
            then: schema => schema.notRequired(),
            otherwise: schema => schema.required("Country is required"),
        }),
        // currency: Yup.string().required("Currency is required"),
        email: Yup.string()
            .email("Email is invalid")
            .when("payment_method", (value, schema) => {
                const paymentMethod = value as unknown as string[];

                switch (paymentMethod[0]) {
                    case "nuban":
                        return schema.notRequired();
                    case "banktransfer":
                        return schema.notRequired();
                    case "bank-account":
                        return schema.notRequired();
                    case "mobile-money":
                        return schema.notRequired();
                    case "crypto":
                        return schema.notRequired();
                    default:
                        return schema.required("Email is required");
                }
            }),
        asset: Yup.string().when("payment_method", {
            is: "crypto",
            then: schema => schema.required("Asset is required"),
            otherwise: schema => schema.notRequired(),
        }),
        network: Yup.string().when("payment_method", {
            is: "crypto",
            then: schema => schema.required("Network is required"),
            otherwise: schema => schema.notRequired(),
        }),
        wallet_address: Yup.string().when("payment_method", {
            is: "crypto",
            then: schema => schema.required("Wallet is required"),
            otherwise: schema => schema.notRequired(),
        }),
        address: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "banktransfer":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("Address is required");
            }
        }),
        bank_address: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "banktransfer":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("Bank address is required");
            }
        }),
        state: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "banktransfer":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("State is required");
            }
        }),
        city: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "banktransfer":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("City is required");
            }
        }),
        zip_code: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema.notRequired();
                case "mobile-money":
                    return schema.notRequired();
                case "bank-account":
                    return schema.notRequired();
                case "banktransfer":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("Zip code is required");
            }
        }),
        account_number: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "nuban":
                    return schema
                        .min(
                            10,
                            "NUBAN account number must be exactly 10 digits",
                        )
                        .max(
                            10,
                            "NUBAN account number must be exactly 10 digits",
                        )
                        .required("Account number is required");
                case "swift":
                    return schema
                        .min(
                            8,
                            "SWIFT account number must be at least 8 digits",
                        )
                        .max(
                            34,
                            "SWIFT account number cannot be more than 34 digits",
                        )
                        .required("Account number is required");
                case "sepa":
                    return schema
                        .min(
                            8,
                            "SWIFT account number must be at least 8 digits",
                        )
                        .max(
                            34,
                            "SWIFT account number cannot be more than 34 digits",
                        )
                        .required("Account number is required");
                case "mobile-money":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema
                        .min(8, "Account number must be at least 8 digits")
                        .max(12, "Account number cannot exceed 12 digits")
                        .required("Account number is required");
            }
        }),
        swift_code: Yup.string().when("payment_method", {
            is: "swift",
            then: schema => schema.required("Swift code is required"),
            otherwise: schema => schema.notRequired(),
        }),
        sepa_swift_code: Yup.string().when("payment_method", {
            is: "sepa",
            then: schema => schema.required("Swift code is required"),
            otherwise: schema => schema.notRequired(),
        }),
        sort_code: Yup.string()
            .min(6, "Sort code must be exactly 6 digits")
            .max(6, "Sort code must be exactly 6 digits")
            .when("payment_method", {
                is: "faster-payment",
                then: schema => schema.required("Sort code is required"),
                otherwise: schema => schema.notRequired(),
            }),
        mobile_number: Yup.string()
            .min(8, "Mobile number must be at least 8 digits")
            .when("payment_method", {
                is: "mobile-money",
                then: schema => schema.required("Mobile Number is required"),
                otherwise: schema => schema.notRequired(),
            }),
        bank_code: Yup.string().notRequired(),
        bank_name: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "mobile-money":
                    return schema.notRequired();
                case "crypto":
                    return schema.notRequired();
                default:
                    return schema.required("Bank name is required");
            }
        }),
        routing_number: Yup.string()
            .min(9, "Routing number must be exactly 9 digits")
            .max(9, "Routing number must be exactly 9 digits")
            .when("payment_method", {
                is: "ach",
                then: schema => schema.required("Routing number is required"),
                otherwise: schema => schema.notRequired(),
            }),
        wire_routing_number: Yup.string()
            .min(9, "Routing number must be exactly 9 digits")
            .max(9, "Routing number must be exactly 9 digits")
            .when("payment_method", {
                is: "wire",
                then: schema => schema.required("Routing number is required"),
                otherwise: schema => schema.notRequired(),
            }),
        swift_routing_number: Yup.string()
            .min(9, "Routing number must be exactly 9 digits")
            .max(9, "Routing number must be exactly 9 digits")
            .when("payment_method", {
                is: "swift",
                then: schema => schema.required("Routing number is required"),
                otherwise: schema => schema.notRequired(),
            }),
        momo_provider: Yup.string().when("payment_method", {
            is: "mobile-money",
            then: schema => schema.required("Provider is required"),
            otherwise: schema => schema.notRequired(),
        }),
        first_name: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "mobile-money":
                    return schema.required("First name is required");
                case "bank-account":
                    return schema.required("First name is required");
                default:
                    return schema.notRequired();
            }
        }),
        last_name: Yup.string().when("payment_method", (value, schema) => {
            const paymentMethod = value as unknown as string[];

            switch (paymentMethod[0]) {
                case "mobile-money":
                    return schema.required("Last name is required");
                case "bank-account":
                    return schema.required("Last name is required");
                default:
                    return schema.notRequired();
            }
        }),
        payment_method: Yup.string(),
        ach_account_type: Yup.string().when("payment_method", {
            is: "ach",
            then: schema => schema.required("ACH account type is required"),
            otherwise: schema => schema.notRequired(),
        }),
    });
