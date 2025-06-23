import React, { useEffect, useState } from "react";
import { useFormik } from "formik";
import * as Yup from "yup";
import { Button } from "@/components/ui/button";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogFooter,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import KeyIcon from "@/components/svg_components/KeyIcon";
import { useRouter } from "next/navigation";

export const initialValues = {
    token: "",
};

const resetPasswordModalValues = Yup.object().shape({
    token: Yup.string()
        .trim()
        .required("OTP is required")
        .min(6, "OTP must be 6 characters")
        .max(6, "OTP must be 6 characters"),
});

export interface IVerifyEmailProps {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    action: (otp: string) => void;
}

const ResetPasswordModal = ({
    isOpen,
    handleModalVisibility,
    action,
}: IVerifyEmailProps) => {
    const [token, setToken] = useState("");
    const router = useRouter()

    const handleTokenChange = (token: string) => {
        setToken(token);
    };

    const handleClick = (token: string) => {
        action(token);
        handleModalVisibility(false);
        router.push('/reset-password')
    };

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="max-w-[488px] overflow-hidden px-2 pt-5 pb-[40px] md:p-6 md:pb-[40px]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                        <KeyIcon />
                    </div>
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27]">
                            Reset Password
                        </DialogTitle>
                        <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#181D27]"></DialogDescription>
                    </div>
                </DialogHeader>
                <div className="absolute -top-10 -left-10 z-40 hidden md:block">
                    <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30" />
                </div>
                <div className="mx-auto flex w-auto flex-col gap-[18px] md:w-[95%]">
                    <div className="flex flex-col gap-[10px]">
                        <h3 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651]">
                            Secure code
                        </h3>
                        <InputOTP
                            maxLength={6}
                            value={token}
                            onChange={handleTokenChange}
                        >
                            <InputOTPGroup className="!z-9999 gap-[10px]">
                                <InputOTPSlot
                                    index={0}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                                <InputOTPSlot
                                    index={1}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                                <InputOTPSlot
                                    index={2}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                                <InputOTPSlot
                                    index={3}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                                <InputOTPSlot
                                    index={4}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                                <InputOTPSlot
                                    index={5}
                                    className="!z-9999 h-[50px] w-[50px] rounded-[10px] md:h-[64px] md:w-[64px]"
                                />
                            </InputOTPGroup>
                        </InputOTP>
                    </div>
                    <DialogFooter className="flex !flex-col !justify-start gap-[16px]">
                        <Button
                            type="button"
                            variant={"primary"}
                            className="w-full !bg-[#EAAA08] !cursor-pointer !text-white"
                            disabled={token.length < 6}
                            onClick={() => handleClick(token)}
                        >
                            Continue
                        </Button>
                    </DialogFooter>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default ResetPasswordModal;
