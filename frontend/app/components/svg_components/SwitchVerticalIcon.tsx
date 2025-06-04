import { useTheme } from "@/context/ThemeContext";
import React from "react";

const SwitchVerticalIcon = () => {
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    return (
        <div>
            <svg
                width="26"
                height="26"
                viewBox="0 0 26 26"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <path
                    d="M18.2083 4.66699V21.3337M18.2083 21.3337L14.0417 17.167M18.2083 21.3337L22.375 17.167M7.79167 21.3337V4.66699M7.79167 4.66699L3.625 8.83366M7.79167 4.66699L11.9583 8.83366"
                    stroke={`${isDarkMode ? "#fff" : "#535862"}`}
                    strokeWidth="2.08333"
                    strokeLinecap="round"
                    strokeLinejoin="round"
                />
            </svg>
        </div>
    );
};

export default SwitchVerticalIcon;
