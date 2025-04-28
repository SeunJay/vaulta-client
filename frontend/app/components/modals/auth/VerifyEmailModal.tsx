import React, { useEffect, useState } from "react";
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
import { FormikProps } from "formik";
import { useResendConfirmationEmailMutation } from "@/apiSlices/auth/authAPISlice";
import { toast } from "react-toastify";
import { APIStatus } from "@/types";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "../confirmation/ConfirmationModal";

interface IVerifyEmailFormik {
    token: string;
}

export interface IVerifyEmailProps {
    header?: string;
    email: string;
    isOpen: boolean;
    loading: boolean;
    isSuccessful: boolean;
    verifyEmailFormik: FormikProps<IVerifyEmailFormik>;
    onSubmit: React.FormEventHandler<HTMLFormElement> | undefined;
    handleModalVisibility: (status: boolean) => void;
    handleSuccessUpdate: (status: boolean) => void;
}

const VerifyEmailModal = ({
    header,
    email,
    isOpen,
    loading,
    isSuccessful,
    verifyEmailFormik,
    onSubmit,
    handleModalVisibility,
    handleSuccessUpdate,
}: IVerifyEmailProps) => {
    const [confirmModal, setConfirmModal] = useState(false);
    const [resendInTimer, setResendInTimer] = useState(60);
    const [resendIn, setResendIn] = useState(true);

    const [resendConfirmationEmail] = useResendConfirmationEmailMutation();

    const handleResendConfirmationEmail = async () => {
        try {
            const response = await resendConfirmationEmail({ email }).unwrap();
            if (response.status === APIStatus.Success) {
                setResendInTimer(60);
                toast.success("Confirmation mail resent successfully", {
                    position: "top-right",
                });
            }
        } catch (error: any) {
            toast.error(error.response.data.error);
        }
    };

    useEffect(() => {
        // timer for resending password
        let interval: NodeJS.Timeout;
        if (isOpen) {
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
        }
        return () => {
            clearInterval(interval);
        };
    }, [resendIn, resendInTimer, isOpen]);

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    useEffect(() => {
        if (isSuccessful) {
            setConfirmModal(true);
            verifyEmailFormik.resetForm();
            handleModalVisibility(false);
        }

        return () => {
            handleSuccessUpdate && handleSuccessUpdate(false);
            verifyEmailFormik.resetForm();
        };
    }, [isSuccessful]);

    // const renderConfirmModal = () => {
    //     const modal = (
    //         <ConfirmationModal
    //             isOpen={confirmModal}
    //             title={`Email Verification`}
    //             description={`Email verified successfully`}
    //             iconBgColor="#DCFAE6"
    //             Icon={SuccessIcon}
    //             handleModalVisibility={handleConfirmModalVisibility}
    //         />
    //     );

    //     return modal;
    // };
    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            {/* {renderConfirmModal()} */}
            <DialogContent className="max-w-[488px] overflow-hidden px-2 pt-5 pb-[40px] md:p-6 md:pb-[40px]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                        <KeyIcon />
                    </div>
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27]">
                            Verify your Email
                        </DialogTitle>
                        <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#181D27]">
                            We have sent an OTP to {email}
                        </DialogDescription>
                    </div>
                </DialogHeader>
                <div className="absolute -top-10 -left-10 z-40 hidden md:block">
                    <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30" />
                </div>
                <form
                    onSubmit={onSubmit}
                    className="mx-auto flex w-auto flex-col gap-[18px] md:w-[95%]"
                >
                    <div className="flex flex-col gap-[10px]">
                        <h3 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651]">
                            Secure code
                        </h3>
                        <InputOTP
                            maxLength={6}
                            value={verifyEmailFormik.values.token}
                            onChange={value =>
                                verifyEmailFormik.setFieldValue("token", value)
                            }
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
                            type="submit"
                            className="w-full !bg-[#EAAA08]"
                            disabled={
                                !verifyEmailFormik.dirty ||
                                loading ||
                                Object.values(verifyEmailFormik.errors).length >
                                    0
                            }
                        >
                            {loading ? "loading..." : "Verify"}
                        </Button>

                        <p className="m-0 mx-auto text-[14px] text-[#535862]">
                            Didn’t receive code?{" "}
                            <span
                                className="cursor-pointer text-[#A15C07]"
                                onClick={() => handleResendConfirmationEmail()}
                            >
                                {resendInTimer > 0
                                    ? `Resend in ${resendInTimer}s`
                                    : "Resend code"}
                            </span>
                        </p>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default VerifyEmailModal;
