"use client";
import React from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import Image from "next/image";
import vaultaLogo from "../public/images/vaulta-logo.png";
import ChevronRightIcon from "@/components/svg_components/ChevronRightIcon";
import { LogOutIcon } from "lucide-react";
import { useLogoutMutation } from "@/apiSlices/auth/authAPISlice";
import { usePathname, useRouter } from "next/navigation";
import SidebarItem from "./_partial/SidebarItem";
import BankIcon from "@/components/svg_components/BankIcon";
import BarChartIcon from "@/components/svg_components/BarChartIcon";
import SwitchIcon from "@/components/svg_components/SwitchIcon";
import TiltedSendIcon from "@/components/svg_components/TiltedSendIcon";
import SendIcon from "@/components/svg_components/SendIcon";
import GearIcon from "@/components/svg_components/GearIcon";
import { useTheme } from "@/context/ThemeContext";
import { useAppSelector } from "@/redux/hook";
import { getAuthData } from "@/redux/auth/authSlice";
import { getNameInitials } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";

const AppSidebar = () => {
    const { theme } = useTheme();
    const { updateAuthStatus } = useAuth();
    const router = useRouter();
    const pathname = usePathname();
    const [logout] = useLogoutMutation();

    const {
        authUser: { firstName, lastName },
    } = useAppSelector(getAuthData);

    const nameInitials = getNameInitials(`${firstName} ${lastName}`);

    const isActive = (path: string) =>
        pathname === path || pathname.startsWith(`${path}/`);
    const activeColor = theme === "dark" ? "#EAAA08" : "#CA8504";
    const defaultColor = theme === "dark" ? "#fff" : "#A4A7AE";

    const handleClick = (path: string) => {
        router.push(path);
    };

    const handleSignOut = async () => {
        await logout(null);
        // persistor.purge();
        updateAuthStatus(false);
        localStorage.clear();
        router.push("/");
    };

    //  subPath: [{ name: "Payouts", path: "/initiate" }],

    const sidebarItems = [
        { name: "Dashboard", path: "/dashboard", icon: <BarChartIcon /> },
        { name: "Accounts", path: "/accounts", icon: <BankIcon /> },
        { name: "Transactions", path: "/transactions", icon: <SwitchIcon /> },
        {
            name: "Payouts",
            path: "/payouts",
            icon: <TiltedSendIcon />,
        },
        { name: "Instant FX", path: "/fx-transfers", icon: <SendIcon /> },
        { name: "Settings", path: "/settings", icon: <GearIcon /> },
    ];

    return (
        <div className="sticky top-0 z-10 hidden h-screen w-[232px] flex-col justify-between border border-t-0 border-b-0 border-[#F5F5F5] pb-[24px] xl:flex dark:border-[#545252] dark:bg-[#0C0E12]">
            <section className="mt-[24px] flex flex-col gap-[16px]">
                <div className="ml-3.5 flex h-[32px] w-[85px] items-center justify-center gap-2 pl-[5px]">
                    <Image
                        src={vaultaLogo}
                        className="h-full w-full"
                        alt="vaulta logo"
                        priority
                    />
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

            <div className="relative mx-auto flex h-[48px] w-[200px] items-center gap-[8px] px-1">
                <Popover>
                    <div className="flex items-center px-1.5">
                        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] font-semibold text-[#717680] dark:text-[#717680]">
                            {nameInitials}
                        </span>

                        <PopoverTrigger className="flex flex-1 cursor-pointer items-center justify-between">
                            <h2 className="text-[14px] font-semibold text-[#717680] dark:text-[#fff]">
                                {`${firstName} ${lastName}`}
                            </h2>

                            <span className="mr-2.5 cursor-pointer">
                                <ChevronRightIcon />
                            </span>
                        </PopoverTrigger>
                    </div>
                    <PopoverContent
                        side="right"
                        className="mb-2.5 ml-[0px] h-auto w-[236px] p-0"
                    >
                        {" "}
                        <section className="flex flex-col">
                            <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2">
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-[#717680] dark:text-[#fff]">
                                    {nameInitials}
                                </span>

                                <div className="flex h-[40px] w-auto items-center gap-1">
                                    <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                                        {`${firstName} ${lastName}`}
                                    </h2>
                                </div>
                            </div>

                            <div className="flex items-center gap-2.5 px-2 py-3">
                                <button
                                    className="flex cursor-pointer items-center gap-2.5 pl-2"
                                    onClick={handleSignOut}
                                >
                                    <LogOutIcon color="#D92D20" size={17} />

                                    <h2 className="m-0 text-[14px] font-semibold text-[#D92D20]">
                                        Sign out
                                    </h2>
                                </button>
                            </div>
                        </section>
                    </PopoverContent>
                </Popover>
            </div>
        </div>
    );
};

export default AppSidebar;
