import React from "react";

interface Props {
    strokeColor?: string;
    width?: string;
    height?: string;
}

const CheckIcon = ({
    strokeColor = "#141414",
    width = "12",
    height = "12",
}: Props) => {
    return (
        <div>
            <svg
                width={width}
                height={height}
                viewBox="0 0 12 12"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M10 3L4.5 8.5L2 6"
                    stroke={strokeColor}
                    strokeWidth="1.5"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default CheckIcon;
