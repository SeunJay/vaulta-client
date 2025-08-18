import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import MailIcon from "@/components/svg_components/MailIcon";
import Link from "next/link";
import React from "react";

const EmailVerified = () => {
    return (
        <div className="mt-10.5 flex w-full flex-col items-center justify-center md:mt-0 md:h-screen">
            <div className="flex h-auto w-full flex-col gap-[32px] rounded-[16px] border border-none px-[25px] py-[32px] shadow-none md:w-[554px] md:border md:px-[40px] md:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.10),0px_1px_2px_-1px_rgba(10,13,18,0.10)]">
                <div className="flex flex-col items-center gap-[24px]">
                    <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                        <MailIcon />
                    </span>

                    <div className="flex w-full flex-col items-center gap-[12px]">
                        <h2 className="m-0 text-[18px] leading-[20px] font-semibold text-[#181D27] md:text-[20px] lg:leading-[30px]">
                            Check your email
                        </h2>
                        <p className="m-0 text-center text-[14px] leading-[20px] text-[#535862] md:text-[16px] lg:leading-[24px]">
                            We have sent a default password to the email address
                            you provided. Please check your inbox and spam
                            folder.
                        </p>
                    </div>
                </div>

                <Link
                    href={"/login"}
                    className="mx-auto flex gap-1 text-[14px] text-[#535862]"
                >
                    <ArrowLeftIcon />
                    Back to log in
                </Link>
            </div>
        </div>
    );
};

export default EmailVerified;
