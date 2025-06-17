import { BusinessDocument, DocumentsUpload } from "@/types/business";

export const reorderUploadedDocs = (
    documents: { type: string; label: string }[],
    uploadedDocs: {
        id: string;
        business_id: string;
        document_type: string;
        url: string;
        created_at: string;
        updated_at: string;
    }[],
) => {
    const orderMap = new Map(documents.map((doc, index) => [doc.type, index]));

    return [...uploadedDocs].sort((a, b) => {
        return (
            (orderMap.get(a.document_type) ?? Infinity) -
            (orderMap.get(b.document_type) ?? Infinity)
        );
    });
};

export const formDocTypeToUrlMap = (uploadedDocs: BusinessDocument[]) => {
    let map: Record<string, string> = {};

    uploadedDocs.forEach(doc => {
        map = {
            ...map,
            [doc.document_type]: doc.url,
        };
    });

    return map;
};

export const streamLineRequiredKYBDocs = (docs: DocumentsUpload) => {
    const {
        attestation,
        tax_identification_number,
        regulatory_license_of_operation,
        anti_money_laundering,
        signed_off,
        UploadHistory,
        shareholding_structure,
        certificate_copy_of_memorandum,
        financial_statement,
        source_of_funds,
        ...rest
    } = docs;

    return rest;
};
