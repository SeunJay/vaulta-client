"use client";
import React from "react";
import useLoginFormController from "./useLoginFormController";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import Link from "next/link";
import { Spinner } from "../ui/Spinner";

const LoginForm = () => {
    const { isLoading, loginValues } = useLoginFormController();

    return (
        <form className="w-full" onSubmit={loginValues.handleSubmit}>
            <div className="flex w-full flex-col gap-[20px]">
                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Email
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="email"
                            value={loginValues.values.email}
                            onChange={loginValues.handleChange}
                            error={
                                loginValues?.errors?.email?.length
                                    ? loginValues?.errors?.email?.length > 0
                                    : false
                            }
                            hint={
                                loginValues?.submitCount > 0
                                    ? loginValues?.errors?.email
                                    : ""
                            }
                            placeholder="Enter your email"
                            type="text"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 lg:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Password
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="password"
                            value={loginValues.values.password}
                            onChange={loginValues.handleChange}
                            error={
                                loginValues?.errors?.password?.length
                                    ? loginValues?.errors?.password?.length > 0
                                    : false
                            }
                            hint={
                                loginValues?.submitCount > 0
                                    ? loginValues?.errors?.password
                                    : ""
                            }
                            placeholder="Enter your password"
                            type="password"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />

                        <div className="flex items-center">
                            <Link
                                href={"/forgot-password"}
                                className="ml-auto text-[14px] text-[#A15C07]"
                            >
                                Forgot password
                            </Link>
                        </div>
                    </div>
                </div>

                <Button
                    className="mt-1.5 !h-[40px] w-full cursor-pointer bg-[#EAAA08] text-white"
                    type="submit"
                    variant={"primary"}
                    disabled={
                        !loginValues.dirty ||
                        isLoading ||
                        Object.values(loginValues.errors).length > 0
                    }
                >
                    {isLoading ? <Spinner /> : "Login"}
                </Button>
            </div>
        </form>
    );
};

export default LoginForm;
