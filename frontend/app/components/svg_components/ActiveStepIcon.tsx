import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const ActiveStepIcon = ({ width = "32", height = "32" }: Props) => {
    return (
        <div>
            <svg
                width={width}
                height={height}
                viewBox="0 0 32 32"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <g filter="url(#filter0_dd_849_13571)">
                    <path
                        d="M4 16C4 9.37258 9.37258 4 16 4C22.6274 4 28 9.37258 28 16C28 22.6274 22.6274 28 16 28C9.37258 28 4 22.6274 4 16Z"
                        fill="#EAAA08"
                    />
                    <circle cx="16" cy="16" r="4" fill="white" />
                </g>
                <defs>
                    <filter
                        id="filter0_dd_849_13571"
                        x="0"
                        y="0"
                        width="32"
                        height="32"
                        filterUnits="userSpaceOnUse"
                        colorInterpolationFilters="sRGB"
                    >
                        <feFlood floodOpacity="0" result="BackgroundImageFix" />
                        <feColorMatrix
                            in="SourceAlpha"
                            type="matrix"
                            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                            result="hardAlpha"
                        />
                        <feMorphology
                            radius="4"
                            operator="dilate"
                            in="SourceAlpha"
                            result="effect1_dropShadow_849_13571"
                        />
                        <feOffset />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix
                            type="matrix"
                            values="0 0 0 0 0.917647 0 0 0 0 0.666536 0 0 0 0 0.0313725 0 0 0 1 0"
                        />
                        <feBlend
                            mode="normal"
                            in2="BackgroundImageFix"
                            result="effect1_dropShadow_849_13571"
                        />
                        <feColorMatrix
                            in="SourceAlpha"
                            type="matrix"
                            values="0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 0 127 0"
                            result="hardAlpha"
                        />
                        <feMorphology
                            radius="2"
                            operator="dilate"
                            in="SourceAlpha"
                            result="effect2_dropShadow_849_13571"
                        />
                        <feOffset />
                        <feComposite in2="hardAlpha" operator="out" />
                        <feColorMatrix
                            type="matrix"
                            values="0 0 0 0 1 0 0 0 0 1 0 0 0 0 1 0 0 0 1 0"
                        />
                        <feBlend
                            mode="normal"
                            in2="effect1_dropShadow_849_13571"
                            result="effect2_dropShadow_849_13571"
                        />
                        <feBlend
                            mode="normal"
                            in="SourceGraphic"
                            in2="effect2_dropShadow_849_13571"
                            result="shape"
                        />
                    </filter>
                </defs>
            </svg>
        </div>
    );
};

export default ActiveStepIcon;
