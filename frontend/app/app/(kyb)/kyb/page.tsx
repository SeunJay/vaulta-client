import React from "react";
import Link from "next/link";

import vaultaLogo from "../../../public/images/vaulta-logo.png";
import VerticalSeparator from "@/components/svg_components/VerticalSeparator";
import Image from "next/image";
import KybLayout from "./_partial/KybLayout";
import MobileUserProfile from "@/components/profile/MobileUserProfile";
import Logo from "./_partial/Logo";

const Kyb = () => {
    return (
        <main className="h-auto md:min-h-screen dark:bg-[#0C0E12]">
            <header className="sticky top-0 z-30 flex h-[76px] w-full items-center justify-between border-b border-b-[#F5F5F5] bg-[#fff] px-[12px] py-[8px] md:px-[32px] dark:border-[#45464b] dark:bg-[#0C0E12]">
                <div className="flex cursor-pointer items-center gap-[12px]">
                    {/* <div className="h-[32px] w-[85px]">
                        <Image
                            src={vaultaLogo}
                            className="h-full w-full"
                            width={85}
                            height={32}
                            alt="Vaulta logo"
                            priority
                        />
                    </div> */}
                    <Logo />
                    <span className="hidden md:block">
                        <VerticalSeparator />
                    </span>

                    <h2 className="ml-1.5 hidden text-[14px] font-semibold text-[#181D27] md:block dark:text-[#fff]">
                        KYB Verification
                    </h2>
                </div>

                <div className="flex items-center gap-3.5">
                    <Link
                        href={"/welcome"}
                        className="hidden h-[40px] w-[120px] items-center justify-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:flex dark:border-[#45464b] dark:text-[#fff]"
                    >
                        Back
                    </Link>
                    <div className="hidden md:block">
                        <MobileUserProfile />
                    </div>
                </div>

                <section className="cursor-pointer md:hidden">
                    <MobileUserProfile />
                </section>
            </header>

            <KybLayout />
        </main>
    );
};

export default Kyb;
