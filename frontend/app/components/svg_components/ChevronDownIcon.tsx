import React from "react";

interface Props {
    width?: string;
    height?: string;
    strokeColor?: string;
}

const ChevronDownIcon = ({
    width = "20",
    height = "20",
    strokeColor = "#A4A7AE",
}: Props) => {
    return (
        <div>
            <svg
                width={width}
                height={height}
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M5 7.5L10 12.5L15 7.5"
                    stroke={strokeColor}
                    strokeWidth="1.67"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default ChevronDownIcon;
