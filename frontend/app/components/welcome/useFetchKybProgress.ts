import { DocumentsUpload } from "@/apiSlices/business/businessAPI.types";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { useEffect, useState } from "react";
import useDirectorInfoController from "../kyb/directors-info/director-info/useDirectorInfoController";
import useEntitySharesController from "../kyb/directors-info/entity-shares/useEntitySharesController";

interface RequiredDocs {
    certificate_of_incorporation: boolean;
    proof_of_business_address: boolean;
    wolfsberg_questionnaire: boolean;
}

// Utility to calculate percentage of approved items
const calculateProgress = (data: any, totalFields: number): number => {
    if (!data) return 0;
    const approvedCount = Object.values(data).filter(
        (item: any) => item?.status === "approved",
    ).length;
    return Math.ceil((approvedCount / totalFields) * 100);
};

// Removes irrelevant keys from documents
const getCleanDocumentsUpload = (doc: DocumentsUpload): RequiredDocs => {
    const { UploadHistory, signed_off, ...rest } = doc;
    const {
        anti_money_laundering,
        attestation,
        financial_statement,
        certificate_copy_of_memorandum,
        regulatory_license_of_operation,
        shareholding_structure,
        tax_identification_number,
        source_of_funds,
        ...docsRest
    } = rest;
    return docsRest;
};

// Calculates document upload progress
const calculateDocumentsProgress = (
    documentsUpload?: DocumentsUpload,
): number => {
    if (!documentsUpload) return 0;

    const cleanedDocs = getCleanDocumentsUpload(documentsUpload);
    const uploadedCount = Object.values(cleanedDocs).filter(Boolean).length;
    const TOTAL_DOCS = 3;

    return Math.ceil((uploadedCount / TOTAL_DOCS) * 100);
};

const useFetchKybProgress = () => {
    const [businessInfoProgress, setBusinessInfoProgress] = useState(0);
    const [directorsInfoProgress, setDirectorsInfoProgress] = useState(0);
    const [uploadedDocsProgress, setUploadedDocsProgress] = useState(0);

    const [signedOffStatus, setSignedOffStatus] = useState({
        businessInfo: false,
        directorInfo: false,
        documentsUpload: false,
    });

    const [isFlagged, setIsFlagged] = useState({
        businessInfo: false,
        directorInfo: false,
        documentsUpload: false,
    });

    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);
    const {
        directorInfoValues: {
            values: { directors },
        },
    } = useDirectorInfoController();
    const {
        entityWithSharesValues: {
            values: { entities },
        },
    } = useEntitySharesController();

    useEffect(() => {
        if (!businessInfo?.data.kyb) return;

        const {
            business_information,
            directors_information,
            documents_upload,
        } = businessInfo.data.kyb;

        setBusinessInfoProgress(calculateProgress(business_information, 4));
        setDirectorsInfoProgress(calculateProgress(directors_information, 3));
        setUploadedDocsProgress(calculateDocumentsProgress(documents_upload));

        // const {
        //     UploadHistory: { history },
        // } = documents_upload;

        setSignedOffStatus({
            businessInfo: business_information?.signed_off ?? false,
            directorInfo: directors_information?.signed_off ?? false,
            documentsUpload: documents_upload?.signed_off ?? false,
        });

        const {
            company_information,
            transaction_profile,
            entity_address,
            contact_person_information,
        } = business_information;

        const businessInfoKybStatus = {
            company: company_information?.status || "",
            transaction: transaction_profile?.status || "",
            entity: entity_address?.status || "",
            contact: contact_person_information?.status || "",
        };

        const directorStatus = directors.some(
            director =>
                director.history.status.toLowerCase() === "disputed" ||
                director.history.status.toLowerCase() === "rejected",
        );

        const entityStatus = entities.some(
            entity =>
                entity.history.status.toLowerCase() === "disputed" ||
                entity.history.status.toLowerCase() === "rejected",
        );

        const bioStatus =
            directors_information?.biometric_verification?.status.toLowerCase() ===
                "disputed" ||
            directors_information.biometric_verification?.status.toLowerCase() ===
                "rejected";

        const directorsInfoStatus = directorStatus || entityStatus || bioStatus;

        const documentsUploadStatus =
            documents_upload.UploadHistory?.history?.some(
                item =>
                    item.decision.toLowerCase() === "disputed" ||
                    item.decision.toLowerCase() === "rejected",
            );

        setIsFlagged({
            businessInfo: Object.values(businessInfoKybStatus).some(
                val =>
                    val.toLowerCase() === "disputed" ||
                    val.toLowerCase() === "rejected",
            ),
            directorInfo: directorsInfoStatus,
            documentsUpload: documentsUploadStatus,
        });
    }, [businessInfo, directors]);

    return {
        isFetching,
        businessInfoProgress,
        directorsInfoProgress,
        uploadedDocsProgress,
        signedOffStatus,
        businessInfo,
        isFlagged,
    };
};

export default useFetchKybProgress;
