import AcceptInvitationForm from "@/components/auth/AcceptInvitationForm";
import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import LockIcon from "@/components/svg_components/LockIcon";
import Link from "next/link";
import React from "react";

const AcceptInvitation = () => {
    return (
        <div className="mt-10.5 flex w-full flex-col items-center justify-center md:mt-0 md:h-screen">
            <section className="mx-auto mt-3 flex h-auto w-full flex-col gap-[32px] px-5 md:mt-10 md:w-[500px] lg:mt-25 lg:px-0">
                <div className="flex flex-col items-center gap-[24px]">
                    <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                        <LockIcon />
                    </span>
                    <div className="flex w-full flex-col items-center gap-[12px]">
                        <h2 className="text-center text-[24px] leading-[30px] font-semibold text-[#181D27] lg:text-[36px] lg:leading-[44px]">
                            Accept Invite
                        </h2>
                        <p className="text-center text-[14px] leading-[20px] font-normal text-[#535862] lg:text-[14px] lg:leading-[24px]">
                            Enter the details below to start collaborating on
                            the KYB verification process.
                        </p>
                    </div>
                </div>

                <AcceptInvitationForm />

                <Link
                    href={"/login"}
                    className="mx-auto flex gap-1 text-[14px] text-[#535862]"
                >
                    <ArrowLeftIcon />
                    Back to log in
                </Link>
            </section>
        </div>
    );
};

export default AcceptInvitation;
