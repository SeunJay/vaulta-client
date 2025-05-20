import React, { useState } from "react";
import EditIcon from "@/components/svg_components/EditIcon";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import PreviewKybDoc from "../preview-kyb-doc/PreviewKybDoc";
import useFetchUploadedFiles from "./useFetchUploadedFiles";
import { formDocTypeToUrlMap } from ".";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />

        <Skeleton containerClassName="w-[40%] md:w-[30%]" height={14} />
    </div>
);

interface Props {
    isEditMode: boolean;
    updateEditMode: (status: boolean) => void;
}

const documentsList = [
    {
        name: "Incorporation Certificate",
        key: "certificate-of-incorporation",
    },
    {
        name: "Regulatory License of Operation",
        key: "regulatory-license-of-operation",
    },
    {
        name: "Certified Copy of Memorandum",
        key: "certificate-copy-of-memorandum",
    },
    { name: "Proof of Business Address", key: "proof-of-business-address" },
    { name: "Financial Statement", key: "financial-statement" },
    { name: "Business Source of Funds", key: "source-of-funds" },
    // {
    //     name: "Tax Identification Number (TIN)",
    //     key: "tax-identification-number",
    // },
    {
        name: "Shareholding Structure",
        key: "shareholding-holding-structure",
    },
    { name: "AML/CFT Policy", key: "anti-money-laundering" },
    { name: "Wolfsberg Questionnaire", key: "wolfsberg-questionnaire" },
    // { name: "Attestation Compliance", key: "attestation" },
];

const KybDocuments = ({ updateEditMode }: Props) => {
    const { kybDocuments, uploadSignoffStatus, isFetching, areAllUploaded } =
        useFetchUploadedFiles();

    const docTypeToUrlMap = formDocTypeToUrlMap(kybDocuments);

    return (
        <div className="mx-auto mt-2 h-auto w-full lg:w-[90%] xl:w-full">
            <section className="flex w-full flex-col">
                <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                    <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                        Documents
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E9EAEB] text-xs">
                            {documentsList.length}
                        </span>
                    </h2>
                    {!uploadSignoffStatus && (
                        <button
                            className="flex cursor-pointer items-center gap-1.5"
                            onClick={() => updateEditMode(true)}
                        >
                            <EditIcon />
                            <span className="cursor-pointer text-[14px] font-medium text-[#535862] dark:text-[#fff]">
                                Edit
                            </span>
                        </button>
                    )}
                </div>

                <div className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] dark:border-[#45464b] px-3 py-3">
                    {isFetching
                        ? Array.from({ length: 11 }).map((_, i) => (
                              <SkeletonItem key={i} />
                          ))
                        : documentsList.map(doc => (
                              <PreviewKybDoc
                                  key={doc.key}
                                  name={doc.name}
                                  value={docTypeToUrlMap[doc.key] || ""}
                                  documentType={doc.key}
                                  uploadSignoffStatus={uploadSignoffStatus}
                              />
                          ))}
                </div>
            </section>
        </div>
    );
};

export default KybDocuments;
