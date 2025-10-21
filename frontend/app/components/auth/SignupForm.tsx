"use client";
import React, { useEffect, useState } from "react";
import Label from "@/components/form/Label";
import Input from "@/components/form/input/InputField";
import { Checkbox } from "@/components/ui/checkbox";
import { Button } from "@/components/ui/button";
import useSignupFormController from "./useSignupFormController";
import CustomPhoneInput from "../form/CustomPhoneInput";
import SearchableSelect from "../form/input/SearchableSelect";
import { businessTypes, countries } from "@/constants";
import useVerifyEmailFormik from "@/hooks/auth/useVerifyEmailFormik";
import VerifyEmailModal from "../modals/auth/VerifyEmailModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import { Textarea } from "../ui/textarea";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { Spinner } from "../ui/Spinner";

const SignupForm = () => {
    const [selectedCountry, setSelectedCountry] = useState("");
    const [isConfirmModalOpen, setIsConfirmModalOpen] = useState(false);

    const router = useRouter();

    const handleConfirmModalVisibility = (status: boolean) => {
        setIsConfirmModalOpen(status);
    };

    const { signUpValues, isLoading, isModalOpen, handleModalVisibility } =
        useSignupFormController();

    const {
        verifyEmailValues,
        verifyLoading,
        verifySuccessful,
        handleSuccessUpdate,
    } = useVerifyEmailFormik({
        email: signUpValues.values.business_email,
    });

    // VerifyEmailModal
    const renderVerifyEmailModal = () => {
        const modal = (
            <VerifyEmailModal
                isOpen={isModalOpen}
                email={signUpValues.values.business_email}
                loading={verifyLoading}
                isSuccessful={verifySuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                verifyEmailFormik={verifyEmailValues}
                onSubmit={verifyEmailValues.handleSubmit}
                handleModalVisibility={handleModalVisibility}
            />
        );

        return modal;
    };

    useEffect(() => {
        if (verifySuccessful) {
            router.push("/email-verified");
        }
    }, [verifySuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={isConfirmModalOpen}
                title={`Email Verification`}
                description={`Email verified successfully`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    return (
        <form className="w-full" onSubmit={signUpValues.handleSubmit}>
            {renderVerifyEmailModal()}
            {renderConfirmModal()}
            <div className="flex w-full flex-col gap-[18px]">
                <div className="flex flex-row items-center gap-5">
                    <div className="flex w-full flex-col gap-[6px] lg:w-[50%]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            First Name
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="first_name"
                            value={signUpValues.values.first_name}
                            onChange={signUpValues.handleChange}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.first_name
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.first_name
                                    : ""
                            }
                            placeholder="Enter your name"
                            type="type"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[6px] lg:w-[50%]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Last Name
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="last_name"
                            value={signUpValues.values.last_name}
                            onChange={signUpValues.handleChange}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.last_name
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.last_name
                                    : ""
                            }
                            placeholder="Enter your name"
                            type="type"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 xl:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Legal Business Name
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="business_name"
                            value={signUpValues.values.business_name}
                            onChange={signUpValues.handleChange}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.business_name
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.business_name
                                    : ""
                            }
                            placeholder="Enter your business name"
                            type="type"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Business Email{" "}
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <Input
                            name="business_email"
                            value={signUpValues.values.business_email}
                            onChange={signUpValues.handleChange}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.business_email
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.business_email
                                    : ""
                            }
                            placeholder="Enter your business email"
                            type="type"
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 xl:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Phone Number
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <CustomPhoneInput
                            name="phone_number"
                            defaultValue={signUpValues.values.phone_number}
                            onChange={value => {}}
                            handleChange={signUpValues.handleChange}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.phone_number
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.phone_number
                                    : ""
                            }
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Country
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <SearchableSelect
                            name="country"
                            options={countries}
                            selected={signUpValues.values.country}
                            handleSelected={value => setSelectedCountry(value)}
                            onChange={signUpValues.handleChange}
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.country
                                    : ""
                            }
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.country
                            }
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 xl:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Business Type
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>

                        <SearchableSelect
                            name="business_type"
                            options={businessTypes}
                            selected={signUpValues.values.business_type}
                            handleSelected={value => setSelectedCountry(value)}
                            onChange={signUpValues.handleChange}
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.business_type
                                    : ""
                            }
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.business_type
                            }
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>

                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Website
                        </Label>

                        <Input
                            name="website"
                            placeholder=""
                            type="type"
                            onChange={signUpValues.handleChange}
                            value={signUpValues.values.website}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.website
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.website
                                    : ""
                            }
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="flex flex-col items-center gap-5 xl:flex-row">
                    {signUpValues.values.business_type === "others" && (
                        <div className="flex w-full flex-col gap-[6px]">
                            <Label className="tex-[13px] mb-[px] text-[#414651]">
                                Other Business Type{" "}
                            </Label>
                            <Input
                                name="other_business_type"
                                placeholder=""
                                type="type"
                                onChange={signUpValues.handleChange}
                                value={signUpValues.values.other_business_type}
                                error={
                                    signUpValues?.submitCount > 0 &&
                                    signUpValues?.errors.other_business_type
                                }
                                hint={
                                    signUpValues?.submitCount > 0
                                        ? signUpValues?.errors
                                              ?.other_business_type
                                        : ""
                                }
                                className="dark:border-gray-300 dark:!bg-white dark:text-black"
                            />
                        </div>
                    )}
                </div>

                <div className="flex flex-col items-center gap-5 xl:flex-row">
                    <div className="flex w-full flex-col gap-[6px]">
                        <Label className="mb-[px] text-[14px] font-medium text-[#414651]">
                            Business Description
                            <span className="ml-1 text-[#CA8504]">*</span>{" "}
                        </Label>
                        <Textarea
                            name="description"
                            value={signUpValues.values.description}
                            onChange={signUpValues.handleChange}
                            onBlur={signUpValues.handleBlur}
                            error={
                                signUpValues?.submitCount > 0 &&
                                signUpValues?.errors.description
                            }
                            hint={
                                signUpValues?.submitCount > 0
                                    ? signUpValues?.errors?.description
                                    : ""
                            }
                            placeholder=""
                            className="dark:border-gray-300 dark:!bg-white dark:text-black"
                        />
                    </div>
                </div>

                <div className="mt-0 flex items-center gap-2.5">
                    <Checkbox
                        id="isChecked"
                        name={`is_ubo`}
                        className="!accent-yellow-300 data-[state=checked]:border-[#EAAA08] data-[state=checked]:bg-[#EAAA08] data-[state=checked]:text-white"
                        checked={signUpValues.values.isChecked}
                        onCheckedChange={checked => {
                            signUpValues.setFieldValue(`isChecked`, checked);
                        }}
                    />
                    <p className="mt-3 text-[13px] leading-[20px] text-[#535862] lg:text-[14px]">
                        By clicking sign up, you agree to Vaulta’s
                        <Link
                            href={"https://usevaulta.com/terms.html"}
                            target="_blank"
                            className="ml-1 text-[#A15C07]"
                        >
                            Terms of Service
                        </Link>{" "}
                        and{" "}
                        <Link
                            className="text-[#A15C07]"
                            href={"https://usevaulta.com/privacy-policy.html"}
                            target="_blank"
                        >
                            Privacy Policy
                        </Link>
                        .
                    </p>
                </div>

                <Button
                    className="mt-1.5 !h-[40px] w-full cursor-pointer bg-[#EAAA08] text-white"
                    type="submit"
                    variant={"primary"}
                    disabled={
                        !signUpValues.dirty ||
                        isLoading ||
                        !signUpValues.values.isChecked
                    }
                >
                    {isLoading ? <Spinner /> : "Sign Up"}
                </Button>
            </div>
        </form>
    );
};

export default SignupForm;
