import { truncateText } from "@/lib/utils";
import { EyeIcon } from "lucide-react";
import React, { FC, useEffect, useState } from "react";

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
    onChange,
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
        }
    }, [documentType, file]);

    const handleFileChange = (event: React.ChangeEvent<HTMLInputElement>) => {
        const file = event.currentTarget.files?.[0] || null;
        setFieldValue(name, file);
        if (file) {
            setFileType(file.type);
            const reader = new FileReader();
            // reader.onloadend = () => setPreview(reader.result as string);
            reader.readAsDataURL(file);
        } else {
            setPreview(null);
            setFileType("");
        }
    };

    return (
        <div className="relative w-full">
            {preview ? (
                <>
                    {" "}
                    <div className="flex w-full items-center justify-between rounded-lg border border-gray-200 px-2 py-2 dark:bg-[#000]">
                        <p className="mt-2 text-sm text-gray-700 file:mr-5 file:border-collapse file:cursor-pointer">
                            {truncateText(preview, 20)}
                        </p>
                        {!disabled && (
                            <input
                                type="file"
                                name={name}
                                onChange={handleFileChange}
                                className="w-[40%]"
                                disabled={disabled}
                            />
                        )}
                    </div>
                </>
            ) : (
                <>
                    {" "}
                    <input
                        type="file"
                        name={name}
                        className={`${error && "border border-red-400"} ${disabled && "cursor-not-allowed bg-gray-300"} focus:border-ring-brand-300 shadow-theme-xs focus:file:ring-brand-300 h-11 w-full overflow-hidden rounded-lg border border-gray-300 bg-transparent text-sm text-gray-500 transition-colors file:mr-5 file:border-collapse file:cursor-pointer file:rounded-l-lg file:border-0 file:border-r file:border-solid file:border-gray-200 file:bg-gray-50 file:py-3 file:pr-3 file:pl-3.5 file:text-sm file:text-gray-700 placeholder:text-gray-400 hover:file:bg-gray-100 focus:outline-hidden dark:border-gray-700 dark:bg-[#000] dark:text-gray-400 dark:file:border-gray-800 dark:file:bg-white/[0.03] dark:file:text-gray-400 dark:placeholder:text-gray-400 ${className}`}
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
