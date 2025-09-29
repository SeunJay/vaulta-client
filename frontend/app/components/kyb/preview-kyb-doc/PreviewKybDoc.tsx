import React, { useState } from "react";
import EyeIcon from "@/components/svg_components/EyeIcon";
import { getFileExtension } from "@/lib/utils";
import DocumentPreviewModal from "@/components/modals/kyb/bio-verification/DocumentPreviewModal";

interface Props {
    name: string;
    value: string;
    documentType: string;
    uploadSignoffStatus: boolean;
}

const PreviewKybDoc = ({ name, value }: Props) => {
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [fileExtension, setFileExtension] = useState("");

    const handleDocPreview = (url: string) => {
        const extension = getFileExtension(url);
        setFileExtension(extension);

        setIsPreviewModalOpen(true);
    };

    const handleModalVisibility = (status: boolean) => {
        setIsPreviewModalOpen(status);
    };

    const renderModal = () => {
        const modal = (
            <DocumentPreviewModal
                name={name}
                isOpen={isPreviewModalOpen}
                fileExtension={fileExtension}
                url={value}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="flex w-full items-center justify-between">
            {renderModal()}
            <h2 className="m-0 text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                {name}
            </h2>

            <div className="flex items-center gap-4">
                <button
                    className={`flex cursor-pointer items-center gap-2 ${value === "" && "cursor-not-allowed"}`}
                    disabled={value == ""}
                    onClick={() => handleDocPreview(value)}
                >
                    <span
                        className={`m-0 flex items-center gap-2 text-[14px] font-medium text-[#181D27] dark:text-[#fff] ${value === "" ? "text-[#b7b9bf]" : "text-[#181D27]"}`}
                    >
                        Preview
                    </span>

                    <EyeIcon />
                </button>
            </div>
        </div>
    );
};

export default PreviewKybDoc;
