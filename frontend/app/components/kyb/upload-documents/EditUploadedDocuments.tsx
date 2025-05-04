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
    },
    {
        type: KybDocuments.RegulatoryLicenseOfOperation,
        label: "Regulatory License of Operation",
    },
    {
        type: KybDocuments.CertificateCopyOfMemorandum,
        label: "Certificate Copy Of Memorandum",
    },
    {
        type: KybDocuments.ProofOfBusinessAddress,
        label: "Proof Of Business Address",
    },
    {
        type: KybDocuments.ShareholdingStructure,
        label: "Shareholding Structure",
    },
    {
        type: KybDocuments.FinancialStatement,
        label: "Financial Statement",
    },
    {
        type: KybDocuments.SourceOfFunds,
        label: "Source Of Funds",
    },
    // {
    //     type: KybDocuments.TaxIdentificationNumber,
    //     label: "Tax Identification Number",
    // },
    {
        type: KybDocuments.AntiMoneyLaundering,
        label: "Anti Money Laundering Policy",
    },
    {
        type: KybDocuments.WolfsbergQuestionnaire,
        label: "Wolfsberg Questionnaire",
    },
    // {
    //     type: KybDocuments.Attestation,
    //     label: "Attestation",
    // },
];

const EditUploadedDocuments = ({ updateEditMode }: Props) => {
    const { kybDocuments, uploadSignoffStatus } = useFetchUploadedFiles();

    const docTypeToUrlMap = formDocTypeToUrlMap(kybDocuments);

    return (
        <div className="mx-auto mt-[0px] w-full pt-0 pb-6 lg:w-[90%] xl:max-w-[700px] 2xl:max-w-[900px]">
            <button
                className="m-0 flex items-center gap-1.5 text-[15px] font-medium text-[#181D27] dark:text-[#fff] cursor-pointer"
                onClick={() => updateEditMode(false)}
            >
                <ArrowLeftIcon /> Upload Documents
            </button>

            <div className="mt-4 flex flex-col gap-5.5">
                {documents.map(({ type, label }, i) => (
                    <CustomFileInput
                        id={type}
                        key={type}
                        documentType={type}
                        label={label}
                        fileUrl={docTypeToUrlMap[type] || ""}
                        uploadSignoffStatus={uploadSignoffStatus}
                    />
                ))}
            </div>
        </div>
    );
};

export default EditUploadedDocuments;
