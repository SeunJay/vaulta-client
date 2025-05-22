import { useTheme } from "@/context/ThemeContext";
import React from "react";

interface Props {
    name: string;
    activePath: string;
    path: string;
    icon: React.ReactNode;
    handleClick: (path: string) => void;
}

const SidebarItem = ({ name, activePath, path, icon, handleClick }: Props) => {
    const { theme } = useTheme();
    const isDarkMode = theme === "dark";
    const isActive = activePath === path || activePath.startsWith(`${path}/`);
    // hover:bg-[#FAFAFA] dark:hover:bg-[#CA8504] dark:bg-[#CA8504]
    return (
        <div
            className={`flex h-[40px] w-full cursor-pointer items-center rounded-[6px] px-[12px] py-[8px] hover:bg-[#FAFAFA] dark:hover:bg-[#22262F] ${isActive && isDarkMode ? "bg-[#22262F]" : isActive && !isDarkMode ? "bg-[#FAFAFA]" : ""} `}
            onClick={() => {
                handleClick(path);
            }}
        >
            <div className="flex w-full items-center gap-[8px]">
                {icon}
                {/* text-[#414651] dark:text-[#fff] */}
                <h2
                    className={`m-0 text-[14px] font-normal ${isActive && isDarkMode ? "text-[#EAAA08]" : isActive && !isDarkMode ? "text-[#CA8504]" : ""} `}
                >
                    {name}
                </h2>
            </div>
        </div>
    );
};

export default SidebarItem;
