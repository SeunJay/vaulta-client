import React, { useState } from "react";
import EditIcon from "@/components/svg_components/EditIcon";
import { Skeleton } from "@/components/ui/skeleton";

import PreviewKybDoc from "../preview-kyb-doc/PreviewKybDoc";
import useFetchUploadedFiles from "./useFetchUploadedFiles";
import { formDocTypeToUrlMap } from ".";
import FeedbackModal from "@/components/modals/kyb/FeedbackModal";

const SkeletonItem = () => (
    <div className="flex w-full items-center justify-between">
        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />

        <Skeleton className="h-[14px] w-[40%] md:w-[30%]" />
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
    const [feedbackModalOpen, setFeedbackModalOpen] = useState(false);
    const { kybDocuments, uploadSignoffStatus, isFetching, history } =
        useFetchUploadedFiles();

    const docTypeToUrlMap = formDocTypeToUrlMap(kybDocuments);

    const handleFeedbackModalVisibility = (status: boolean) =>
        setFeedbackModalOpen(status);

    return (
        <div className="mx-auto mt-2 h-auto w-full lg:w-[90%] xl:w-full">
            <FeedbackModal
                isOpen={feedbackModalOpen}
                comments={history.reason || ""}
                handleModalVisibility={handleFeedbackModalVisibility}
            />
            <section className="flex w-full flex-col">
                <div className="w-ful flex h-[44px] items-center justify-between bg-[#FAFAFA] px-3 dark:border dark:border-[#45464b] dark:bg-[#0C0E12]">
                    <h2 className="flex gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                        Documents
                        <span className="flex h-6 w-6 items-center justify-center rounded-full border border-[#E9EAEB] text-xs">
                            {documentsList.length}
                        </span>
                        {history.decision?.toLowerCase() === "disputed" ||
                        history.decision?.toLowerCase() === "rejected" ? (
                            <span
                                className={`flex h-[24px] w-[24px] cursor-pointer items-center justify-center rounded-full border ${history.decision.toLowerCase() === "disputed" ? "border-[#FEEE95] bg-[#FEFBE8] text-[#EAAA08]" : history.decision.toLowerCase() === "rejected" ? "border-[#FECDCA] bg-[#FEF3F2] text-[#B42318]" : ""} text-[12px]`}
                                onClick={() => setFeedbackModalOpen(true)}
                            >
                                1
                            </span>
                        ) : null}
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

                <div className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3 dark:border-[#45464b]">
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
