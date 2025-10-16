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
    handleChange?: (event: { target: { name: string; value: string } }) => void;
    // handleChange?: (field: string, value: any) => void;
    onChange?: (phoneNumber: string) => void;
    hint?: string; // Optional hint text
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
}: PhoneInputProps) => {
    const [country, setCountry] = useState("");
    const [phone, setPhone] = useState("");
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    useEffect(() => {
        if (defaultCountry !== country) {
            setCountry(defaultCountry);
        }
    }, [defaultCountry]);

    useEffect(() => {
        if (defaultValue !== phone) {
            setPhone(defaultValue);
            handleChange?.({ target: { value: defaultValue, name } });
        }
    }, [defaultValue]);

    return (
        <div className="relative !h-[45px] !w-full">
            <PhoneInput
                defaultCountry={defaultCountry}
                value={phone}
                onChange={value => {
                    if (value !== phone) {
                        setPhone(value);
                        handleChange?.({ target: { value, name } });
                    }
                }}
                className="h-full w-full dark:!bg-[#000]"
                inputStyle={{
                    width: "100%",
                    height: "100%",
                    borderTopRightRadius: "10px",
                    borderBottomRightRadius: "10px",
                    backgroundColor: isDarkMode ? "#0C0E12" : "#fff",
                    color: isDarkMode ? "#fff" : "#000",
                    border: isDarkMode ? "1px solid #373A41" : "1px solid #ccc",
                    // border: `${error && '1px solid red'}`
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
