import React from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import useGenerateClientSecretController from "./useGenerateClientSecretController";
import RefreshIcon from "@/components/svg_components/RefreshIcon";

const APISettingsForm = () => {
    const { generateClientSecretValues } = useGenerateClientSecretController();
    return (
        <form
            onSubmit={generateClientSecretValues.handleSubmit}
            className="mx-auto flex w-full flex-col gap-[24px] md:max-w-[640px]"
        >
            <div className="flex w-full flex-col gap-[6px]">
                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                    Client ID
                </Label>

                <Input
                    name="client_id"
                    value={generateClientSecretValues.values.client_id}
                    onChange={generateClientSecretValues.handleChange}
                    placeholder=""
                    type="text"
                    isCopyable
                />
            </div>

            <div className="flex w-full flex-col gap-[6px]">
                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                    Client Secret
                </Label>

                <Input
                    name="client_secret"
                    value={generateClientSecretValues.values.client_secret}
                    onChange={generateClientSecretValues.handleChange}
                    placeholder=""
                    type="password"
                    isCopyable
                    iconDirection="left"
                />
            </div>

            <div className="mx-auto mt-[40px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-3 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                >
                    <RefreshIcon />
                    Get new API Secret
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    className="flex h-[55px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                >
                    Save Changes
                </Button>
            </div>
        </form>
    );
};

export default APISettingsForm;
