import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import CopyIcon from "@/components/svg_components/CopyIcon";
import { Check } from "lucide-react";

interface Props {
    updateActiveStep: (step: string) => void;
}

const AlternativeScanQRCode = ({ updateActiveStep }: Props) => {
    const [token, setToken] = useState("");
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);

            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };

    const updateToken = (token: string) => setToken(token);

    return (
        <div className="flex w-full flex-col gap-[20px]">
            <section className="mt-1 flex w-full flex-col gap-[24px]">
                <div className="flex w-full flex-col gap-[8px]">
                    <h2 className="m-0 text-[14px] font-medium text-[#535862] dark:text-white">
                        Enter this secret key into your authenticator app
                    </h2>

                    <div className="flex gap-[10px] text-[#181D27] dark:text-white">
                        <h2 className="m-0 text-[14px] font-medium">
                            JBSWY3DPEHPK3PXP
                        </h2>

                        <button
                            className="flex cursor-pointer gap-1.5 text-[14px] text-[#535862] dark:text-white"
                            onClick={() => handleCopy("JBSWY3DPEHPK3PXP")}
                        >
                            {isCopied ? (
                                <Check color="#067647" size={20} />
                            ) : (
                                <CopyIcon />
                            )}
                        </button>
                    </div>
                </div>
                <div className="flex w-full flex-col gap-[6px]">
                    <p className="text-[12px] text-[#181D27] dark:text-white">
                        Enter code shown on your third-party authentication app
                    </p>

                    <InputOTP
                        maxLength={6}
                        value={token}
                        onChange={value => updateToken(value)}
                    >
                        <InputOTPGroup className="!z-9999 gap-[8px]">
                            <InputOTPSlot
                                index={0}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                            <InputOTPSlot
                                index={1}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                            <InputOTPSlot
                                index={2}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                            <InputOTPSlot
                                index={3}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                            <InputOTPSlot
                                index={4}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                            <InputOTPSlot
                                index={5}
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] md:h-[40px] md:w-[40px]"
                            />
                        </InputOTPGroup>
                    </InputOTP>
                </div>
            </section>
            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => updateActiveStep("qr-code")}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={token.length < 6}
                    onClick={() => updateActiveStep("two-fa-codes")}
                >
                    Next
                </Button>
            </div>
        </div>
    );
};

export default AlternativeScanQRCode;
