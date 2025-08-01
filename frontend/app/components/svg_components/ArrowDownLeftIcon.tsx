import React from "react";

interface Props {
    strokeColor?: string;
}

const ArrowDownLeftIcon = ({ strokeColor = "#079455" }: Props) => {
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
                    d="M13 1.0625L1 13.0625M1 13.0625H9M1 13.0625V5.0625"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default ArrowDownLeftIcon;
