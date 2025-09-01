import { useUploadDocumentMutation } from "@/apiSlices/kyb/kybAPISlice";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import ArrowUpIcon from "@/components/svg_components/ArrowUpIcon";
import JPGIcon from "@/components/svg_components/JPGIcon";
import PDFIcon from "@/components/svg_components/PDFIcon";
import PNGIcon from "@/components/svg_components/PNGIcon";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import UploadProgressBar from "@/components/upload-progress-bar/UploadProgressBar";
import { downloadFile, getFileExtension } from "@/lib/utils";
import { APIStatus } from "@/types";
import { useParams } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import { toast } from "react-toastify";

interface FileInputProps {
    id: string;
    documentType: string;
    label: string;
    fileUrl: string;
    uploadSignoffStatus: boolean;
    isRequired: boolean;
    isDownload: boolean;
}

const MAX_FILE_SIZE = 4 * 1024 * 1024; // 2MB
const ALLOWED_FILE_TYPES = ["image/png", "image/jpeg", "application/pdf"];

const CustomFileInput = ({
    documentType,
    label,
    fileUrl,
    uploadSignoffStatus,
    isRequired,
    isDownload,
}: FileInputProps) => {
    const params = useParams();
    const businessId = params.id as string;

    const [fileError, setFileError] = useState("");
    const [fileExtension, setFileExtension] = useState("");
    const [confirmModal, setConfirmModal] = useState(false);
    const [isUploadCompleted, setIsUploadCompleted] = useState(false);
    const [time, setTime] = useState(250);

    const [uploadDocument, { isLoading }] = useUploadDocumentMutation();

    // const downloadFile = (fileUrl: string) => {
    //     const apiUrl = `/api/download?url=${encodeURIComponent(fileUrl)}`;
    //     window.open(apiUrl); // triggers browser download
    // };

    useEffect(() => {
        if (fileUrl) {
            setFileExtension(getFileExtension(fileUrl));
        }
    }, [fileUrl]);

    useEffect(() => {
        let interval: ReturnType<typeof setInterval>;
        if (isLoading && !isUploadCompleted) {
            interval = setInterval(() => {
                setTime(prevTimer => prevTimer - 50);
            }, 1000);
        } else if (isUploadCompleted && !isLoading) {
            setTime(200);
        }

        return () => {
            clearInterval(interval);
        };
    }, [isLoading, isUploadCompleted]);

    const iconComponent = useMemo(() => {
        if (fileExtension === "pdf") return <PDFIcon />;
        if (["png"].includes(fileExtension)) return <PNGIcon />;
        if (["jpg", "jpeg"].includes(fileExtension)) return <JPGIcon />;
        return null;
    }, [fileExtension]);

    const validateFile = (file: File) => {
        if (!ALLOWED_FILE_TYPES.includes(file.type)) {
            setFileError("Only JPG, JPEG, PNG, and PDF are allowed");
            return false;
        }
        if (file.size > MAX_FILE_SIZE) {
            setFileError("File size should be less than 2MB!");
            return false;
        }
        setFileError("");
        return true;
    };

    const handleFileUpload = async (
        event: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const file = event.currentTarget.files?.[0];
        if (!file || !validateFile(file)) return;

        const formData = new FormData();
        formData.append("id", businessId);
        formData.append("document", file);
        formData.append("document_type", documentType);

        try {
            const response = await uploadDocument(formData).unwrap();
            if (response.status === APIStatus.Success) {
                setConfirmModal(true);
            }
        } catch (error: any) {
            toast.error(error.data?.message || "Upload failed");
        }
    };

    return (
        <div
            className={`relative flex ${isLoading ? "h-[98px]" : "h-[74px]"} w-full items-center justify-between rounded-[12px] border px-4 ${
                fileError ? "border-red-400" : "border-[#E9EAEB]"
            }`}
        >
            {confirmModal && (
                <ConfirmationModal
                    isOpen={confirmModal}
                    title="Document Uploaded"
                    description="Document uploaded successfully"
                    iconBgColor="#DCFAE6"
                    Icon={SuccessIcon}
                    handleModalVisibility={setConfirmModal}
                />
            )}

            <div className="flex flex-1 flex-col gap-2">
                <div className="flex items-center gap-2.5">
                    {iconComponent}
                    <h2 className="m-0 text-[14px] font-medium text-[#414651] dark:text-[#fff]">
                        {label}

                        {isRequired && (
                            <span className="ml-1.5 text-red-400">*</span>
                        )}
                    </h2>
                    {isDownload && (
                        <button
                            onClick={() =>
                                downloadFile(
                                    "https://v-wolfsberg-questionniare.s3.us-east-1.amazonaws.com/Wolfsberg+Questionniare++Form_Institution.docx",
                                )
                            }
                            className="flex w-auto cursor-pointer items-center gap-0.5 rounded-[5px] px-1 text-[14px] text-[#535862]"
                        >
                            Click to
                            <span className="px-0.5 text-[#A15C07]">
                                Download
                            </span>
                            Template
                        </button>
                    )}
                </div>
                {isLoading && (
                    <div className="w-[80%]">
                        <UploadProgressBar
                            fillColor="#CA8504"
                            totalSteps={240}
                            currentStep={isUploadCompleted ? 250 : 250 - time}
                            isComplete={isUploadCompleted}
                            isCompleteColor="#fff"
                        />
                    </div>
                )}
            </div>
            {!uploadSignoffStatus && (
                <label className="flex h-[22px] w-[70px] cursor-pointer items-center gap-0.5 rounded-[5px] border border-[#D5D7DA] px-1.5">
                    <ArrowUpIcon />
                    <span className="text-[12px] font-medium text-[#414651] dark:text-[#fff]">
                        {fileUrl ? "Change" : "Upload"}
                    </span>
                    <input
                        type="file"
                        className="hidden"
                        onChange={handleFileUpload}
                    />
                </label>
            )}

            {fileError && (
                <p className="text-error-500 absolute -bottom-5 left-0 text-[11px]">
                    {fileError}
                </p>
            )}
        </div>
    );
};

export default CustomFileInput;
