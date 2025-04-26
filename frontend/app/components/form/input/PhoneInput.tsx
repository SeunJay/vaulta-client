"use client";
import React, { useEffect, useState } from "react";

interface CountryCode {
    code: string;
    label: string;
}

interface PhoneInputProps {
    name: string;
    countries: CountryCode[];
    placeholder?: string;
    defaultValue?: string;
    defaultCountryCode?: string;
    handleChange?: any;
    onChange?: (phoneNumber: string) => void;
    selectPosition?: "start" | "end"; // New prop for dropdown position
    hint?: string; // Optional hint text
    error?: boolean | string;
    disabled?: boolean;
}

const PhoneInput: React.FC<PhoneInputProps> = ({
    name,
    countries,
    placeholder = "+1 (555) 000-0000",
    onChange,
    handleChange,
    selectPosition = "start", // Default position is 'start'
    hint,
    error,
    disabled = false,
    defaultValue = "",
    defaultCountryCode = "",
}) => {
    const [selectedCountry, setSelectedCountry] = useState<string>("NG");
    const [phoneNumber, setPhoneNumber] = useState<string>("+234");

    useEffect(() => {
        if (defaultValue !== "") {
            setPhoneNumber(defaultValue);
        }
    }, [defaultValue]);

    useEffect(() => {
        if (defaultCountryCode !== "") {
            setSelectedCountry(defaultCountryCode);
        }
    }, [defaultCountryCode]);

    const countryCodes: Record<string, string> = countries.reduce(
        (acc, { code, label }) => ({ ...acc, [code]: label }),
        {},
    );

    const handleCountryChange = (e: React.ChangeEvent<HTMLSelectElement>) => {
        const newCountry = e.target.value;
        setSelectedCountry(newCountry);
        setPhoneNumber(countryCodes[newCountry]);
        if (onChange) {
            onChange(countryCodes[newCountry]);
        }
    };

    const handlePhoneNumberChange = (
        e: React.ChangeEvent<HTMLInputElement>,
    ) => {
        const newPhoneNumber = e.target.value;
        setPhoneNumber(newPhoneNumber);
        if (onChange) {
            onChange(newPhoneNumber);
            handleChange({ target: { value: newPhoneNumber, name } });
        }
    };

    return (
        <div className="relative flex">
            {/* Dropdown position: Start */}
            {selectPosition === "start" && (
                <div className="relative flex w-auto">
                    <select
                        value={selectedCountry}
                        onChange={handleCountryChange}
                        className={`focus:ring-brand-500/10 h-11 appearance-none rounded-l-lg border border-gray-300 bg-transparent bg-none py-3 pr-8 pl-3.5 leading-tight text-gray-700 focus:border-gray-300 focus:ring-3 focus:outline-hidden dark:border-gray-800 dark:text-gray-400 ${disabled ? "cursor-not-allowed !bg-gray-100" : ""}`}
                        disabled={disabled}
                    >
                        {countries.map(country => (
                            <option
                                key={country.code}
                                value={country.code}
                                className="dark:text-gray-40 text-gray-700 dark:bg-gray-900"
                            >
                                {country.code}
                            </option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-2 flex items-center bg-none text-gray-700 dark:text-gray-400">
                        <svg
                            className="stroke-current"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M4.79175 7.396L10.0001 12.6043L15.2084 7.396"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                </div>
            )}

            {/* Input field */}
            <div className="relative w-full">
                <input
                    type="tel"
                    value={phoneNumber}
                    onChange={handlePhoneNumberChange}
                    placeholder={placeholder}
                    disabled={disabled}
                    className={`dark:bg-dark-900 h-11 w-full ${hint && "border border-red-500"} ${disabled ? "cursor-not-allowed !bg-gray-100" : ""} ${
                        selectPosition === "start" ? "pl-[10px]" : "pr-[84px]"
                    } shadow-theme-xs focus:border-brand-300 focus:ring-brand-500/10 dark:focus:border-brand-800 rounded-tl-none rounded-tr-lg rounded-br-lg rounded-bl-none border border-gray-300 bg-transparent px-4 py-3 text-sm text-gray-800 placeholder:text-gray-400 focus:ring-3 focus:outline-hidden dark:border-gray-700 dark:bg-gray-900 dark:text-white/90 dark:placeholder:text-white/30`}
                />
                {/* Optional Hint Text */}
                {hint && (
                    <p
                        className={`absolute text-xs ${
                            error ? "text-error-500" : "text-gray-500"
                        }`}
                    >
                        {hint}
                    </p>
                )}
            </div>

            {/* Dropdown position: End */}
            {selectPosition === "end" && (
                <div className="absolute right-0">
                    <select
                        value={selectedCountry}
                        onChange={handleCountryChange}
                        className="focus:border-brand-300 focus:ring-brand-500/10 appearance-none rounded-r-lg border-0 border-l border-gray-200 bg-transparent bg-none py-3 pr-8 pl-3.5 leading-tight text-gray-700 focus:ring-3 focus:outline-hidden dark:border-gray-800 dark:text-gray-400"
                    >
                        {countries.map(country => (
                            <option
                                key={country.code}
                                value={country.code}
                                className="text-gray-700 dark:bg-gray-900 dark:text-gray-400"
                            >
                                {country.code}
                            </option>
                        ))}
                    </select>
                    <div className="pointer-events-none absolute inset-y-0 right-3 flex items-center text-gray-700 dark:text-gray-400">
                        <svg
                            className="stroke-current"
                            width="20"
                            height="20"
                            viewBox="0 0 20 20"
                            fill="none"
                            xmlns="http://www.w3.org/2000/svg"
                        >
                            <path
                                d="M4.79175 7.396L10.0001 12.6043L15.2084 7.396"
                                stroke="currentColor"
                                strokeWidth="1.5"
                                strokeLinecap="round"
                                strokeLinejoin="round"
                            />
                        </svg>
                    </div>
                </div>
            )}
        </div>
    );
};

export default PhoneInput;
