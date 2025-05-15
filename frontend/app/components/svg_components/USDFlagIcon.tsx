import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const USDFlagIcon = ({ width = "16", height = "16" }: Props) => {
    return (
        <div>
            <svg
                xmlns="http://www.w3.org/2000/svg"
                width={width}
                height={height}
                viewBox="0 0 16 16"
                fill="none"
            >
                <path
                    d="M7.65198 7.00005H15.9998C15.9998 6.27799 15.9035 5.57849 15.7242 4.91309H7.65198V7.00005Z"
                    fill="#D80027"
                />
                <path
                    d="M7.65198 2.82623H14.8256C14.3359 2.0271 13.7097 1.32076 12.9797 0.739258H7.65198V2.82623Z"
                    fill="#D80027"
                />
                <path
                    d="M7.99977 14.9999C9.88255 14.9999 11.6131 14.3491 12.9796 13.2607H3.0199C4.38646 14.3491 6.11699 14.9999 7.99977 14.9999Z"
                    fill="#D80027"
                />
                <path
                    d="M1.17411 11.1739H14.8257C15.2189 10.5323 15.5238 9.8311 15.7243 9.08691H0.275513C0.476044 9.8311 0.78095 10.5323 1.17411 11.1739Z"
                    fill="#D80027"
                />
            </svg>
        </div>
    );
};

export default USDFlagIcon;
