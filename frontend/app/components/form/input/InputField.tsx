import CrossedEyeIcon from "@/components/svg_components/CrossedEyeIcon";
import EyeIcon from "@/components/svg_components/EyeIcon";
import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";
import { Check } from "lucide-react";
import React, { FC, useEffect, useState } from "react";

interface InputProps {
    value: string | number | undefined;
    type?: "text" | "number" | "email" | "password" | "date" | "time" | string;
    id?: string;
    name?: string;
    placeholder?: string;
    defaultValue?: string | number;
    onChange?: (e: React.ChangeEvent<HTMLInputElement>) => void;
    className?: string;
    min?: string;
    max?: string;
    autoComplete?: string;
    iconDirection?: string;
    step?: number;
    disabled?: boolean;
    success?: boolean;
    isCopyable?: boolean;
    error?: boolean | string;
    hint?: string; // Optional helper text shown only when error is truthy
}

const Input: FC<InputProps> = ({
    type = "text",
    id,
    name,
    placeholder,
    defaultValue,
    onChange,
    className = "",
    autoComplete = "on",
    iconDirection = "right",
    value,
    min,
    max,
    step,
    disabled = false,
    success = false,
    error = false,
    isCopyable = false,
    hint,
}) => {
    const [showPassword, setShowPassword] = useState(false);
    const [focused, setFocused] = useState(false);
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);

            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };

    // Determine input styles based on state (disabled, success, error)
    let inputClasses = `h-[40px] w-full rounded-lg appearance-none px-4 py-2.5 border text-sm shadow-theme-xs placeholder:text-gray-400 
    dark:placeholder:text-white/30 dark:bg-[#0C0E12] ${className}`;

    if (disabled) {
        inputClasses += ` text-gray-500 bg-gray-100 border border-gray-300 cursor-not-allowed dark:bg-[#0C0E12] dark:text-gray-400 dark:border-gray-700`;
    } else if (hint) {
        inputClasses += `text-error-800 border border-red-500 focus:border-red-400 dark:text-error-400 dark:border-red-500`;
    } else if (success) {
        inputClasses += ` text-success-500 dark:text-success-400 dark:border-[#CA8504]`;
    } else if (focused) {
        inputClasses += ` border border-[#CA8504] dark:border-[#CA8504]`;
    }

    return (
        <div className="relative">
            <input
                type={showPassword ? "text" : type}
                id={id}
                name={name}
                value={value}
                placeholder={placeholder}
                defaultValue={defaultValue}
                onChange={onChange}
                min={min}
                max={max}
                step={step}
                disabled={disabled}
                className={`${inputClasses} ${iconDirection === "left" ? "pl-10" : ""}`}
                autoComplete={autoComplete}
                onFocus={() => setFocused(true)}
                onBlur={() => setFocused(false)}
            />
            {type === "password" && (
                <span
                    className={`absolute top-3 cursor-pointer ${iconDirection === "left" ? "right-auto left-4" : "right-4 left-auto"}`}
                    onClick={() => {
                        setShowPassword(!showPassword);
                    }}
                >
                    {showPassword ? <EyeIcon /> : <CrossedEyeIcon />}
                </span>
            )}

            {isCopyable && (
                <button
                    className="absolute top-3 right-4 cursor-pointer"
                    onClick={() => handleCopy(value as string)}
                >
                    {isCopied ? (
                        <Check color="#067647" size={15} />
                    ) : (
                        <SmallCopyIcon />
                    )}
                </button>
            )}

            {/* Optional Hint Text */}
            {hint && error && (
                <p
                    className={`absolute text-xs ${
                        error
                            ? "text-red-400"
                            : success
                              ? "text-success-500"
                              : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
};

export default Input;
