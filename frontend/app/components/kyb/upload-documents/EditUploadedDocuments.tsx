import CustomFileInput from "@/components/form/custom-file-input/CustomFileInput";
import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import { KybDocuments } from "@/enums/kyb";
import React from "react";
import useFetchUploadedFiles from "./useFetchUploadedFiles";
import { formDocTypeToUrlMap } from ".";

interface Props {
    updateEditMode: (status: boolean) => void;
}

const documents = [
    {
        type: KybDocuments.CertificateOfIncorporation,
        label: "Certificate Of Incorporation",
        isRequired: true,
        isDownload: false,
    },
    {
        type: KybDocuments.RegulatoryLicenseOfOperation,
        label: "Regulatory License of Operation",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.CertificateCopyOfMemorandum,
        label: "Certificate Copy Of Memorandum",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.ProofOfBusinessAddress,
        label: "Proof Of Business Address",
        isRequired: true,
        isDownload: false,
    },
    {
        type: KybDocuments.ShareholdingStructure,
        label: "Shareholding Structure",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.FinancialStatement,
        label: "Financial Statement",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.SourceOfFunds,
        label: "Source Of Funds",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.AntiMoneyLaundering,
        label: "Anti Money Laundering Policy",
        isRequired: false,
        isDownload: false,
    },
    {
        type: KybDocuments.WolfsbergQuestionnaire,
        label: "Wolfsberg Questionnaire",
        isRequired: true,
        isDownload: true,
    },
];

const EditUploadedDocuments = ({ updateEditMode }: Props) => {
    const { kybDocuments, uploadSignoffStatus } = useFetchUploadedFiles();

    const docTypeToUrlMap = formDocTypeToUrlMap(kybDocuments);

    return (
        <div className="mx-auto mt-[0px] w-full pt-0 pb-6 lg:w-[90%] xl:max-w-[700px] 2xl:max-w-[900px]">
            <button
                className="m-0 flex cursor-pointer items-center gap-1.5 text-[15px] font-medium text-[#181D27] dark:text-[#fff]"
                onClick={() => updateEditMode(false)}
            >
                <ArrowLeftIcon /> Upload Documents
            </button>

            <div className="mt-4 flex flex-col gap-5.5">
                {documents.map(({ type, label, isRequired, isDownload }, i) => (
                    <CustomFileInput
                        id={type}
                        key={type}
                        documentType={type}
                        label={label}
                        fileUrl={docTypeToUrlMap[type] || ""}
                        uploadSignoffStatus={uploadSignoffStatus}
                        isRequired={isRequired}
                        isDownload={isDownload}
                    />
                ))}
            </div>
        </div>
    );
};

export default EditUploadedDocuments;
