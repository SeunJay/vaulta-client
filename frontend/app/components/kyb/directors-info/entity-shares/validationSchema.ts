import { KybHistory } from "@/types/business";
import * as Yup from "yup";

const FILE_SIZE = 1024 * 1024 * 4; // 4MB max file size
const SUPPORTED_FORMATS = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
];

export const validationSchema = Yup.object().shape({
    name: Yup.string().trim().required("Entity name is required"),
    address: Yup.string().trim().required("Address is required"),
    country_of_incorporation: Yup.string()
        .trim()
        .required("Country of incorporation is required"),
    country_of_operation: Yup.string()
        .trim()
        .required("Country Of Operation is required"),
    state: Yup.string().trim().required("State is required"),
    incorporation_number: Yup.string()
        .trim()
        .required("Incorporation number is required"),
    incorporation_date: Yup.string()
        .trim()
        .required("Incorporation date is required"),
    status: Yup.string().optional(),
    postal_code: Yup.string().trim().required("Postal code is required"),
    shares_held: Yup.number()
        .required("Shares is required")
        .min(25, "Shares must be at least 25")
        .max(100, "Shares cannot be more than 100"),
    pep: Yup.string().trim().required("PEP is required"),
    incorporation_certificate_url: Yup.string().trim().optional(),
    shareholding_details_url: Yup.string().trim().optional(),
    incorporation_certificate: Yup.mixed().when(
        ["incorporation_certificate_url"],
        {
            is: (valid_id_url: string) => !valid_id_url, // Required only if valid_id_url is empty
            then: schema =>
                schema
                    .required("Incorporation certificate is required")
                    .test(
                        "fileSize",
                        "File size should be less than 4MB",
                        (value: any) => {
                            return (
                                !value ||
                                (value instanceof File &&
                                    value.size <= FILE_SIZE)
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
            otherwise: schema => schema.notRequired(),
        },
    ),
    shareholding_details: Yup.mixed().when(["shareholding_details_url"], {
        is: (proof_of_address_url: string) => !proof_of_address_url, // Required only if proof_of_address_url is empty
        then: schema =>
            schema
                .required("Shareholding details file is required")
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
        otherwise: schema => schema.notRequired(),
    }),
});

export interface EntitySharesValues {
    name: string;
    address: string;
    country_of_incorporation: string;
    country_of_operation: string;
    state: string;
    incorporation_number: string;
    status?: string;
    postal_code: string;
    shares_held: number;
    pep: string;
    incorporation_certificate: File | null;
    shareholding_details: File | null;
}

export interface DefaultEntity {
    id: string;
    business_id: string;
    name: string;
    address: string;
    country_of_incorporation: string;
    incorporation_date: string;
    country_of_operation: string;
    state: string;
    incorporation_number: string;
    status: string;
    postal_code: string;
    shares_held: number;
    pep: string;
    incorporation_certificate: File | null;
    shareholding_details: File | null;
    incorporation_certificate_url: string;
    shareholding_details_url: string;
    history: {
        status: string;
        history: KybHistory[];
    };
}

export const defaultEntity: DefaultEntity = {
    id: "",
    business_id: "",
    name: "",
    address: "",
    country_of_incorporation: "",
    country_of_operation: "",
    state: "",
    incorporation_number: "",
    incorporation_date: "",
    status: "",
    postal_code: "",
    shares_held: 0,
    pep: "",
    incorporation_certificate: null as File | null,
    shareholding_details: null as File | null,
    incorporation_certificate_url: "",
    shareholding_details_url: "",
    history: {
        status: "",
        history: [],
    },
};
