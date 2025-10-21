import FileTypeIcon from "@/components/svg_components/FileTypeIcon";
import JPGIcon from "@/components/svg_components/JPGIcon";
import PDFIcon from "@/components/svg_components/PDFIcon";
import PNGIcon from "@/components/svg_components/PNGIcon";
import XIcon from "@/components/svg_components/XIcon";
import { truncateText } from "@/lib/utils";
import React, { FC, useEffect, useMemo, useState } from "react";

interface FileInputProps {
    className?: string;
    name: string;
    onChange?: (event: React.ChangeEvent<HTMLInputElement>) => void;
    setFieldValue: (field: string, value: File | null) => void;
    error?: boolean | string;
    hint?: string; // Optional hint text
    disabled?: boolean;
    file?: File | null;
    documentType?: string;
}

const FileInput: FC<FileInputProps> = ({
    name,
    className,
    setFieldValue,
    error,
    hint,
    disabled,
    file,
    documentType,
}) => {
    const [preview, setPreview] = useState<string | null>(null);
    const [fileType, setFileType] = useState("");

    useEffect(() => {
        if (file && documentType) {
            setPreview(documentType);
            setFileType(documentType);
        }
    }, [documentType, file]);

    const iconComponent = useMemo(() => {
        if (fileType.includes("pdf")) return <PDFIcon width="20" height="20" />;
        if (fileType.includes("png")) return <PNGIcon width="20" height="20" />;
        if (fileType.includes("jpeg") || fileType.includes("jpg"))
            return <JPGIcon width="20" height="20" />;
        return null;
    }, [fileType]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0] || null;
        setFieldValue(name, file);
        if (file) {
            setFileType(file.type);
            const reader = new FileReader();
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
            setFileType("");
        }
    };

    const removeSelectedFile = () => {
        setPreview("");
        setFileType("");
        setFieldValue(name, null);
    };

    return (
        <div className="relative w-full">
            {preview ? (
                <>
                    {" "}
                    <div className="flex h-[40px] w-full rounded-[8px]">
                        <label className="flex h-full w-[48px] cursor-pointer items-center justify-center rounded-[8px] rounded-tr-none rounded-br-none border border-[#D5D7DA] dark:border-[#373A41]">
                            <div className="">
                                <input
                                    name={name}
                                    type="file"
                                    onChange={handleFileChange}
                                    className="h-0 w-0"
                                />
                            </div>
                            {iconComponent}
                        </label>
                        <div className="flex h-full flex-1 items-center justify-between rounded-[8px] rounded-tl-none rounded-bl-none border border-[#D5D7DA] p-[10px] dark:border-[#373A41]">
                            <span className="text-[14px] text-[#181D27] dark:text-white">
                                {truncateText(preview, 30)}
                            </span>
                            <button
                                onClick={() => {
                                    removeSelectedFile();
                                }}
                                className="cursor-pointer"
                            >
                                <XIcon />
                            </button>
                        </div>
                    </div>
                </>
            ) : (
                <>
                    <input
                        type="file"
                        name={name}
                        className={`${error && "border border-red-400"} ${disabled && "cursor-not-allowed bg-gray-300"} focus:border-ring-brand-300 shadow-theme-xs focus:file:ring-brand-300 h-11 w-full overflow-hidden rounded-lg border border-gray-300 bg-transparent text-sm text-gray-500 transition-colors file:mr-5 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:py-3 file:pr-3 file:pl-3.5 file:text-sm file:text-gray-700 placeholder:text-gray-400 hover:file:bg-gray-100 focus:outline-hidden dark:border-[#373A41] dark:bg-[#0C0E12] dark:text-gray-400 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 dark:placeholder:text-gray-400 ${className}`}
                        onChange={handleFileChange}
                        disabled={disabled}
                    />
                </>
            )}

            {/* Optional Hint Text */}
            {hint && error && (
                <p
                    className={`absolute text-xs ${
                        error ? "text-red-500" : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
};

export default FileInput;
