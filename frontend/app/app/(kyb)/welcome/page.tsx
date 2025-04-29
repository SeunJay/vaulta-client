"use client";
import { useFetchAuthUserQuery } from "@/apiSlices/auth/authAPISlice";
import BuildingIcon from "@/components/svg_components/BuildingIcon";
import FilePlusIcon from "@/components/svg_components/FilePlusIcon";
import PlusIcon from "@/components/svg_components/PlusIcon";
import UsersIcon from "@/components/svg_components/UsersIcon";
import KybSummaryCard from "@/components/welcome/KybSummaryCard";
import WelcomeHeader from "@/components/welcome/WelcomeHeader";
import WelcomeHeading from "@/components/welcome/WelcomeHeading";
import Link from "next/link";
import React from "react";

const KybWelcome = () => {
    const { data, isFetching } = useFetchAuthUserQuery(null);
    const currentYear = new Date().getFullYear();

    return (
        <main className="no-scrollbar flex h-auto w-full flex-col md:h-screen dark:bg-[#0C0E12]">
            <WelcomeHeader />

            <div className="mt-[23px] flex w-full flex-col gap-[48px] dark:bg-[#0C0E12]">
                <section className="flex w-full items-center justify-center">
                    <WelcomeHeading />
                </section>

                <div className="mx-auto flex w-[90%] flex-col gap-[30px] lg:w-[90%]">
                    <section className="skeuomorphic-box flex h-auto w-full flex-col items-start justify-between gap-[12px] rounded-[8px] p-[16px] md:flex-row md:items-center md:px-[14px] md:py-[10px] lg:h-[90px]">
                        <div className="flex flex-col flex-wrap gap-[5px]">
                            <h2 className="m-0 text-[18px] leading-[28px] font-semibold text-[#fff]">
                                KYB VERIFICATION
                            </h2>

                            <p className="m-0 text-[14px] leading-[20px] font-normal text-[#fff]">
                                Provide key company details, ownership
                                information, and required documents to help us
                                confirm your entity.
                            </p>
                        </div>

                        <Link
                            href={"#"}
                            className="flex h-[40px] w-[120px] items-center justify-center rounded-[8px] bg-[#EAAA08] px-[5px] py-[5px] text-[14px] leading-[20px] text-[#fff] lg:w-auto lg:px-[14px] lg:py-[10px]"
                        >
                            Start KYB
                        </Link>
                    </section>

                    <section className="flex flex-col gap-[24px] md:flex-row">
                        <div className="flex h-[220px] w-full flex-col justify-between gap-[16px] rounded-[16px] border border-[#D5D7DA] p-[15px] md:h-[280px] md:w-[50%] md:p-[20px] 2xl:h-[220px]">
                            <div className="flex flex-col gap-[8px]">
                                <h2 className="m-0 text-[14px] leading-[20px] font-medium text-[#181D27] dark:text-[#fff]">
                                    Invite Collaborator
                                </h2>

                                <p className="m-0 w-full text-[12px] leading-[18px] text-[#717680] md:w-[75%] lg:w-[85%]">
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
                                <span className="text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                                    Invite Collaborator
                                </span>
                            </div>
                        </div>
                        <div className="flex h-auto w-full flex-col gap-[24px] md:w-[50%]">
                            <KybSummaryCard
                                title="Business Information"
                                description="Tell us about your company—basic details to help us verify your business."
                                percentage={80}
                                icon={<BuildingIcon />}
                            />
                            <KybSummaryCard
                                title="Directors Information"
                                description="Share details of your directors or key individuals associated with the business."
                                percentage={20}
                                icon={<UsersIcon />}
                            />
                            <KybSummaryCard
                                title="Upload Documents"
                                description="Upload the required documents so we can complete your verification."
                                percentage={50}
                                icon={<FilePlusIcon />}
                            />
                        </div>
                    </section>
                </div>
            </div>

            <div className="mx-auto mt-[30px] mb-[30px] flex h-[52px] w-[90%] items-center justify-between md:mt-auto dark:bg-[#0C0E12]">
                <h2 className="text-[14px] leading-[20px] text-[#535862]">
                    © Vaulta Inc {currentYear}
                </h2>
            </div>
        </main>
    );
};

export default KybWelcome;
