"use client";
import React, { useMemo, useState } from "react";
import { Skeleton } from "@/components/ui/skeleton";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import vaultaLogo from "../../public/images/vaulta-logo.png";
import Image from "next/image";
import MoonIcon from "../svg_components/MoonIcon";
import BellIcon from "../svg_components/BellIcon";
import ChevronDownIcon from "../svg_components/ChevronDownIcon";
import { useTheme } from "@/context/ThemeContext";
import { LogOutIcon, SunIcon } from "lucide-react";
import {
    useFetchAuthUserQuery,
    useLogoutMutation,
} from "@/apiSlices/auth/authAPISlice";
import { getNameInitials } from "@/lib/utils";
import { useRouter } from "next/navigation";
import { Switch } from "../ui/switch";
import { useAuth } from "@/context/AuthContext";
import { toast } from "react-toastify";
import { resetAllApiState } from "@/redux/util";
import { clearLocalStorage } from "@/layout/_partial/clearLocalStorage";

const WelcomeHeader = () => {
    const [isChecked, setIsChecked] = useState(false);
    const { updateAuthStatus } = useAuth();

    const isAuthenticated = Boolean(localStorage.getItem("accessToken"));
    const { data, isFetching } = useFetchAuthUserQuery(null, {
        skip: !isAuthenticated,
    });
    const router = useRouter();

    const { theme, toggleTheme } = useTheme();
    const [logout] = useLogoutMutation();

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

    const fullName = useMemo(() => {
        if (!data) return "";
        return `${data.data?.first_name} ${data.data?.last_name}`;
    }, [data]);

    const role = useMemo(() => {
        if (!data) return "";
        const role = data.data?.role ?? "";
        return role.charAt(0).toUpperCase() + role.slice(1);
    }, [data]);

    return (
        <header className="sticky top-0 z-30 flex h-[90px] w-full items-center justify-between border-b border-b-[#F5F5F5] bg-[#fff] px-[15px] md:h-[72px] md:px-[32] dark:border-[#45464b] dark:bg-[#0C0E12]">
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
                <span className="flex h-[36px] w-[40px] items-center justify-center">
                    <BellIcon />
                </span>

                <div className="flex h-auto flex-1 items-center gap-[6px] p-[5px]">
                    {isFetching ? (
                        <>
                            <div className="flex items-center gap-[8px]">
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full text-[16px] font-semibold text-[#717680]">
                                    <Skeleton className="flex h-[40px] w-[40px] items-center justify-center rounded-full" />
                                </span>

                                <div className="m-0 text-[14px] font-semibold text-[#717680]">
                                    <Skeleton className="h-[20px] w-[120px]" />
                                </div>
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
                            <Popover>
                                <PopoverTrigger className="flex flex-1 cursor-pointer items-center justify-between">
                                    <ChevronDownIcon />
                                </PopoverTrigger>
                                <PopoverContent className="mb-2.5 ml-[0px] h-auto w-[236px] p-0">
                                    {" "}
                                    <section className="flex flex-col">
                                        <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2 dark:border-[#22262F]">
                                            <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-[#717680] dark:text-[#fff]">
                                                {getNameInitials(fullName)}
                                            </span>

                                            <div className="flex h-[40px] w-auto flex-col gap-0.5">
                                                <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                                                    {fullName}
                                                </h2>
                                                <p className="m-0 text-[13px] text-[#535862]">
                                                    {role}
                                                </p>
                                            </div>
                                        </div>

                                        <div className="flex flex-col gap-2.5 px-2 py-3">
                                            <div className="flex items-center justify-between gap-0 px-2 py-3">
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
                                                    onCheckedChange={
                                                        handleChange
                                                    }
                                                />
                                            </div>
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
                        </>
                    )}
                </div>
            </section>

            <section className="cursor-pointer md:hidden">
                <Popover>
                    <PopoverTrigger>
                        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] text-[16px] font-semibold text-[#717680] dark:bg-[#0C0E12]">
                            {getNameInitials(fullName)}
                        </span>
                    </PopoverTrigger>
                    <PopoverContent className="">
                        <section className="flex flex-col">
                            <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2 dark:border-[#22262F]">
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-[#717680] dark:text-[#fff]">
                                    {getNameInitials(fullName)}
                                </span>

                                <div className="flex h-[40px] w-auto flex-col gap-0.5">
                                    <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                                        {fullName}
                                    </h2>
                                    <p className="m-0 text-[13px] text-[#535862]">
                                        {role}
                                    </p>
                                </div>
                            </div>

                            <div className="flex flex-col gap-2.5 px-2 py-3">
                                <div className="flex items-center justify-between gap-0 px-2 py-3">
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
                                </div>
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
            </section>
        </header>
    );
};

export default WelcomeHeader;
