"use client";

import PlusIcon from "@/components/svg_components/PlusIcon";
import dynamic from "next/dynamic";
import WelcomeHeader from "@/components/welcome/WelcomeHeader";
import WelcomeHeading from "@/components/welcome/WelcomeHeading";
import Link from "next/link";
import React, { Suspense } from "react";

// Lazy load KYB summary (improves LCP by deferring below-the-fold content)
const KybSummary = dynamic(() => import("@/components/welcome/KybSummary"), {
    ssr: false,
    loading: () => <div className="min-h-[220px] w-full bg-transparent" />, // fallback
});

const KybWelcome = () => {
    const currentYear = new Date().getFullYear();

    return (
        <main className="no-scrollbar flex h-auto w-full flex-col md:h-screen dark:bg-[#0C0E12]">
            <WelcomeHeader />

            <div className="mt-[23px] flex w-full flex-col gap-[48px] dark:bg-[#0C0E12]">
                <section className="flex w-full items-center justify-center">
                    <WelcomeHeading />
                </section>

                <div className="mx-auto flex w-[90%] flex-col gap-[30px]">
                    <section className="skeuomorphic-box flex h-auto w-full flex-col items-start justify-between gap-[12px] rounded-[8px] p-[16px] md:flex-row md:items-center md:px-[14px] md:py-[10px] lg:h-[90px]">
                        <div className="flex flex-col gap-[5px]">
                            <h2 className="text-[18px] leading-[28px] font-semibold text-white">
                                KYB VERIFICATION
                            </h2>
                            <p className="max-w-[600px] text-[14px] leading-[20px] text-white">
                                Provide key company details, ownership
                                information, and required documents to help us
                                confirm your entity.
                            </p>
                        </div>

                        <Link
                            href="#"
                            className="flex h-[40px] w-[120px] items-center justify-center rounded-[8px] bg-[#EAAA08] px-[14px] py-[10px] text-[14px] leading-[20px] text-white lg:w-auto"
                        >
                            Start KYB
                        </Link>
                    </section>

                    <section className="flex flex-col gap-[24px] md:flex-row">
                        <div className="flex min-h-[280px] w-full flex-col justify-between gap-[12px] rounded-[16px] border border-[#D5D7DA] p-[20px] md:w-[50%]">
                            <div className="flex flex-col gap-[8px]">
                                <h2 className="text-[14px] leading-[20px] font-medium text-[#181D27] dark:text-white">
                                    Invite Collaborator
                                </h2>
                                <p className="max-w-[600px] text-[12px] leading-[18px] text-[#717680]">
                                    Invite trusted parties from your
                                    organization to upload required personal or
                                    business information (such as ID, address,
                                    and ownership details). Collaborators can
                                    help complete your verification faster and
                                    more accurately.
                                </p>
                            </div>

                            <div className="flex h-[40px] w-[180px] cursor-pointer items-center justify-center gap-[5px] rounded-[8px] border border-[#D5D7DA] px-[14px] py-[10px]">
                                <PlusIcon />
                                <span className="text-[14px] leading-[20px] font-medium text-[#414651] dark:text-white">
                                    Invite Collaborator
                                </span>
                            </div>
                        </div>

                        <Suspense
                            fallback={
                                <div className="min-h-[280px] w-full md:w-[50%]" />
                            }
                        >
                            <KybSummary />
                        </Suspense>
                    </section>
                </div>
            </div>

            <footer className="mx-auto mt-[30px] mb-[30px] flex h-[52px] w-[90%] items-center justify-between md:mt-auto dark:bg-[#0C0E12]">
                <h2 className="text-[14px] leading-[20px] text-[#535862]">
                    © Vaulta Inc {currentYear}
                </h2>
            </footer>
        </main>
    );
};

export default KybWelcome;
