"use client";
import React, { useMemo } from "react";
import Skeleton from "react-loading-skeleton";
import "react-loading-skeleton/dist/skeleton.css";
import vaultaLogo from "../../public/images/vaulta-logo.png";
import Image from "next/image";
import MoonIcon from "../svg_components/MoonIcon";
import BellIcon from "../svg_components/BellIcon";
import ChevronDownIcon from "../svg_components/ChevronDownIcon";
import MenuIcon from "../svg_components/MenuIcon";
import { useTheme } from "@/context/ThemeContext";
import { SunIcon } from "lucide-react";
import { useFetchAuthUserQuery } from "@/apiSlices/auth/authAPISlice";
import { getNameInitials } from "@/lib/utils";

const WelcomeHeader = () => {
    const { data, isFetching } = useFetchAuthUserQuery(null);

    const { theme, toggleTheme } = useTheme();

    const fullName = useMemo(() => {
        if (!data) return "";
        return `${data.data?.first_name} ${data.data?.last_name}`;
    }, [data]);

    return (
        <header className="sticky top-0 z-30 flex h-[90px] w-full items-center justify-between border-b border-b-[#F5F5F5] bg-[#fff] px-[15px] md:h-[72px] md:px-[32] dark:bg-[#0C0E12]">
            <div className="h-[32px] w-[85px]">
                <Image
                    src={vaultaLogo}
                    className="h-full w-full"
                    width={85}
                    height={32}
                    alt="Vaulta logo"
                    priority
                />
            </div>

            <section className="hidden h-[48px] w-auto items-center gap-[12px] md:flex">
                <button
                    className="flex h-[36px] w-[40px] cursor-pointer items-center justify-center"
                    onClick={toggleTheme}
                >
                    {theme === "light" ? (
                        <MoonIcon />
                    ) : (
                        <SunIcon color="#A4A7AE" />
                    )}
                </button>
                <span className="flex h-[36px] w-[40px] items-center justify-center">
                    <BellIcon />
                </span>

                <div className="flex h-auto flex-1 items-center gap-[6px] p-[5px]">
                    {isFetching ? (
                        <>
                            {" "}
                            <div className="flex items-center gap-[8px]">
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] text-[16px] font-semibold text-[#717680]">
                                    <Skeleton
                                        circle
                                        height={40}
                                        width={40}
                                        containerClassName="flex items-center justify-center"
                                    />
                                </span>

                                <p className="m-0 text-[14px] font-semibold text-[#717680]">
                                    <Skeleton height={20} width={120} />
                                </p>
                            </div>
                            <ChevronDownIcon />
                        </>
                    ) : (
                        <>
                            <div className="flex items-center gap-[8px]">
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] text-[16px] font-semibold text-[#717680]">
                                    {getNameInitials(fullName)}
                                </span>

                                <p className="m-0 text-[14px] font-semibold text-[#717680]">
                                    {fullName}
                                </p>
                            </div>
                            <ChevronDownIcon />
                        </>
                    )}
                </div>
            </section>

            <section className="cursor-pointer md:hidden">
                <MenuIcon />
            </section>
        </header>
    );
};

export default WelcomeHeader;
