"use client";
import { useTheme } from "@/context/ThemeContext";
import React from "react";

interface Props {
    fillColor?: string;
}

const VerticalSeparator = ({ fillColor = "#0A0D12" }: Props) => {
    const { theme } = useTheme();
    return (
        <div>
            <svg
                width="3"
                height="24"
                viewBox="0 0 3 24"
                fill="none"
                xmlns="http://www.w3.org/2000/svg"
            >
                <rect
                    x="0.679199"
                    width="2"
                    height="24"
                    fill={`${theme === "dark" ? "#45464b" : fillColor}`}
                />
            </svg>
        </div>
    );
};

export default VerticalSeparator;
