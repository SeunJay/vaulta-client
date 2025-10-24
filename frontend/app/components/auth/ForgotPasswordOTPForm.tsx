"use client";
import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import ArrowLeftIcon from "../svg_components/ArrowLeftIcon";
import MailIcon from "../svg_components/MailIcon";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getAuthData, setResetPasswordOTP } from "@/redux/auth/authSlice";
import ResetPasswordModal from "../modals/auth/ResetPasswordModal";
import { toast } from "react-toastify";
import { APIStatus, BaseAPIResponse } from "@/types";
import { axiosClient } from "@/apiSlices";

const ForgotPasswordOTPForm = () => {
    const { email } = useAppSelector(getAuthData);
    const dispatch = useAppDispatch();
    const [isModalOpen, setIsModalOpen] = useState(false);
    const [resendInTimer, setResendInTimer] = useState(60);
    const [resendIn, setResendIn] = useState(true);

    useEffect(() => {
        // timer for resending password
        let interval: NodeJS.Timeout;
        if (resendInTimer === 0) {
            // if resend time is reached, reset timer
            // setResendInTimer(60);
            setResendIn(false);
        } else {
            interval = setInterval(() => {
                setResendInTimer(prev => {
                    if (prev - 1 === 0) clearInterval(interval);
                    return prev - 1;
                });
            }, 1000);
        }

        return () => {
            clearInterval(interval);
        };
    }, [resendIn, resendInTimer]);

    const handleModalVisibility = (status: boolean) => {
        setIsModalOpen(status);
    };

    const handleForgotPasswordOTP = (otp: string) => {
        dispatch(setResetPasswordOTP(otp));
    };

    const handleResendResetPasswordToken = async () => {
        try {
            const payload = {
                email,
            };
            const response = await axiosClient.patch<BaseAPIResponse>(
                "/auth/reset-password",
                payload,
            );
            if (response.data.status === APIStatus.Success) {
                setIsModalOpen(true);
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };

    const renderResetPasswordModal = () => {
        const modal = (
            <ResetPasswordModal
                isOpen={isModalOpen}
                handleModalVisibility={handleModalVisibility}
                action={handleForgotPasswordOTP}
            />
        );

        return modal;
    };

    return (
        <div className="flex h-auto w-full flex-col gap-[32px] rounded-[16px] border border-none px-[25px] py-[32px] shadow-none md:w-[554px] md:border md:px-[40px] md:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.10),0px_1px_2px_-1px_rgba(10,13,18,0.10)]">
            {renderResetPasswordModal()}
            <div className="flex flex-col items-center gap-[24px]">
                <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                    <MailIcon />
                </span>

                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="m-0 text-[18px] leading-[20px] font-semibold text-[#181D27] md:text-[20px] lg:leading-[30px]">
                        Check your email
                    </h2>
                    <p className="m-0 text-center text-[14px] leading-[20px] text-[#535862] md:text-[16px] lg:leading-[24px]">
                        We sent an 0TP to {email}
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-[24px]">
                <Button
                    className="mt-1.5 !h-[40px] w-full cursor-pointer bg-[#EAAA08] text-white"
                    type="button"
                    variant={"primary"}
                    onClick={() => setIsModalOpen(true)}
                >
                    Enter OTP
                </Button>
            </div>

            <p className="m-0 mx-auto text-[14px] text-[#535862]">
                Didn’t receive the email?
                <span
                    className={`ml-1 cursor-pointer text-[#A15C07] ${resendInTimer > 0 && "!cursor-not-allowed"}`}
                    onClick={() => {
                        if (resendInTimer > 0) return;
                        handleResendResetPasswordToken();
                    }}
                >
                    {resendInTimer > 0
                        ? `Resend in ${resendInTimer}s`
                        : "Click to resend code"}
                </span>
            </p>

            <Link
                href={"/login"}
                className="mx-auto flex gap-1 text-[14px] text-[#535862]"
            >
                <ArrowLeftIcon />
                Back to log in
            </Link>
        </div>
    );
};

export default ForgotPasswordOTPForm;
