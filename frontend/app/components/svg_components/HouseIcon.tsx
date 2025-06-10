import { useTheme } from "@/context/ThemeContext";
import React from "react";

interface Props {
    width?: string;
    height?: string;
}

const HouseIcon = ({ width = "36", height = "36" }: Props) => {
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";
    return (
        <div>
            <svg
                width={width}
                height={height}
                viewBox="0 0 16 16"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M2 14.0005H14M4 12.0005V6.66714M6.66667 12.0005V6.66714M9.33333 12.0005V6.66714M12 12.0005V6.66714M13.3333 4.66714L8.28267 1.51047C8.18012 1.44638 8.12885 1.41434 8.07386 1.40184C8.02524 1.39079 7.97476 1.39079 7.92614 1.40184C7.87115 1.41434 7.81988 1.44638 7.71733 1.51047L2.66667 4.66714H13.3333Z"
                    stroke={isDarkMode ? "#fff" : "#414651"}
                    strokeWidth="1.33333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default HouseIcon;
