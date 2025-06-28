import { KybHistory } from "@/types/business";
import * as Yup from "yup";

const FILE_SIZE = 1024 * 1024 * 4; // 4MB max file size
const SUPPORTED_FORMATS = [
    "image/jpeg",
    "image/png",
    "image/jpg",
    "application/pdf",
];

export interface DefaultDirector {
    id: string;
    business_id: string;
    title: string;
    is_ubo: boolean;
    full_name?: string;
    first_name: string;
    last_name: string;
    middle_name: string;
    phone_number: string;
    gender: string;
    email: string;
    date_of_birth: string;
    valid_id_type: string;
    valid_id_number: string;
    country_of_residence: string;
    citizenship: string;
    bvn?: string;
    address: string;
    state: string;
    city: string;
    postal_code: string;
    shares: number;
    pep: string;
    status: string;
    valid_id_file: File | null;
    proof_of_address_file: File | null;
    valid_id_url: string;
    proof_of_address_url: string;
    history: {
        status: string;
        history: KybHistory[];
    };
}

export const defaultDirector: DefaultDirector = {
    id: "",
    business_id: "",
    title: "",
    is_ubo: false,
    full_name: "",
    first_name: "",
    last_name: "",
    middle_name: "",
    phone_number: "",
    gender: "",
    email: "",
    date_of_birth: "",
    valid_id_type: "",
    valid_id_number: "",
    country_of_residence: "",
    citizenship: "",
    bvn: "",
    address: "",
    state: "",
    city: "",
    postal_code: "",
    shares: 0,
    pep: "",
    status: "",
    valid_id_file: null as File | null,
    proof_of_address_file: null as File | null,
    valid_id_url: "",
    proof_of_address_url: "",
    history: {
        status: "",
        history: [],
    },
};

export const validationSchema = Yup.object().shape({
    title: Yup.string().trim().required("Title is required"),
    first_name: Yup.string().trim().required("First name is required"),
    last_name: Yup.string().trim().required("Last name is required"),
    phone_number: Yup.string().trim().required("Phone number is required"),
    gender: Yup.string().trim().required("Gender is required"),
    email: Yup.string()
        .trim()
        .required("Email is required")
        .email("Email is invalid"),
    date_of_birth: Yup.string().trim().required("Date of birth is required"),
    valid_id_type: Yup.string()
        .trim()
        .required("Govt issued ID type is required"),
    valid_id_number: Yup.string().trim().required("ID number is required"),
    country_of_residence: Yup.string()
        .trim()
        .required("Country of residence is required"),
    citizenship: Yup.string().trim().required("Citizenship is required"),
    bvn: Yup.string().trim().notRequired(),
    address: Yup.string().trim().required("Address is required"),
    state: Yup.string().trim().required("State is required"),
    city: Yup.string().trim().required("City is required"),
    postal_code: Yup.string().trim().required("Postal code is required"),
    shares: Yup.number().when("shareholding", {
        is: "yes",
        then: schema => schema.required("Shares is required"),
        otherwise: schema => schema.notRequired(),
    }),
    pep: Yup.string().trim().required("PEP is required"),
    valid_id_url: Yup.string().trim().optional(),
    proof_of_address_url: Yup.string().trim().optional(),

    valid_id_file: Yup.mixed().when(["valid_id_url"], {
        is: (valid_id_url: string) => !valid_id_url, // Required only if valid_id_url is empty
        then: schema =>
            schema
                .required("Govt ID file is required")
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

    proof_of_address_file: Yup.mixed().when(["proof_of_address_url"], {
        is: (proof_of_address_url: string) => !proof_of_address_url, // Required only if proof_of_address_url is empty
        then: schema =>
            schema
                .required("Proof of address file is required")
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

export interface DirectorInfoValues {
    id: string;
    business_id: string;
    is_ubo: boolean;
    title: string;
    full_name: string;
    phone_number: string;
    gender: string;
    email: string;
    date_of_birth: string;
    valid_id_type: string;
    valid_id_number: string;
    country_of_residence: string;
    citizenship: string;
    bvn: string;
    address: string;
    state: string;
    city: string;
    postal_code: string;
    shares: number;
    pep: string;
    valid_id_file: File | null;
    proof_of_address_file: File | null;
    valid_id_url: string;
    proof_of_address_url: string;
}
