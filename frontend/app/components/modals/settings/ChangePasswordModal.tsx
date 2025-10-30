import React, { useEffect } from "react";
import { Button } from "@/components/ui/button";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import useChangePasswordController from "./useChangePasswordController";
import CheckMarkIcon from "@/components/svg_components/CheckMarkIcon";
import { Spinner } from "@/components/ui/Spinner";

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    callbackOnSuccess: () => void;
}

const ChangePasswordModal = ({
    isOpen,
    handleModalVisibility,
    callbackOnSuccess,
}: Props) => {
    const { isLoading, changePasswordForm, isSuccess, passwordValidator } =
        useChangePasswordController();

    useEffect(() => {
        if (isSuccess) {
            handleModalVisibility(false);
            callbackOnSuccess();
        }
    }, [isSuccess]);

    const passwordRequirements = [
        {
            label: "Must be at least 8 characters",
            isValid: passwordValidator.hasMinLength,
        },
        {
            label: "Must contain one special character",
            isValid: passwordValidator.hasSpecialCharacter,
        },
        {
            label: "Must contain one uppercase",
            isValid: passwordValidator.hasUpperCase,
        },
        {
            label: "Must contain one number",
            isValid: passwordValidator.hasOneNumber,
        },
    ];

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-full overflow-hidden px-3 pt-5 pb-[40px] md:max-w-[480px] md:p-6 md:pb-[30px] dark:bg-[#13161B]">
                <DialogHeader className="flex flex-col items-center gap-[16px] md:items-start">
                    <div className="">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                            Change Password
                        </DialogTitle>
                        <DialogDescription className="m-0 text-[12px] leading-[24px] font-normal text-[#181D27] dark:text-white">
                            Update your password to strengthen your account
                            security
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <form
                    className="w-full"
                    onSubmit={changePasswordForm.handleSubmit}
                >
                    <div className="flex w-full flex-col gap-[20px]">
                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[6px]">
                                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                                    Current Password
                                    <span className="ml-1 text-[#CA8504]">
                                        *
                                    </span>
                                </Label>

                                <Input
                                    name="old_password"
                                    value={
                                        changePasswordForm.values.old_password
                                    }
                                    onChange={changePasswordForm.handleChange}
                                    error={
                                        changePasswordForm?.errors?.old_password
                                            ?.length
                                            ? changePasswordForm?.errors
                                                  ?.old_password?.length > 0
                                            : false
                                    }
                                    hint={
                                        changePasswordForm?.submitCount > 0
                                            ? changePasswordForm?.errors
                                                  ?.old_password
                                            : ""
                                    }
                                    placeholder="Enter your password"
                                    type="password"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[6px]">
                                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                                    New Password
                                    <span className="ml-1 text-[#CA8504]">
                                        *
                                    </span>
                                </Label>

                                <Input
                                    name="new_password"
                                    value={
                                        changePasswordForm.values.new_password
                                    }
                                    onChange={changePasswordForm.handleChange}
                                    error={
                                        changePasswordForm?.errors?.new_password
                                            ?.length
                                            ? changePasswordForm?.errors
                                                  ?.new_password?.length > 0
                                            : false
                                    }
                                    hint={
                                        changePasswordForm?.submitCount > 0
                                            ? changePasswordForm?.errors
                                                  ?.new_password
                                            : ""
                                    }
                                    placeholder="Enter your password"
                                    type="password"
                                />
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[6px]">
                                <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                                    Confirm password
                                    <span className="ml-1 text-[#CA8504]">
                                        *
                                    </span>
                                </Label>

                                <Input
                                    name="confirmPassword"
                                    value={
                                        changePasswordForm.values
                                            .confirmPassword
                                    }
                                    onChange={changePasswordForm.handleChange}
                                    error={
                                        changePasswordForm?.errors
                                            ?.confirmPassword?.length
                                            ? changePasswordForm?.errors
                                                  ?.confirmPassword?.length > 0
                                            : false
                                    }
                                    hint={
                                        changePasswordForm?.submitCount > 0
                                            ? changePasswordForm?.errors
                                                  ?.confirmPassword
                                            : ""
                                    }
                                    placeholder="Enter your password"
                                    type="password"
                                />
                            </div>
                        </div>
                        <div className="mt-5 flex w-full flex-col gap-[12px]">
                            {passwordRequirements.map(
                                ({ label, isValid }, index) => (
                                    <div
                                        key={index}
                                        className="flex items-center gap-2"
                                    >
                                        <CheckMarkIcon
                                            fillColor={
                                                isValid ? "#079455" : "#D5D7DA"
                                            }
                                        />
                                        <p className="text-[14px] text-[#535862]">
                                            {label}
                                        </p>
                                    </div>
                                ),
                            )}
                        </div>
                        <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                            <Button
                                variant="ghost"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
                                type="button"
                                onClick={() => handleModalVisibility(false)}
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant={"primary"}
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                disabled={
                                    !changePasswordForm.dirty ||
                                    isLoading ||
                                    Object.values(changePasswordForm.errors)
                                        .length > 0
                                }
                            >
                                {isLoading ? <Spinner /> : "Save"}
                            </Button>
                        </div>
                    </div>
                </form>
            </DialogContent>
        </Dialog>
    );
};

export default ChangePasswordModal;
