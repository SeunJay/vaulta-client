"use client";
import { useTheme } from "@/context/ThemeContext";
import React, { useEffect, useState } from "react";
import { PhoneInput } from "react-international-phone";
import "react-international-phone/style.css";

interface PhoneInputProps {
    name: string;
    placeholder?: string;
    defaultValue?: string;
    defaultCountry?: string;
    className?: string;
    handleChange?: (event: { target: { name: string; value: string } }) => void;
    onChange?: (phoneNumber: string) => void;
    hint?: string;
    error?: boolean | string;
    disabled?: boolean;
}

const CustomPhoneInput = ({
    name,
    defaultCountry = "ng",
    handleChange,
    defaultValue = "",
    hint,
    disabled,
    error,
    className,
}: PhoneInputProps) => {
    const [phone, setPhone] = useState(defaultValue || "");
    const [countryKey, setCountryKey] = useState(defaultCountry);
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    // When defaultCountry changes → update key & reset value
    useEffect(() => {
        setCountryKey(defaultCountry); // this forces re-render
        setPhone(defaultValue || "");
        handleChange?.({ target: { value: defaultValue || "", name } });
    }, [defaultCountry]);

    // When defaultValue changes → sync phone
    useEffect(() => {
        if (defaultValue !== phone) {
            setPhone(defaultValue || "");
            handleChange?.({ target: { value: defaultValue || "", name } });
        }
    }, [defaultValue]);

    return (
        <div className="relative !h-[45px] !w-full">
            <PhoneInput
                key={countryKey} // force re-mount when country changes
                defaultCountry={defaultCountry}
                value={phone}
                onChange={value => {
                    if (value !== phone) {
                        setPhone(value);
                        handleChange?.({ target: { value, name } });
                    }
                }}
                className={`h-full w-full ${className}`}
                inputStyle={{
                    width: "100%",
                    height: "100%",
                    borderTopRightRadius: "10px",
                    borderBottomRightRadius: "10px",
                    backgroundColor: isDarkMode
                        ? `#0C0E12 ${className}`
                        : "#fff",
                    color: isDarkMode ? "#fff" : `#000`,
                    border: isDarkMode ? `1px solid #373A41 ${className}` : "1px solid #ccc",
                }}
                disabled={disabled}
                name={name}
            />

            {/* Optional Hint Text */}
            {hint && (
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

export default CustomPhoneInput;
