import React from "react";

interface Props {
    strokeColor?: string;
    width?: string;
    height?: string;
}

const InfoIcon = ({
    strokeColor = "#CA8504",
    width = "9.6",
    height = "9.6",
}: Props) => {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width={width}
                height={height}
                viewBox="0 0 10 10"
                fill="none"
            >
                <g clipPath="url(#clip0_3526_47637)">
                    <path
                        d="M4.80005 6.6V5M4.80005 3.4H4.80405M8.80005 5C8.80005 7.20914 7.00919 9 4.80005 9C2.59091 9 0.800049 7.20914 0.800049 5C0.800049 2.79086 2.59091 1 4.80005 1C7.00919 1 8.80005 2.79086 8.80005 5Z"
                        stroke={strokeColor}
                        strokeWidth="0.8"
                        strokeLinecap="round"
                        strokeLinejoin="round"
                    />
                </g>
                <defs>
                    <clipPath id="clip0_3526_47637">
                        <rect
                            width="9.6"
                            height="9.6"
                            fill="white"
                            transform="translate(0 0.200195)"
                        />
                    </clipPath>
                </defs>
            </svg>
        </div>
    );
};

export default InfoIcon;
