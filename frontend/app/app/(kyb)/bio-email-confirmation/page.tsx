"use client";
import { useResendBiometricsVerificationMutation } from "@/apiSlices/kyb/kybAPISlice";
import MailIcon from "@/components/svg_components/MailIcon";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getBioVerificationInfo } from "@/redux/kyb/kybSlice";
import { APIStatus } from "@/types";
import Link from "next/link";
import React from "react";
import { toast } from "react-toastify";

const BioEmailConfirmation = () => {
    const bioVerificationInfo = useAppSelector(getBioVerificationInfo);

    const dispatch = useAppDispatch();

    const [resendBiometricsRequest, { isLoading }] =
        useResendBiometricsVerificationMutation();

    const handleResendBiometricsVerification = async () => {
        try {
            const response =
                await resendBiometricsRequest(bioVerificationInfo).unwrap();

            if (response.status === APIStatus.Success) {
                toast.success("Request resent successfully!", {
                    position: "top-right",
                });
            }
        } catch (error: any) {
            toast.error(error.data.message);
        }
    };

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
                            We sent a verification link to{" "}
                            {bioVerificationInfo.email}
                        </p>
                    </div>
                </div>

                <Link
                    href={"/kyb"}
                    className="mt-0 flex !h-[40px] w-full cursor-pointer items-center justify-center rounded-[8px] bg-[#EAAA08] text-[#fff] hover:bg-[#A15C07]"
                >
                    Back to KYB
                </Link>

                <p className="text-center text-[14px] leading-[20px] text-[#535862]">
                    Didn’t receive the email?
                    <button
                        className="ml-1 cursor-pointer text-[#A15C07]"
                        onClick={handleResendBiometricsVerification}
                    >
                        Click to resend
                    </button>
                </p>
            </div>
        </div>
    );
};

export default BioEmailConfirmation;
