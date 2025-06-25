import React from "react";

interface Props {
    strokeColor?: string
}

const ConnectorLineIcon = ({strokeColor = '#CA8504'}: Props) => {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width="2"
                height="37"
                viewBox="0 0 2 37"
                fill="none"
            >
                <path
                    d="M1 1.38281L1 35.3828"
                    stroke={strokeColor}
                    strokeWidth="2"
                    strokeLinecap="round"
                />
            </svg>
        </div>
    );
};

export default ConnectorLineIcon;
