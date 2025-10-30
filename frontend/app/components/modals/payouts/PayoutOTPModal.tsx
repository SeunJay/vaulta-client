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
import { Spinner } from "@/components/ui/Spinner";

interface BaseFormikValues {
    two_fa_code: string;
}

export interface IOTPModalProps<T extends BaseFormikValues> {
    header?: string;
    isOpen: boolean;
    loading: boolean;
    isSuccessful: boolean;
    formik: FormikProps<T>;
    onSubmit: React.FormEventHandler<HTMLFormElement> | undefined;
    handleModalVisibility: (status: boolean) => void;
    handleSuccessUpdate: (status: boolean) => void;
    onSuccessCallback: () => void;
}

const PayoutOTPModal = <T extends BaseFormikValues>({
    header,
    isOpen,
    loading,
    isSuccessful,
    formik,
    onSubmit,
    handleModalVisibility,
    handleSuccessUpdate,
    onSuccessCallback,
}: IOTPModalProps<T>) => {
    useEffect(() => {
        if (isSuccessful) {
            formik.resetForm();
            onSuccessCallback();
            handleModalVisibility(false);
        }

        return () => {
            handleSuccessUpdate && handleSuccessUpdate(false);
            formik.resetForm();
        };
    }, [isSuccessful]);

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-full overflow-hidden px-2 pt-5 pb-[40px] md:p-6 md:pb-[40px] dark:bg-[#13161B]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                        <KeyIcon />
                    </div>
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                            Enter OTP
                        </DialogTitle>
                        <DialogDescription className="m-0 text-center text-[12px] leading-[24px] font-normal text-[#181D27] dark:text-[#a7a1a1]">
                            Enter code shown on your third-party authentication
                            app
                        </DialogDescription>
                    </div>
                </DialogHeader>
                <div className="absolute -top-10 -left-10 z-40 hidden md:block">
                    <div className="absolute top-[-35] left-[-35] z-40 h-[250px] w-[250px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden dark:border-[#919294]" />
                    <div className="absolute top-[-8] left-[-5] h-[190px] w-[190px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                    <div className="absolute top-[20px] left-[20px] h-[140px] w-[140px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                    <div className="absolute top-[43px] left-[45px] h-[90px] w-[90px] rounded-full border border-[#D5D7DA] opacity-30 dark:hidden" />
                </div>
                <form
                    onSubmit={onSubmit}
                    className="mx-auto flex w-auto flex-col gap-[18px] md:w-[95%]"
                >
                    <div className="flex flex-col gap-[10px]">
                        <h3 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-white">
                            Secure code
                        </h3>
                        <InputOTP
                            maxLength={6}
                            value={formik.values.two_fa_code}
                            onChange={value =>
                                formik.setFieldValue("two_fa_code", value)
                            }
                        >
                            <InputOTPGroup className="!z-9999 gap-[10px]">
                                <InputOTPSlot
                                    index={0}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                                <InputOTPSlot
                                    index={1}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                                <InputOTPSlot
                                    index={2}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                                <InputOTPSlot
                                    index={3}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                                <InputOTPSlot
                                    index={4}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                                <InputOTPSlot
                                    index={5}
                                    className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[64px] md:w-[64px] dark:bg-[#0C0E12]"
                                />
                            </InputOTPGroup>
                        </InputOTP>
                    </div>
                    <DialogFooter className="flex !flex-col !justify-start gap-[16px]">
                        <Button
                            type="submit"
                            variant={"primary"}
                            className="!h-[40px] w-full !bg-[#EAAA08] !text-white"
                            disabled={
                                !formik.dirty ||
                                loading ||
                                Object.values(formik.errors).length > 0
                            }
                        >
                            {loading ? <Spinner /> : "Submit"}
                        </Button>
                    </DialogFooter>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default PayoutOTPModal;
