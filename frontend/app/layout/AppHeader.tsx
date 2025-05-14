"use client";
import MoonIcon from "@/components/svg_components/MoonIcon";
import { useTheme } from "@/context/ThemeContext";
import { SunIcon } from "lucide-react";
import { usePathname } from "next/navigation";
import React, { useState } from "react";
import Image from "next/image";
import vaultaLogo from "../public/images/vaulta-logo.png";
import { routeHeaderTextsMap } from "./_partial";
import MobileSidebarModal from "./_partial/MobileSidebarModal";
import MenuIcon from "@/components/svg_components/MenuIcon";
import { useAppSelector } from "@/redux/hook";
import { getAuthData } from "@/redux/auth/authSlice";
import { useFetchAuthUserQuery } from "@/apiSlices/auth/authAPISlice";

const AppHeader = () => {
    const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
    const pathName = usePathname().replace("/", "");
    const { theme, toggleTheme } = useTheme();

    useFetchAuthUserQuery(null);

    console.log("pathName", pathName);

    const {
        authUser: { firstName },
    } = useAppSelector(getAuthData);

    const handleModalVisibility = (status: boolean) => {
        setIsMobileModalOpen(status);
    };

    const renderModal = () => {
        const modal = (
            <MobileSidebarModal
                isOpen={isMobileModalOpen}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="relative h-[54px] w-full">
            {renderModal()}
            {/* Mobile Header */}
            <div className="flex h-[64px] w-full items-center justify-between border border-[#E9EAEB] px-[8px] lg:border-0 xl:hidden dark:border-[#373A41]">
                <div className="h-[32px] w-[85px] cursor-pointer">
                    <Image
                        src={vaultaLogo}
                        className="h-full w-full"
                        width={85}
                        height={32}
                        alt="Vaulta logo"
                        priority
                    />
                </div>

                <section
                    className="cursor-pointer xl:hidden"
                    onClick={() => setIsMobileModalOpen(true)}
                >
                    <MenuIcon
                        fillColor={`${theme === "dark" ? "#000" : "#fff"}`}
                        strokeColor={`${theme === "dark" ? "#fff" : "#414651"}`}
                    />
                </section>
            </div>

            <div className="mx-auto mt-[25px] flex w-[90%] items-center justify-between md:w-[95%] lg:w-[97%] xl:hidden">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[18px] leading-[25px] font-semibold text-[#181D27] md:text-[20px] md:leading-[30px] dark:text-[#fff]">
                        {routeHeaderTextsMap[pathName].header}
                        {pathName === "dashboard" ? ` ${firstName}` : ""}
                    </h2>
                    <p className="m-0 text-[14px] text-[#535862] dark:text-[#fff]">
                        {routeHeaderTextsMap[pathName].description}
                    </p>
                </div>
            </div>

            <section className="hidden w-full items-center justify-between xl:flex">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[18px] leading-[25px] font-semibold text-[#181D27] md:text-[20px] md:leading-[30px] dark:text-[#fff]">
                        {routeHeaderTextsMap[pathName].header}
                        {pathName === "dashboard" ? ` ${firstName}` : ""}
                    </h2>
                    <p className="m-0 text-[14px] text-[#535862] dark:text-[#fff]">
                        {routeHeaderTextsMap[pathName].description}
                    </p>
                </div>

                <div className="hidden h-[48px] w-auto items-center gap-[12px] md:flex">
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
                </div>
            </section>
        </div>
    );
};

export default AppHeader;
