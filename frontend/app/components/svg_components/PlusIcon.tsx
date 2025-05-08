import React from "react";

interface Props {
    strokeColor?: string;
}

const PlusIcon = ({ strokeColor = "#A4A7AE" }: Props) => {
    return (
        <div>
            <svg
                width="20"
                height="20"
                viewBox="0 0 20 20"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M10 4.1665V15.8332M4.16669 9.99984H15.8334"
                    stroke={strokeColor}
                    strokeWidth="1.66667"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default PlusIcon;
