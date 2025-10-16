import React, { useState } from "react";

import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import Label from "@/components/form/Label";
import { Button } from "@/components/ui/button";
import { useReset2FAMutation } from "@/apiSlices/settings/settingsAPISlice";
import { toast } from "react-toastify";
import { APIStatus } from "@/types";
import { Textarea } from "@/components/ui/textarea";
import { Spinner } from "@/components/ui/spinner";

export interface Props {
    isOpen: boolean;
    token: string;
    handleModalVisibility: (status: boolean) => void;
    callbackOnSuccess?: () => void;
}

const ResetTwoModal = ({
    isOpen,
    token,
    handleModalVisibility,
    callbackOnSuccess,
}: Props) => {
    const [code, setCode] = useState("");

    const [reset2FA, { isLoading }] = useReset2FAMutation();

    const handleCodeChange = (e: React.ChangeEvent<HTMLTextAreaElement>) => {
        setCode(e.target.value);
    };

    const handleReset2FA = async (e: React.FormEvent<HTMLFormElement>) => {
        e.preventDefault();

        const codes = code.split(" ");

        try {
            const response = await reset2FA({
                recovery_codes: codes,
                token,
            }).unwrap();
            if (response.status === APIStatus.Success) {
                handleModalVisibility(false);
                callbackOnSuccess && callbackOnSuccess();
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };

    if (!isOpen) return;

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="max-w-[480px] overflow-hidden px-2 pt-5 pb-[40px] md:p-6 md:pb-[30px]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                            Reset 2FA
                        </DialogTitle>
                        <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#181D27] dark:text-white">
                            Add an extra layer of protection to your account
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <form
                    className="flex w-full flex-col gap-[20px]"
                    onSubmit={e => handleReset2FA(e)}
                >
                    <div className="flex flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Enter all your recovery codes
                        </Label>

                        <Textarea
                            name="code"
                            placeholder="Enter codes"
                            value={code}
                            onChange={handleCodeChange}
                        />
                    </div>
                    <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                        <Button
                            variant="ghost"
                            className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                            type="button"
                            onClick={() => handleModalVisibility(false)}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={"primary"}
                            className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                            disabled={code.length < 1}
                        >
                            {isLoading ? <Spinner /> : "Submit"}
                        </Button>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ResetTwoModal;
