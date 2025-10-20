import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import ProfileCard from "./profile/ProfileCard";
import { useAppSelector } from "@/redux/hook";
import { getAuthData } from "@/redux/auth/authSlice";
import { getNameInitials } from "@/lib/utils";
import InfoItem from "./profile/InfoItem";
import UserIcon from "../svg_components/UserIcon";
import GlobeIcon from "../svg_components/GlobeIcon";
import PhoneIcon from "../svg_components/PhoneIcon";
import BusinessIcon from "../svg_components/BusinessIcon";
import { useFetchBusinessQuery } from "@/apiSlices/business/businessAPISlice";
import { Skeleton } from "../ui/skeleton";
import { countryCodeToNameMap } from "@/constants/maps";
import ChangePasswordModal from "../modals/settings/ChangePasswordModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import TwoFAModal from "../modals/settings/TwoFAModal";
import ResetTwoModal from "../modals/settings/ResetTwoFAModal";
import use2FAResetOTP from "@/hooks/settings/use2FAResetOTP";
import OTPEmailModal from "../modals/auth/OTPEmailModal";
import { useInitiateReset2FAMutation } from "@/apiSlices/settings/settingsAPISlice";
import { toast } from "react-toastify";
import { APIStatus } from "@/types";
import { Spinner } from "../ui/Spinner";

const UserProfile = () => {
    const [changePasswordModalOpen, setChangePasswordModalOpen] =
        useState(false);
    const [changePasswordConfirmModal, setChangePasswordConfirmModal] =
        useState(false);
    const [twoFAConfirmModal, setTwoFAConfirmModal] = useState(false);
    const [otpEmailModal, setOtpEmailModal] = useState(false);
    const [resetTwoFAConfirmModal, setResetTwoFAConfirmModal] = useState(false);
    const [twoFAModalOpen, setTwoFAModalOpen] = useState(false);
    const [resetTwoFAModalOpen, setResetTwoFAModalOpen] = useState(false);
    const {
        authUser: { firstName, lastName, email, is_two_fa_setup },
    } = useAppSelector(getAuthData);

    const { data: businessInfo, isFetching } = useFetchBusinessQuery(null);

    const [initiateReset2FA, { isLoading: initiate2FALoading }] =
        useInitiateReset2FAMutation();

    const handleInitiateReset2FA = async () => {
        try {
            const response = await initiateReset2FA(null).unwrap();
            if (response.status === APIStatus.Success) {
                setOtpEmailModal(true);
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };

    const {
        twoFAResetOTPValues,
        isLoading,
        isSuccessful,
        handleSuccessUpdate,
    } = use2FAResetOTP({ email });

    const handleChangePasswordModalVisibility = (status: boolean) => {
        setChangePasswordModalOpen(status);
    };

    const handleChangePasswordConfirmModalVisibility = (status: boolean) => {
        setChangePasswordConfirmModal(status);
    };

    const handleTwoFAConfirmModalVisibility = (status: boolean) => {
        setTwoFAConfirmModal(status);
    };

    const handleResetTwoFAConfirmModalVisibility = (status: boolean) => {
        setResetTwoFAConfirmModal(status);
    };

    const handleTwoFAModalVisibility = (status: boolean) => {
        setTwoFAModalOpen(status);
    };

    const handleResetTwoFAModalVisibility = (status: boolean) => {
        setResetTwoFAModalOpen(status);
    };

    const handleOtpEmailModalVisibility = (status: boolean) => {
        setOtpEmailModal(status);
    };

    return (
        <div className="flex h-auto w-full flex-col gap-[32px]">
            <ChangePasswordModal
                isOpen={changePasswordModalOpen}
                handleModalVisibility={handleChangePasswordModalVisibility}
                callbackOnSuccess={() =>
                    handleChangePasswordConfirmModalVisibility(true)
                }
            />
            <ConfirmationModal
                isOpen={changePasswordConfirmModal}
                title={`Password Changed`}
                description={`Your password has been successfully changed.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={
                    handleChangePasswordConfirmModalVisibility
                }
            />
            <ConfirmationModal
                isOpen={twoFAConfirmModal}
                title={`2FA Setup`}
                description={`Your 2FA has been successfully setup.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleTwoFAConfirmModalVisibility}
            />
            <ConfirmationModal
                isOpen={resetTwoFAConfirmModal}
                title={`Reset 2FA Setup`}
                description={`Your 2FA setup has been successfully reset.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleResetTwoFAConfirmModalVisibility}
            />
            <TwoFAModal
                isOpen={twoFAModalOpen}
                handleModalVisibility={handleTwoFAModalVisibility}
                callbackOnSuccess={() =>
                    handleTwoFAConfirmModalVisibility(true)
                }
            />
            <ResetTwoModal
                isOpen={resetTwoFAModalOpen}
                token={twoFAResetOTPValues.values.token}
                handleModalVisibility={handleResetTwoFAModalVisibility}
                callbackOnSuccess={() => {
                    twoFAResetOTPValues.resetForm();
                    handleResetTwoFAConfirmModalVisibility(true);
                }}
            />
            <OTPEmailModal
                isOpen={otpEmailModal}
                email={email}
                loading={isLoading}
                isSuccessful={isSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={twoFAResetOTPValues}
                onSubmit={twoFAResetOTPValues.handleSubmit}
                handleModalVisibility={handleOtpEmailModalVisibility}
                onSuccessCallback={() => setResetTwoFAModalOpen(true)}
            />
            <ProfileCard>
                <div className="flex w-full items-center gap-[10px] md:gap-[20px]">
                    <span className="flex h-[72px] w-[72px] items-center justify-center rounded-full border border-[#E9EAEB] p-[4px]">
                        <span className="flex h-[64px] w-[64px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5]">
                            <h2 className="text-[30px] font-semibold text-[#717680]">
                                {getNameInitials(`${firstName} ${lastName}`)}
                            </h2>
                        </span>
                    </span>

                    <div className="flex flex-col gap-[8px]">
                        <h2 className="m-0 text-[17px] font-semibold text-[#181D27] md:text-[24px] dark:text-white">
                            {`${firstName} ${lastName}`}
                        </h2>
                        <p className="m-0 text-[16px] font-normal text-[#535862] dark:text-white">
                            {email}
                        </p>
                    </div>
                </div>
            </ProfileCard>

            <ProfileCard>
                <div className="flex w-full flex-col gap-[16px]">
                    <h2 className="m-0 text-[18px] font-semibold text-[#181D27] dark:text-white">
                        Business Information
                    </h2>

                    <div className="flex w-full flex-col gap-[20px]">
                        {isFetching ? (
                            Array.from({ length: 5 }).map((_, index) => (
                                <Skeleton
                                    key={index}
                                    className="h-[45px] w-full"
                                />
                            ))
                        ) : (
                            <>
                                <InfoItem
                                    icon={<UserIcon />}
                                    title="Business Name"
                                    value={
                                        businessInfo?.data?.company_name || ""
                                    }
                                />
                                <InfoItem
                                    icon={<GlobeIcon />}
                                    title="Website"
                                    value={businessInfo?.data?.website || ""}
                                />
                                <InfoItem
                                    icon={<PhoneIcon />}
                                    title="Phone Number"
                                    value={
                                        businessInfo?.data?.phone_number || ""
                                    }
                                />
                                <InfoItem
                                    icon={<PhoneIcon />}
                                    title="Country"
                                    isCountry
                                    value={
                                        businessInfo?.data
                                            ?.country_of_incorporation
                                            ? countryCodeToNameMap[
                                                  businessInfo?.data
                                                      ?.country_of_incorporation
                                              ]
                                            : ""
                                    }
                                />
                                <InfoItem
                                    icon={<BusinessIcon />}
                                    title="Business Type"
                                    value={
                                        businessInfo?.data?.business_type || ""
                                    }
                                />
                            </>
                        )}
                    </div>
                </div>
            </ProfileCard>

            <div className="w-full border border-[#E9EAEB] dark:border-[#373A41]"></div>

            <section className="flex w-full flex-col items-start justify-between gap-2.5 md:flex-row md:items-center">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[18px] font-semibold text-[#181D27] dark:text-white">
                        Password Management
                    </h2>
                    <p className="m-0 text-[14px] text-[#535862] dark:text-white">
                        Update your password to strengthen your account security
                    </p>
                </div>

                <Button
                    variant="ghost"
                    className="flex h-[50px] w-[154px] cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:border-[#22262F] dark:bg-[#0C0E12] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleChangePasswordModalVisibility(true)}
                >
                    Change Password
                </Button>
            </section>

            <div className="w-full border border-[#E9EAEB] dark:border-[#373A41]"></div>

            <section className="flex w-full flex-col items-start justify-between gap-2.5 md:flex-row md:items-center">
                <div className="flex flex-col gap-1">
                    <h2 className="m-0 text-[18px] font-semibold text-[#181D27] dark:text-white">
                        Two factor authentication
                    </h2>
                    <p className="m-0 text-[14px] text-[#535862] dark:text-white">
                        Add an extra layer of security to your account.
                    </p>
                </div>
                {is_two_fa_setup ? (
                    <Button
                        variant="ghost"
                        className="flex h-[50px] w-[104px] cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:border-[#22262F] dark:bg-[#0C0E12] dark:text-[#fff]"
                        type="button"
                        onClick={handleInitiateReset2FA}
                    >
                        {initiate2FALoading ? <Spinner /> : "Reset 2FA"}
                    </Button>
                ) : (
                    <Button
                        variant="ghost"
                        className="flex h-[50px] w-[104px] cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:border-[#22262F] dark:bg-[#0C0E12] dark:text-[#fff]"
                        type="button"
                        onClick={() => handleTwoFAModalVisibility(true)}
                    >
                        Setup 2FA
                    </Button>
                )}
            </section>
        </div>
    );
};

export default UserProfile;
