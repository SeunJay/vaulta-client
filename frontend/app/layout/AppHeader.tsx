"use client";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import MoonIcon from "@/components/svg_components/MoonIcon";
import { useTheme } from "@/context/ThemeContext";
import { ChevronDownIcon, LogOutIcon, SunIcon } from "lucide-react";
import { usePathname, useRouter } from "next/navigation";
import React, { useMemo, useState } from "react";
import { routeHeaderTextsMap } from "./_partial";
import MobileSidebarModal from "./_partial/MobileSidebarModal";
import MenuIcon from "@/components/svg_components/MenuIcon";
import {
    useFetchAuthUserQuery,
    useLogoutMutation,
} from "@/apiSlices/auth/authAPISlice";
import MobileUserProfile from "@/components/profile/MobileUserProfile";
import BellIcon from "@/components/svg_components/BellIcon";
import { getNameInitials, getPathPrefix } from "@/lib/utils";
import { useAuth } from "@/context/AuthContext";
import { Switch } from "@/components/ui/switch";
import { toast } from "react-toastify";
import {
    resetAllApiState,
    resetDashboardFully,
    resetFxFully,
    resetSettingsFully,
    resetSwapFully,
} from "@/redux/util";
import { clearLocalStorage } from "./_partial/clearLocalStorage";

const AppHeader = () => {
    const [isChecked, setIsChecked] = useState(false);
    const [isMobileModalOpen, setIsMobileModalOpen] = useState(false);
    let pathName = usePathname().replace("/", "");
    pathName = getPathPrefix(pathName);
    const { theme, toggleTheme } = useTheme();
    const { updateAuthStatus } = useAuth();
    const router = useRouter();

    const isAuthenticated = Boolean(localStorage.getItem("accessToken"));

    const { data, isFetching } = useFetchAuthUserQuery(null, {
        skip: !isAuthenticated,
    });
    const [logout] = useLogoutMutation();

    const fullName = useMemo(() => {
        if (!data) return "";
        return `${data.data?.first_name} ${data.data?.last_name}`;
    }, [data]);

    const role = useMemo(() => {
        if (!data) return "";
        const role = data.data?.role ?? "";
        return role.charAt(0).toUpperCase() + role.slice(1);
    }, [data]);

    const handleModalVisibility = (status: boolean) => {
        setIsMobileModalOpen(status);
    };

    const handleChange = (checked: boolean) => {
        setIsChecked(checked);
        toggleTheme();
    };

    const handleSignOut = async () => {
        await logout(null);
        updateAuthStatus(false);
        resetAllApiState();
        clearLocalStorage();
        router.push("/login");
        toast.success("Signed out successfully");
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

    // h-[54px]

    return (
        <div className="relative h-[86px] w-full">
            {renderModal()}
            {/* Mobile Header */}
            <div className="flex h-[64px] w-full items-center justify-between border border-[#E9EAEB] pr-[15px] pl-[8px] lg:border-0 xl:hidden dark:border-[#373A41]">
                <section
                    className="cursor-pointer xl:hidden"
                    onClick={() => setIsMobileModalOpen(true)}
                >
                    <MenuIcon
                        fillColor={`${theme === "dark" ? "#000" : "#fff"}`}
                        strokeColor={`${theme === "dark" ? "#fff" : "#414651"}`}
                    />
                </section>

                <MobileUserProfile />
            </div>

            <div className="mx-auto mt-[25px] flex w-[90%] items-center justify-between md:w-[95%] lg:w-[97%] xl:hidden">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[18px] leading-[25px] font-semibold text-[#181D27] md:text-[20px] md:leading-[30px] dark:text-[#fff]">
                        {routeHeaderTextsMap[pathName].header}
                        {pathName === "dashboard"
                            ? ` ${fullName.split(" ")[0]}`
                            : ""}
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
                        {pathName === "dashboard"
                            ? ` ${fullName.split(" ")[0]}`
                            : ""}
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
                    {/* <BellIcon /> */}

                    <div className="relative flex h-auto w-auto items-center gap-[6px] pl-[7px]">
                        <div className="flex items-center gap-[8px]">
                            <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] text-[16px] font-semibold text-[#717680]">
                                {getNameInitials(`${fullName}`)}
                            </span>

                            <p className="m-0 text-[14px] font-semibold text-[#717680]">
                                {`${fullName}`}
                            </p>
                        </div>
                        <Popover>
                            <PopoverTrigger className="cursor-pointer">
                                <ChevronDownIcon />
                            </PopoverTrigger>
                            <PopoverContent className="absolute right-[-10px]">
                                <section className="flex flex-col">
                                    <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2 dark:border-[#22262F]">
                                        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-[#717680] dark:text-[#fff]">
                                            {getNameInitials(`${fullName}`)}
                                        </span>

                                        <div className="flex h-[40px] w-auto flex-col gap-0.5">
                                            <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                                                {`${fullName}`}
                                            </h2>
                                            <p className="m-0 text-[13px] text-[#535862]">
                                                {role}
                                            </p>
                                        </div>
                                    </div>

                                    <div className="flex flex-col gap-2.5 px-2 py-3">
                                        {/* <div className="flex items-center justify-between gap-0 px-2 py-3">
                                            <button className="flex cursor-pointer items-center gap-2.5">
                                                {theme === "light" ? (
                                                    <MoonIcon />
                                                ) : (
                                                    <SunIcon color="#A4A7AE" />
                                                )}

                                                <h2 className="m-0 text-[14px] font-normal text-[#414651] dark:text-white">
                                                    {isChecked
                                                        ? "Light Mode"
                                                        : "Dark Mode"}
                                                </h2>
                                            </button>

                                            <Switch
                                                className="cursor-pointer"
                                                checked={isChecked}
                                                onCheckedChange={handleChange}
                                            />
                                        </div> */}
                                        <button
                                            className="flex cursor-pointer items-center gap-2.5 pl-2"
                                            onClick={handleSignOut}
                                        >
                                            <LogOutIcon
                                                color="#D92D20"
                                                size={17}
                                            />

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
            </section>
        </div>
    );
};

export default AppHeader;
