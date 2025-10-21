import React from "react";
import CurrencyInput, { CurrencyInputProps } from "react-currency-input-field";

interface IAmountInputFieldProps extends Partial<CurrencyInputProps> {
    placeholder?: string;
    name: string;
    value?: string | number;
    className?: string;
    disabled?: boolean;
    error?: boolean | string;
    hint?: string; // Optional hint text
}

const AmountInputField = ({
    name,
    value,
    className,
    placeholder,
    disabled = false,
    error = false,
    hint = "",
    onValueChange,
    prefix,
    suffix,
    autoComplete,
}: IAmountInputFieldProps) => {
    return (
        <div
            className={`relative h-[48px] ${className} w-full rounded-lg border border-gray-200 dark:border-[#373A41] dark:bg-[#0C0E12] ${error ? "!border-red-400" : ""}`}
        >
            <CurrencyInput
                name={name}
                placeholder={placeholder}
                value={value}
                onValueChange={(value, name) => {
                    onValueChange?.(value ?? "", name);
                }}
                className={`h-full w-full px-[12px] text-[13px] text-[#414651] focus:outline-none dark:text-[#fff] ${disabled && "cursor-not-allowed bg-gray-100"}`}
                disabled={disabled}
                autoComplete={"no"}
                prefix={prefix}
                suffix={suffix}
                allowNegativeValue={false}
            />
            {/* Optional Hint Text */}
            {hint && error && (
                <p
                    className={`absolute mt-0.5 text-xs ${
                        error ? "text-red-500" : "text-gray-500"
                    }`}
                >
                    {hint}
                </p>
            )}
        </div>
    );
};

export default AmountInputField;
