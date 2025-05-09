import React, { useState } from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { useTheme } from "@/context/ThemeContext";
import { usePathname, useRouter } from "next/navigation";
import { useLogoutMutation } from "@/apiSlices/auth/authAPISlice";
import vaultaLogo from "../../public/images/vaulta-logo.png";
import BankIcon from "@/components/svg_components/BankIcon";
import BarChartIcon from "@/components/svg_components/BarChartIcon";
import SwitchIcon from "@/components/svg_components/SwitchIcon";
import TiltedSendIcon from "@/components/svg_components/TiltedSendIcon";
import SendIcon from "@/components/svg_components/SendIcon";
import GearIcon from "@/components/svg_components/GearIcon";
import Image from "next/image";
import SidebarItem from "./SidebarItem";
import ChevronRightIcon from "@/components/svg_components/ChevronRightIcon";
import { LogOutIcon, SunIcon } from "lucide-react";
import MoonIcon from "@/components/svg_components/MoonIcon";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const sidebarItems = [
    { name: "Dashboard", path: "/dashboard", icon: <BarChartIcon /> },
    { name: "Accounts", path: "/accounts", icon: <BankIcon /> },
    { name: "Transactions", path: "/transactions", icon: <SwitchIcon /> },
    { name: "Payouts", path: "/payouts", icon: <TiltedSendIcon /> },
    { name: "FX Transfer", path: "/fx-transfers", icon: <SendIcon /> },
    { name: "Settings", path: "/settings", icon: <GearIcon /> },
];

const MobileSidebarModal = ({ isOpen, handleModalVisibility }: Props) => {
    const { theme, toggleTheme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();
    const [logout] = useLogoutMutation();

    const [isPopoverOpen, setPopoverOpen] = useState(false);

    const isActive = (path: string) => pathname === path;
    const activeColor = theme === "dark" ? "#fff" : "#CA8504";
    const defaultColor = theme === "dark" ? "#fff" : "#A4A7AE";

    const handleClick = (path: string) => {
        router.push(path);
    };

    const handleSignOut = async () => {
        await logout(null);
        localStorage.clear();
        router.push("/");
    };

    return (
        <Sheet open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <SheetContent side="left" className="!max-w-[232px] !gap-0">
                <SheetHeader>
                    <SheetTitle></SheetTitle>
                    <SheetDescription></SheetDescription>
                </SheetHeader>
                <div className="mt-[-30px] flex h-full flex-col justify-between pb-[30px]">
                    <section className="mt-[24px] flex flex-col gap-[16px]">
                        <div className="flex h-[32px] w-[85px] items-center gap-2 pl-[5px] lg:mx-0">
                            <Image
                                src={vaultaLogo}
                                className="h-full w-full"
                                alt="vaulta logo"
                                priority
                            />
                        </div>

                        <div className="flex flex-col items-center gap-1 px-[16px]">
                            {sidebarItems.map(item => (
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
                            ))}
                        </div>
                    </section>

                    <div className="relative mx-auto flex h-[48px] w-[200px] items-center gap-[8px] px-1">
                        <Popover
                            open={isPopoverOpen}
                            onOpenChange={setPopoverOpen}
                        >
                            <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] font-semibold text-[#717680] dark:text-[#fff]">
                                TD
                            </span>

                            <PopoverTrigger asChild>
                                <button
                                    type="button"
                                    className="flex flex-1 cursor-pointer items-center justify-between border-none bg-transparent outline-none"
                                >
                                    <h2 className="text-[14px] font-semibold text-[#717680] dark:text-[#fff]">
                                        Tunde Dada
                                    </h2>
                                    <span className="mr-2.5 cursor-pointer">
                                        <ChevronRightIcon />
                                    </span>
                                </button>
                            </PopoverTrigger>

                            <PopoverContent
                                asChild={false}
                                side="left"
                                className="mb-2.5 ml-[0px] h-auto max-w-[236px] p-0"
                            >
                                <section className="flex flex-col">
                                    <div className="flex items-center gap-2.5 border-b border-[#E9EAEB] p-2">
                                        <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-[#717680] dark:text-[#fff]">
                                            TD
                                        </span>

                                        <div className="flex h-[40px] w-auto items-center gap-1">
                                            <h2 className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-[#fff]">
                                                Tunde Dada
                                            </h2>
                                        </div>
                                    </div>

                                    <div className="flex items-center justify-between gap-0 px-2 py-3">
                                        <div
                                            className="flex h-[36px] w-[40px] cursor-pointer items-center justify-center"
                                            onClick={e => {
                                                e.stopPropagation();
                                                toggleTheme();
                                            }}
                                        >
                                            {theme === "light" ? (
                                                <MoonIcon />
                                            ) : (
                                                <SunIcon color="#A4A7AE" />
                                            )}
                                        </div>
                                    </div>

                                    <div className="flex items-center gap-2.5 px-2 py-3">
                                        <button
                                            className="flex cursor-pointer items-center gap-2.5 pl-2"
                                            onClick={e => {
                                                e.stopPropagation();
                                                handleSignOut();
                                            }}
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
            </SheetContent>
        </Sheet>
    );
};

export default MobileSidebarModal;
