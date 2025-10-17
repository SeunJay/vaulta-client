import React from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hook";
import { updateDirectorsInfoKybEditMode } from "@/redux/kyb/kybSlice";
import useBioVerificationController from "./useBioVerificationController";
import { Spinner } from "@/components/ui/Spinner";

const BioVerificationForm = () => {
    const dispatch = useAppDispatch();

    const {
        biometricsFormValues,
        isLoading,
        resendBioTokenLoading,
        biometricsInfo,
    } = useBioVerificationController();

    return (
        <div className="mt-[-25px] w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
            <form
                className="mt-4 h-auto w-full p-4"
                onSubmit={biometricsFormValues.handleSubmit}
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                First Name
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="first_name"
                                value={biometricsFormValues.values.first_name}
                                onChange={biometricsFormValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    biometricsFormValues?.errors?.first_name
                                        ?.length
                                        ? biometricsFormValues?.errors
                                              ?.first_name?.length > 0
                                        : false
                                }
                                hint={biometricsFormValues?.errors?.first_name}
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Last Name
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="last_name"
                                value={biometricsFormValues.values.last_name}
                                onChange={biometricsFormValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    biometricsFormValues?.errors?.last_name
                                        ?.length
                                        ? biometricsFormValues?.errors
                                              ?.last_name?.length > 0
                                        : false
                                }
                                hint={biometricsFormValues?.errors?.last_name}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Email
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="email"
                                value={biometricsFormValues.values.email}
                                onChange={biometricsFormValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    biometricsFormValues?.errors?.email?.length
                                        ? biometricsFormValues?.errors?.email
                                              ?.length > 0
                                        : false
                                }
                                hint={biometricsFormValues?.errors?.email}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                City
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="city"
                                value={biometricsFormValues.values.city}
                                onChange={biometricsFormValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    biometricsFormValues?.errors?.city?.length
                                        ? biometricsFormValues?.errors?.city
                                              ?.length > 0
                                        : false
                                }
                                hint={biometricsFormValues?.errors?.city}
                            />
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-[32px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
                    <Button
                        variant="ghost"
                        className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        type="button"
                        onClick={() =>
                            dispatch(updateDirectorsInfoKybEditMode(false))
                        }
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant={"primary"}
                        className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                        disabled={
                            Object.values(biometricsFormValues.errors).length >
                                0 ||
                            isLoading ||
                            resendBioTokenLoading ||
                            biometricsInfo?.data.status === "link-sent"
                        }
                    >
                        {isLoading ? (
                            <Spinner />
                        ) : resendBioTokenLoading ? (
                            <Spinner />
                        ) : (
                            "Send verification Link"
                        )}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default BioVerificationForm;
