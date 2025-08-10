"use client";
import React from "react";
import Image from "next/image";
import { useTheme } from "@/context/ThemeContext";
import vaultaLogo from "../../../../public/images/vaulta-logo.png";
import darkVaultaLogo from "../../../../public/images/dark-vaulta-logo.png";

const Logo = () => {
    const { theme } = useTheme();
    const isDark = theme === "dark";

    return (
        <div className="ml-3.5 flex h-[32px] w-[85px] items-center justify-center gap-2 pl-[5px]">
            {isDark ? (
                <Image
                    src={darkVaultaLogo}
                    className="!h-[24px] !w-[100px]"
                    alt="dark mode vaulta logo"
                    priority
                    width={100}
                />
            ) : (
                <Image
                    src={vaultaLogo}
                    className="h-full w-full"
                    alt="vaulta logo"
                    priority
                />
            )}
        </div>
    );
};

export default Logo;
