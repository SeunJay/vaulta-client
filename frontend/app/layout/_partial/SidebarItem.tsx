import React from "react";

interface Props {
    name: string;
    activePath: string;
    path: string;
    icon: React.ReactNode;
    handleClick: (path: string) => void;
}

const SidebarItem = ({ name, activePath, path, icon, handleClick }: Props) => {
    const isActive = activePath === path || activePath.startsWith(`${path}/`);

    return (
        <div
            className={`flex h-[40px] w-full cursor-pointer items-center rounded-[6px] px-[12px] py-[8px] ${isActive && "bg-[#FAFAFA] dark:bg-[#CA8504]"} hover:bg-[#FAFAFA] dark:hover:bg-[#CA8504]`}
            onClick={() => {
                handleClick(path);
            }}
        >
            <div className="flex w-full items-center gap-[8px]">
                {icon}

                <h2
                    className={`m-0 text-[14px] font-normal ${isActive && "text-[#CA8504]"} text-[#414651] dark:text-[#fff]`}
                >
                    {name}
                </h2>
            </div>
        </div>
    );
};

export default SidebarItem;
