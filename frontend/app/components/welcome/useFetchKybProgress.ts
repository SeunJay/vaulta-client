import { DocumentsUpload } from "@/apiSlices/business/businessAPI.types";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { useEffect, useState } from "react";

// Utility to calculate percentage of approved items
const calculateProgress = (data: any, totalFields: number): number => {
    if (!data) return 0;
    const approvedCount = Object.values(data).filter(
        (item: any) => item?.status === "approved",
    ).length;
    return Math.ceil((approvedCount / totalFields) * 100);
};

// Removes irrelevant keys from documents
const getCleanDocumentsUpload = (
    doc: DocumentsUpload,
): Omit<DocumentsUpload, "UploadHistory" | "signed_off"> => {
    const { UploadHistory, signed_off, ...rest } = doc;
    return rest;
};

// Calculates document upload progress
const calculateDocumentsProgress = (
    documentsUpload?: DocumentsUpload,
): number => {
    if (!documentsUpload) return 0;

    const cleanedDocs = getCleanDocumentsUpload(documentsUpload);
    const uploadedCount = Object.values(cleanedDocs).filter(Boolean).length;
    const TOTAL_DOCS = 11;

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

    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);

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

        setSignedOffStatus({
            businessInfo: business_information?.signed_off ?? false,
            directorInfo: directors_information?.signed_off ?? false,
            documentsUpload: documents_upload?.signed_off ?? false,
        });
    }, [businessInfo]);

    return {
        isFetching,
        businessInfoProgress,
        directorsInfoProgress,
        uploadedDocsProgress,
        signedOffStatus,
        businessInfo,
    };
};

export default useFetchKybProgress;
