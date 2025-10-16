import React, { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import {
    InputOTP,
    InputOTPGroup,
    InputOTPSlot,
} from "@/components/ui/input-otp";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import {
    get2FAQRCode,
    updateRecoveryCodes,
} from "@/redux/settings/settingsSlice";
import { toast } from "react-toastify";
import { useComplete2FAMutation } from "@/apiSlices/settings/settingsAPISlice";
import { APIStatus } from "@/types";
import { Spinner } from "@/components/ui/spinner";

interface Props {
    updateActiveStep: (step: string) => void;
}

const ScanQRCode = ({ updateActiveStep }: Props) => {
    const qrCode = useAppSelector(get2FAQRCode);
    const [token, setToken] = useState("");

    const dispatch = useAppDispatch();

    const updateToken = (token: string) => setToken(token);
    const [complete2FA, { isLoading }] = useComplete2FAMutation();

    const complete2FASetup = async () => {
        try {
            const response = await complete2FA({
                code: token,
            }).unwrap();

            if (response.status === APIStatus.Success) {
                dispatch(updateRecoveryCodes(response.data.recovery_codes));
                updateActiveStep("two-fa-codes");
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };
    return (
        <div className="flex w-full flex-col gap-[20px]">
            <section className="mt-1 flex w-full flex-col items-center justify-center gap-[24px]">
                <div className="flex flex-col">
                    <Image
                        src={`data:image/png;base64,${qrCode}`}
                        alt="qr code"
                        width={200}
                        height={200}
                        className="h-[200px] w-[200px]"
                    />

                    <h2 className="m-0 text-center text-[14px] font-medium text-[#131316] dark:text-white">
                        Scan the QR code
                    </h2>

                    <p className="m-0 text-center text-[14px] text-[#535862] dark:text-white">
                        Unable to scan?
                        <span
                            className="ml-1 cursor-pointer font-medium text-[#A15C07]"
                            onClick={() =>
                                updateActiveStep("alternate-qr-code")
                            }
                        >
                            Click here
                        </span>
                    </p>
                </div>

                <div className="flex w-full flex-col items-center gap-[6px]">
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
                                className="!z-9999 h-[40px] w-[40px] rounded-[10px] outline-0 md:h-[40px] md:w-[40px]"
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
                    onClick={() => updateActiveStep("initialize")}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={token.length < 6}
                    onClick={complete2FASetup}
                >
                    {isLoading ? <Spinner /> : "Next"}
                </Button>
            </div>
        </div>
    );
};

export default ScanQRCode;
