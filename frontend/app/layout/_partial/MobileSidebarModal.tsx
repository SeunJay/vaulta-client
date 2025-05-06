import React from "react";
import {
    Sheet,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import AppSidebar from "../AppSidebar";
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
    const { theme } = useTheme();
    const router = useRouter();
    const pathname = usePathname();
    const [logout] = useLogoutMutation();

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
            {" "}
            <SheetContent side="left" className="!max-w-[232px] !gap-0">
                <SheetHeader>
                    <SheetTitle></SheetTitle>
                    <SheetDescription></SheetDescription>
                </SheetHeader>
                <div className="mt-[-30px]">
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
            </SheetContent>
        </Sheet>
    );
};

export default MobileSidebarModal;
