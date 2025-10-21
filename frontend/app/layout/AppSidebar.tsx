"use client";
import React from "react";
import Image from "next/image";
import vaultaLogo from "../public/images/vaulta-logo.png";
import darkVaultaLogo from "../public/images/dark-vaulta-logo.png";
import { usePathname, useRouter } from "next/navigation";
import SidebarItem from "./_partial/SidebarItem";
import BankIcon from "@/components/svg_components/BankIcon";
import BarChartIcon from "@/components/svg_components/BarChartIcon";
import SwitchIcon from "@/components/svg_components/SwitchIcon";
import TiltedSendIcon from "@/components/svg_components/TiltedSendIcon";
import SendIcon from "@/components/svg_components/SendIcon";
import GearIcon from "@/components/svg_components/GearIcon";
import { useTheme } from "@/context/ThemeContext";
import UsersIcon from "@/components/svg_components/UsersIcon";
import { useFetchCurrencySettingsQuery } from "@/apiSlices/settings/settingsAPISlice";

const AppSidebar = () => {
    const { theme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();

    const isDark = theme === "dark";

    const isActive = (path: string) =>
        pathname === path || pathname.startsWith(`${path}/`);
    const activeColor = theme === "dark" ? "#EAAA08" : "#CA8504";
    const defaultColor = theme === "dark" ? "#fff" : "#A4A7AE";

    const handleClick = (path: string) => {
        router.push(path);
    };

    useFetchCurrencySettingsQuery(null);

    const sidebarItems = [
        { name: "Dashboard", path: "/dashboard", icon: <BarChartIcon /> },
        { name: "Accounts", path: "/accounts", icon: <BankIcon /> },
        { name: "Transactions", path: "/transactions", icon: <SwitchIcon /> },
        {
            name: "Payouts",
            path: "/payouts",
            icon: <TiltedSendIcon />,
        },
        // { name: "Instant FX", path: "/fx-transfers", icon: <SendIcon /> },
        { name: "Beneficiaries", path: "/beneficiaries", icon: <UsersIcon /> },
        { name: "Settings", path: "/settings", icon: <GearIcon /> },
    ];

    // 13161B
    // 0C0E12

    return (
        <div className="sticky top-0 z-10 hidden h-screen w-[232px] flex-col justify-between border border-t-0 border-b-0 border-[#F5F5F5] bg-[#fff] pb-[24px] xl:flex dark:border-[#545252] dark:bg-[#0C0E12]">
            <section className="mt-[24px] flex flex-col gap-[16px]">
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

                <div className="flex flex-col items-center gap-1 px-[16px]">
                    {sidebarItems.map(item => {
                        return (
                            <SidebarItem
                                key={item.name}
                                name={item.name}
                                activePath={pathname}
                                path={item.path}
                                icon={React.cloneElement(item.icon, {
                                    strokeColor: isActive(item.path)
                                        ? activeColor
                                        : defaultColor,
                                })}
                                handleClick={handleClick}
                            />
                        );
                    })}
                </div>
            </section>
        </div>
    );
};

export default AppSidebar;
