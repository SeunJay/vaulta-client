"use client";
import React from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import useForgotPasswordController from "./useForgotPasswordController";
import Link from "next/link";
import ArrowLeftIcon from "../svg_components/ArrowLeftIcon";
import KeyIcon from "../svg_components/KeyIcon";
import { Spinner } from "../ui/Spinner";

const ForgotPasswordForm = () => {
    const { isLoading, forgotPasswordValues } = useForgotPasswordController();
    return (
        <form
            onSubmit={forgotPasswordValues.handleSubmit}
            className="flex h-auto w-full flex-col gap-[32px] rounded-[16px] border border-none px-[25px] py-[32px] shadow-none md:w-[554px] md:border md:px-[40px] md:shadow-[0px_1px_3px_0px_rgba(10,13,18,0.10),0px_1px_2px_-1px_rgba(10,13,18,0.10)]"
        >
            <div className="flex flex-col items-center gap-[24px]">
                <span className="flex h-[56px] w-[56px] items-center justify-center rounded-[12px] border border-[#D5D7DA]">
                    <KeyIcon />
                </span>

                <div className="flex w-full flex-col items-center gap-[12px]">
                    <h2 className="m-0 text-[18px] leading-[20px] font-semibold text-[#181D27] md:text-[20px] lg:leading-[30px] dark:text-white">
                        Forgot password?
                    </h2>
                    <p className="m-0 text-center text-[14px] leading-[20px] text-[#535862] md:text-[16px] lg:leading-[24px] dark:text-[#8b8f96]">
                        No worries, we’ll send you reset instructions.
                    </p>
                </div>
            </div>

            <div className="flex flex-col gap-[24px]">
                <div className="flex flex-col gap-[7px]">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Email
                        </Label>

                        <Input
                            name="email"
                            value={forgotPasswordValues.values.email}
                            onChange={forgotPasswordValues.handleChange}
                            error={
                                forgotPasswordValues?.errors?.email?.length
                                    ? forgotPasswordValues?.errors?.email
                                          ?.length > 0
                                    : false
                            }
                            hint={forgotPasswordValues?.errors?.email}
                            placeholder="Enter your email"
                            type="type"
                        />
                    </div>
                    <p className="mt-3 text-[13px] leading-[20px] text-[#535862] md:text-[14px] dark:text-[#8b8f96]">
                        An OTP will be sent here for confirmation
                    </p>
                </div>

                <Button
                    className="mt-1.5 !h-[40px] w-full cursor-pointer bg-[#EAAA08] text-white"
                    type="submit"
                    variant={"primary"}
                    disabled={
                        !forgotPasswordValues.dirty ||
                        isLoading ||
                        Object.values(forgotPasswordValues.errors).length > 0
                    }
                >
                    {isLoading ? <Spinner /> : "Submit"}
                </Button>
            </div>

            <Link
                href={"/login"}
                className="mx-auto flex gap-1 text-[14px] text-[#535862] dark:text-[#8b8f96]"
            >
                <ArrowLeftIcon />
                Back to log in
            </Link>
        </form>
    );
};

export default ForgotPasswordForm;
