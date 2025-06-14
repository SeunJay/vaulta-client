import React, { useEffect, useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import InitializeSetup from "./_partial/InitializeSetup";
import ScanQRCode from "./_partial/ScanQRCode";
import TwoFACodes from "./_partial/TwoFACodes";
import CompleteSetup from "./_partial/CompleteSetup";
import AlternativeScanQRCode from "./_partial/AlternativeScanQRCode";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    callbackOnSuccess?: () => void;
}

const TwoFAModal = ({
    isOpen,
    handleModalVisibility,
    callbackOnSuccess,
}: Props) => {
    const [activeStep, setActiveStep] = useState("initialize");

    const updateActiveStep = (step: string) => {
        setActiveStep(step);
    };

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="max-w-[480px] overflow-hidden px-2 pt-5 pb-[40px] md:p-6 md:pb-[30px]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                            Setup 2FA
                        </DialogTitle>
                        <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#181D27] dark:text-white">
                            Add an extra layer of protection to your account
                        </DialogDescription>
                    </div>
                </DialogHeader>

                {activeStep === "initialize" && (
                    <InitializeSetup
                        updateActiveStep={updateActiveStep}
                        handleModalVisibility={handleModalVisibility}
                    />
                )}
                {activeStep === "qr-code" && (
                    <ScanQRCode
                        updateActiveStep={updateActiveStep}
                    />
                )}
                {activeStep === "alternate-qr-code" && (
                    <AlternativeScanQRCode
                        updateActiveStep={updateActiveStep}
                    />
                )}
                {activeStep === "two-fa-codes" && (
                    <TwoFACodes updateActiveStep={updateActiveStep} />
                )}
                {activeStep === "complete-setup" && (
                    <CompleteSetup
                        updateActiveStep={updateActiveStep}
                        handleModalVisibility={handleModalVisibility}
                        callbackOnSuccess={callbackOnSuccess}
                    />
                )}
            </DialogContent>
        </Dialog>
    );
};

export default TwoFAModal;
