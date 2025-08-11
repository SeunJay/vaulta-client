"use client";
import React from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    useFetchAuthUserQuery,
    useLogoutMutation,
} from "@/apiSlices/auth/authAPISlice";
import { useRouter } from "next/navigation";
import { getNameInitials } from "@/lib/utils";
import MoonIcon from "../svg_components/MoonIcon";
import { LogOutIcon, SunIcon } from "lucide-react";
import { Switch } from "../ui/switch";
import { toast } from "react-toastify";
import { resetAllApiState } from "@/redux/util";
import { clearLocalStorage } from "@/layout/_partial/clearLocalStorage";
import { useAuth } from "@/context/AuthContext";

const MobileUserProfile = () => {
    const isAuthenticated = Boolean(localStorage.getItem("accessToken"));
    const { data } = useFetchAuthUserQuery(null, {
        skip: !isAuthenticated,
    });
    const [logout] = useLogoutMutation();
    const router = useRouter();
    const { updateAuthStatus } = useAuth();

    const fullName = data
        ? `${data.data?.first_name} ${data.data?.last_name}`
        : "";
    let role = data?.data?.role ?? "";
    role = role.charAt(0).toUpperCase() + role.slice(1);

    const handleSignOut = async () => {
        await logout(null);
        updateAuthStatus(false);
        resetAllApiState();
        clearLocalStorage();
        router.push("/login");
        toast.success("Signed out successfully");
    };

    const Avatar = (
        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] text-[16px] font-semibold text-[#717680] dark:bg-[#0C0E12] dark:text-white">
            {getNameInitials(fullName)}
        </span>
    );

    return (
        <Popover>
            <PopoverTrigger className="cursor-pointer">{Avatar}</PopoverTrigger>
            <PopoverContent className="dark:bg-[#0C0E12]">
                <section className="flex flex-col">
                    <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2 dark:border-[#22262F]">
                        {Avatar}
                        <div className="flex flex-col gap-0.5">
                            <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
                                {fullName}
                            </h2>
                            <p className="text-[13px] text-[#535862]">
                                {role}
                            </p>
                        </div>
                    </div>

                    <div className="flex flex-col gap-2.5 px-2 py-3">
                        {/* <div className="flex items-center justify-between px-2 py-3">
                            <button
                                className="flex items-center gap-2.5"
                                aria-label="Toggle theme"
                                onClick={toggleTheme}
                            >
                                {theme === "light" ? (
                                    <MoonIcon />
                                ) : (
                                    <SunIcon color="#A4A7AE" />
                                )}
                                <h2 className="text-[14px] text-[#414651] dark:text-white">
                                    {theme === "light"
                                        ? "Dark Mode"
                                        : "Light Mode"}
                                </h2>
                            </button>

                            <Switch
                                className="cursor-pointer"
                                checked={theme === "dark"}
                                onCheckedChange={toggleTheme}
                            />
                        </div> */}

                        <button
                            className="flex items-center gap-2.5 pl-2"
                            onClick={handleSignOut}
                            aria-label="Sign out"
                        >
                            <LogOutIcon color="#D92D20" size={17} />
                            <h2 className="text-[14px] font-semibold text-[#D92D20]">
                                Sign out
                            </h2>
                        </button>
                    </div>
                </section>
            </PopoverContent>
        </Popover>
    );
};

export default MobileUserProfile;
