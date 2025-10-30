import React, { useEffect, useState } from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import useGenerateClientSecretController from "./useGenerateClientSecretController";
import RefreshIcon from "@/components/svg_components/RefreshIcon";
import useApproveGenerateAPIKeys from "./useApproveGenerateAPIKeys";
import OTPModal from "@/components/modals/auth/OTPModal";
import APISecretModal from "@/components/modals/settings/APISecretModal";

const APISettingsForm = () => {
    const [otpModalOpen, setOtpModal] = useState(false);
    const [apiKeyModalOpen, setApiKeyModal] = useState(false);

    const handleOtpModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    const handleApiKeyModalVisibility = (status: boolean) => {
        setApiKeyModal(status);
    };

    const { generateClientSecretValues } = useGenerateClientSecretController();

    const {
        generateAPIKeysForm,
        approvalLoading,
        handleSuccessUpdate,
        isApprovalSuccessful,
        apiKey,
    } = useApproveGenerateAPIKeys();

    useEffect(() => {
        if (apiKey !== "") {
            setApiKeyModal(true);
        } else {
            setApiKeyModal(false);
        }
    }, [apiKey]);

    return (
        <form
            onSubmit={generateClientSecretValues.handleSubmit}
            className="mx-auto flex w-full flex-col gap-[24px] md:max-w-[640px]"
        >
            <APISecretModal
                apiKey={apiKey}
                isOpen={apiKeyModalOpen}
                handleModalVisibility={handleApiKeyModalVisibility}
            />
            <OTPModal
                isOpen={otpModalOpen}
                loading={approvalLoading}
                isSuccessful={isApprovalSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={generateAPIKeysForm}
                onSubmit={generateAPIKeysForm.handleSubmit}
                handleModalVisibility={handleOtpModalVisibility}
            />

            <div className="flex w-full flex-col gap-[6px]">
                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                    Client Secret
                </Label>

                <Input
                    name="client_secret"
                    autoComplete="off"
                    value={generateClientSecretValues.values.client_secret}
                    onChange={generateClientSecretValues.handleChange}
                    placeholder=""
                    type="text"
                    isCopyable
                    iconDirection="left"
                />
            </div>

            <div className="mx-auto mt-[40px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="mx-auto flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] md:max-w-[200px] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
                    type="submit"
                    onClick={() => setOtpModal(true)}
                >
                    <RefreshIcon />
                    Get new API Secret
                </Button>
            </div>
        </form>
    );
};

export default APISettingsForm;
