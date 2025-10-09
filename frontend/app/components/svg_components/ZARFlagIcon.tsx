import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const ZARFlagIcon = ({ width = "16", height = "16" }: Props) => {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width={width}
                height={height}
                viewBox="0 0 16 16"
                fill="none"
            >
                {/* South Africa Flag */}
                <path
                    d="M0 2.66667C0 1.19391 1.19391 0 2.66667 0H13.3333C14.8061 0 16 1.19391 16 2.66667V13.3333C16 14.8061 14.8061 16 13.3333 16H2.66667C1.19391 16 0 14.8061 0 13.3333V2.66667Z"
                    fill="#007847"
                />
                <path
                    d="M0 2.66667V13.3333L5.33333 8L0 2.66667Z"
                    fill="#FFB915"
                />
                <path
                    d="M16 2.66667V0H13.3333L6.66667 6.66667H0V9.33333H6.66667L13.3333 16H16V13.3333L9.33333 8L16 2.66667Z"
                    fill="black"
                />
                <path
                    d="M16 2.66667V0H13.3333L6.66667 6.66667H0V7.33333H6.66667L13.3333 0H16V2.66667Z"
                    fill="#DE3831"
                />
                <path
                    d="M16 13.3333V16H13.3333L6.66667 9.33333H0V8.66667H6.66667L13.3333 16H16V13.3333Z"
                    fill="#002395"
                />
                <path
                    d="M0 2.66667L5.33333 8L0 13.3333V2.66667Z"
                    fill="#FFB915"
                />
            </svg>
        </div>
    );
};

export default ZARFlagIcon;
