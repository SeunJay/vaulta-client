import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Switch } from "@/components/ui/switch";
import { useInitiate2FAMutation } from "@/apiSlices/settings/settingsAPISlice";
import { APIStatus } from "@/types";
import { toast } from "react-toastify";
import { useAppDispatch } from "@/redux/hook";
import { updateQRCode } from "@/redux/settings/settingsSlice";
import { Spinner } from "@/components/ui/spinner";

interface Props {
    updateActiveStep: (step: string) => void;
    handleModalVisibility: (status: boolean) => void;
}

const InitializeSetup = ({
    updateActiveStep,
    handleModalVisibility,
}: Props) => {
    const [isChecked, setIsChecked] = useState(false);
    const dispatch = useAppDispatch();

    const handleChange = (checked: boolean) => {
        setIsChecked(checked);
    };

    const [initiate2FA, { isLoading }] = useInitiate2FAMutation();

    const handleNextPage = async () => {
        try {
            const response = await initiate2FA(null).unwrap();
            if (response.status === APIStatus.Success) {
                dispatch(updateQRCode(response.data.qr_code));
                updateActiveStep("qr-code");
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };

    return (
        <div className="flex w-full flex-col gap-[20px]">
            <div className="flex items-center gap-[10px] text-[#414651] dark:text-white">
                <Switch
                    className="cursor-pointer data-[state=checked]:bg-[#EAAA08]"
                    checked={isChecked}
                    onCheckedChange={handleChange}
                />
                <p className="m-0 text-[14px] font-medium">
                    Enable 2FA using an authenticator app
                </p>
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
                    disabled={!isChecked}
                    onClick={handleNextPage}
                >
                    {isLoading ? <Spinner /> : "Next"}
                </Button>
            </div>
        </div>
    );
};

export default InitializeSetup;
