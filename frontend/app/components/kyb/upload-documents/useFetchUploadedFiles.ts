import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { useFetchAllDocumentsQuery } from "@/apiSlices/kyb/kybAPISlice";
import { fetchFileFromUrl } from "@/lib/utils";
import { BusinessDocument, KybHistory } from "@/types/business";
import { useParams } from "next/navigation";
import { useEffect, useMemo, useState } from "react";
import { streamLineRequiredKYBDocs } from ".";

const useFetchUploadedFiles = () => {
    const params = useParams();
    const id = params.id as string;

    const [uploadedFiles, setUploadedFiles] = useState<File[]>([]);

    const { data, isFetching } = useFetchAllDocumentsQuery(null);
    const { data: businessInfo } = useFetchBusinessQuery(null);

    let kybDocuments = data?.data.documents || [];
    const uploadSignoffStatus =
        businessInfo?.data?.kyb?.documents_upload?.signed_off || false;

    const documentsUpload = businessInfo?.data?.kyb?.documents_upload;
    const uploadHistory =
        businessInfo?.data.kyb.documents_upload?.UploadHistory;

    console.log(uploadHistory, " uploadHistory");

    const history: KybHistory = useMemo(() => {
        if (uploadHistory !== undefined) {
            const lastItem = uploadHistory
                ? uploadHistory.history[uploadHistory.history.length - 1]
                : {} as KybHistory;

            // lastItem.decision.toLowerCase() === "disputed" ||
            // lastItem.decision.toLowerCase() === "rejected"
            //     ? lastItem
            //     : ({} as KybHistory);
            return lastItem;
        }
        return {} as KybHistory;
    }, [businessInfo]);

    const areAllUploaded = useMemo(() => {
        if (!documentsUpload) return false;
        const requiredDocs = streamLineRequiredKYBDocs(documentsUpload);
        return (
            Object.values(requiredDocs).length === 3 &&
            Object.values(requiredDocs).every(status => Boolean(status))
        );
    }, [documentsUpload]);

    const fetchFiles = async (kybDocuments: BusinessDocument[]) => {
        if (kybDocuments.length == 0) return;
        try {
            const docsPromises = kybDocuments.map(async doc => {
                const file = await fetchFileFromUrl(doc.url);

                return file;
            });

            const docs = await Promise.all(docsPromises);

            setUploadedFiles(docs.filter((doc): doc is File => doc !== null));
        } catch (error) {
            console.log(error);
        }
    };

    useEffect(() => {
        fetchFiles(kybDocuments);
    }, [kybDocuments]);

    return {
        uploadedFiles,
        kybDocuments,
        uploadSignoffStatus,
        areAllUploaded,
        isFetching,
        history,
    };
};

export default useFetchUploadedFiles;
