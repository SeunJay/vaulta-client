"use client";
import React from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import CheckMarkIcon from "../svg_components/CheckMarkIcon";
import useResetPasswordFormController from "./useResetPasswordFormController";
import { Spinner } from "../ui/Spinner";

const ResetPasswordForm = () => {
    const { isLoading, resetPasswordValues, passwordValidator } =
        useResetPasswordFormController();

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
        <form className="w-full" onSubmit={resetPasswordValues.handleSubmit}>
            <div className="flex w-full flex-col gap-[20px]">
                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Password
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="password"
                            value={resetPasswordValues.values.password}
                            onChange={resetPasswordValues.handleChange}
                            error={
                                resetPasswordValues?.errors?.password?.length
                                    ? resetPasswordValues?.errors?.password
                                          ?.length > 0
                                    : false
                            }
                            hint={resetPasswordValues?.errors?.password}
                            placeholder="Enter your name"
                            type="password"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Confirm password
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="confirmPassword"
                            value={resetPasswordValues.values.confirmPassword}
                            onChange={resetPasswordValues.handleChange}
                            error={
                                resetPasswordValues?.errors?.confirmPassword
                                    ?.length
                                    ? resetPasswordValues?.errors
                                          ?.confirmPassword?.length > 0
                                    : false
                            }
                            hint={resetPasswordValues?.errors?.confirmPassword}
                            placeholder="Enter your password"
                            type="password"
                        />
                    </div>
                </div>

                <div className="mt-5 flex w-full flex-col gap-[12px]">
                    {passwordRequirements.map(({ label, isValid }, index) => (
                        <div key={index} className="flex items-center gap-2">
                            <CheckMarkIcon
                                fillColor={isValid ? "#079455" : "#D5D7DA"}
                            />
                            <p className="text-[14px] text-[#535862]">
                                {label}
                            </p>
                        </div>
                    ))}
                </div>

                <Button
                    className="mt-2.5 !h-[40px] w-full cursor-pointer bg-[#EAAA08] text-white"
                    type="submit"
                    variant={"primary"}
                    disabled={
                        !resetPasswordValues.dirty ||
                        isLoading ||
                        Object.values(resetPasswordValues.errors).length > 0
                    }
                >
                    {isLoading ? <Spinner /> : "Reset Password"}
                </Button>
            </div>
        </form>
    );
};

export default ResetPasswordForm;
