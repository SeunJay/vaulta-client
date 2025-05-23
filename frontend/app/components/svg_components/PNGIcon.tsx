import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const PNGIcon = ({ width = "40", height = "40" }: Props) => {
    return (
        <div>
            <svg
                width={width}
                height={height}
                viewBox="0 0 40 40"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M7.75 4C7.75 2.20508 9.20508 0.75 11 0.75H27C27.1212 0.75 27.2375 0.798159 27.3232 0.883885L38.1161 11.6768C38.2018 11.7625 38.25 11.8788 38.25 12V36C38.25 37.7949 36.7949 39.25 35 39.25H11C9.20507 39.25 7.75 37.7949 7.75 36V4Z"
                    stroke="#D5D7DA"
                    strokeWidth="1.5"
                />
                <path
                    d="M27 0.5V8C27 10.2091 28.7909 12 31 12H38.5"
                    stroke="#D5D7DA"
                    strokeWidth="1.5"
                />
                <path
                    d="M1 20C1 18.8954 1.89543 18 3 18H25C26.1046 18 27 18.8954 27 20V32C27 33.1046 26.1046 34 25 34H3C1.89543 34 1 33.1046 1 32V20Z"
                    fill="#525252"
                />
                <text
                    x="6"
                    y="28"
                    fill="white"
                    fontSize="7"
                    fontFamily="Arial, sans-serif"
                    fontWeight="bold"
                >
                    PNG
                </text>
            </svg>
        </div>
    );
};

export default PNGIcon;
