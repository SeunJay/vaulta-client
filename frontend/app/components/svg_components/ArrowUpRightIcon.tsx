import React from "react";

interface Props {
    strokeColor?: string;
}

const ArrowUpRightIcon = ({ strokeColor = "#079455" }: Props) => {
    return (
        <div>
            <svg
                width="14"
                height="15"
                viewBox="0 0 14 15"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M1 13.0625L13 1.0625M13 1.0625H5M13 1.0625V9.0625"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default ArrowUpRightIcon;
