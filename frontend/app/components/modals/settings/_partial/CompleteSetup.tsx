import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";

interface Props {
    updateActiveStep: (step: string) => void;
    handleModalVisibility: (status: boolean) => void;
}

const CompleteSetup = ({ updateActiveStep, handleModalVisibility }: Props) => {
    const [code, setCode] = useState("");

    const handleCodeChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setCode(e.target.value);
    };

    return (
        <div className="flex w-full flex-col gap-[20px]">
            <div className="flex flex-col gap-[6px]">
                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                    Confirm you saved your codes by entering one
                </Label>

                <Input
                    name="code"
                    value={code}
                    onChange={handleCodeChange}
                    placeholder="Enter code"
                    type="password"
                />
            </div>
            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => updateActiveStep("two-fa-codes")}
                >
                    Cancel
                </Button>
                <Button
                    type="submit"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={code.length < 1}
                    onClick={() => {
                        handleModalVisibility(false);
                        updateActiveStep("initialize");
                    }}
                >
                    Finish
                </Button>
            </div>
        </div>
    );
};

export default CompleteSetup;
