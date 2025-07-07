import React from "react";

type RadioButtonProps = {
    value: string;
    checked: boolean;
    onChange: (value: string) => void;
    name?: string;
};

const RadioButton: React.FC<RadioButtonProps> = ({
    value,
    checked,
    onChange,
    name = "custom-radio",
}) => {
    return (
        <label className="flex cursor-pointer">
            <input
                type="radio"
                name={name}
                value={value}
                checked={checked}
                onChange={() => onChange(value)}
                className="hidden"
            />
            <div
                className={`flex h-[12px] w-[12px] items-center justify-center rounded-full transition-colors duration-300 ${
                    checked ? "bg-[#EAAA08]" : "border-4 border-gray-300"
                }`}
            >
                {checked && (
                    <div className="h-[4px] w-[4px] rounded-full bg-white" />
                )}
            </div>
        </label>
    );
};

export default RadioButton;
