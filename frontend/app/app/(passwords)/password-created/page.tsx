import ForgotPasswordForm from "@/components/auth/ForgotPasswordForm";
import React from "react";
import { Button } from "@/components/ui/button";
import CheckedCircleIcon from "@/components/svg_components/CheckedCircleIcon";
import Link from "next/link";

const PasswordCreated = () => {
    return (
        <div className="mt-10.5 flex w-full flex-col items-center justify-center md:mt-0 md:h-screen">
            <div className="flex h-auto w-full flex-col gap-[32px] rounded-[16px] border border-none px-[25px] py-[32px] shadow-none md:w-[554px] md:border md:px-[40px] md:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.10),0px_1px_2px_-1px_rgba(10,13,18,0.10)]">
                <div className="flex flex-col items-center gap-[24px]">
                    <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                        <CheckedCircleIcon />
                    </span>

                    <div className="flex w-full flex-col items-center gap-[12px]">
                        <h2 className="m-0 text-[18px] leading-[20px] font-semibold text-[#181D27] md:text-[20px] lg:leading-[30px]">
                            Password Created
                        </h2>
                        <p className="m-0 text-center text-[14px] leading-[20px] text-[#535862] md:text-[16px] lg:leading-[24px]">
                            Your password has been created. Click below to log
                            in.
                        </p>
                    </div>
                </div>

                <Link
                    href={"/login"}
                    className="mt-1.5 flex !h-[40px] w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#EAAA08] text-[#fff] hover:bg-[#EAAA08]"
                >
                    Log In
                </Link>
            </div>
        </div>
    );
};

export default PasswordCreated;
