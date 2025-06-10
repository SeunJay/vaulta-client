import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const NGNFlagIcon = ({ width = "16", height = "16" }: Props) => {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width={width}
                height={height}
                viewBox="0 0 16 16"
                fill="#fff"
            >
                {/* 6DA544 */}
                <path
                    d="M-0.000244141 8.00042C-0.000244141 11.4402 2.17076 14.3725 5.21716 15.5029V0.498047C2.17076 1.62836 -0.000244141 4.56073 -0.000244141 8.00042Z"
                    fill="#6DA544"
                />
                <path
                    d="M16 8.00042C16 4.56073 13.829 1.62836 10.7826 0.498047V15.5029C13.829 14.3725 16 11.4402 16 8.00042Z"
                    fill="#6DA544"
                />
            </svg>
        </div>
    );
};

export default NGNFlagIcon;
