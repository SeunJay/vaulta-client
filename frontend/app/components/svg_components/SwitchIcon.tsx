import React from "react";

interface Props {
    strokeColor?: string;
}

const SwitchIcon = ({ strokeColor = "#A4A7AE" }: Props) => {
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
                    d="M3.33325 14.1667H16.6666M16.6666 14.1667L13.3333 10.8333M16.6666 14.1667L13.3333 17.5M16.6666 5.83333H3.33325M3.33325 5.83333L6.66659 2.5M3.33325 5.83333L6.66659 9.16667"
                    stroke={strokeColor}
                    strokeWidth="1.67"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default SwitchIcon;
