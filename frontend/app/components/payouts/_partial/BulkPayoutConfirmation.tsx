import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import { useRouter } from "next/navigation";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import { useAppSelector } from "@/redux/hook";
import {
    getBulkPayoutAmount,
    getBulkPayoutBeneficiaries,
} from "@/redux/payout/payoutSlice";
import formatCash from "@/lib/formatCash";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import useAuthorizeBulkPayout from "@/hooks/payouts/useAuthorizeBulkPayout";
import PayoutOTPModal from "@/components/modals/payouts/PayoutOTPModal";

interface Props {
    balance: string;
    currencyCode: string;
    handlePayoutConfirmation: (status: boolean) => void;
}

const BulkPayoutConfirmation = ({
    balance,
    currencyCode,
    handlePayoutConfirmation,
}: Props) => {
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);
    const totalAmount = useAppSelector(getBulkPayoutAmount);
    const [otpModal, setOtpModal] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const symbol = currencyNameToSymbol[beneficiaries[0]?.currency] || "";

    const formattedTotalTransactionAmount = formatCash(symbol, totalAmount);

    const router = useRouter();

    const handleModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    const handleConfirmModalVisibility = (status: boolean) =>
        setConfirmModal(status);

    const {
        authorizeBulkPayoutFormik,
        handleSuccessUpdate,
        isLoading,
        isSuccess,
    } = useAuthorizeBulkPayout();

    return (
        <section className="mx-auto w-full max-w-[640px] md:w-[50%]">
            <PayoutOTPModal
                isOpen={otpModal}
                loading={isLoading}
                isSuccessful={isSuccess}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={authorizeBulkPayoutFormik}
                onSubmit={authorizeBulkPayoutFormik.handleSubmit}
                handleModalVisibility={handleModalVisibility}
                onSuccessCallback={() => {
                    handleConfirmModalVisibility(true);
                }}
            />
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Payment Initiated`}
                description={`Your transfer is being processed`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
                callback={() => {
                    router.push("/transactions");
                }}
            />
            <InfoSummaryCard heading="Payout Confirmation">
                <div className="flex w-auto flex-col items-center justify-center text-[#181D27] md:gap-2 dark:text-white">
                    <h2 className="m-0 text-[14px] font-normal">
                        You are about to make a transfer of
                    </h2>
                    <h1 className="text-[20px] font-semibold md:text-[24px]">
                        {formattedTotalTransactionAmount}
                    </h1>
                </div>

                <InfoSummary
                    heading="Total Beneficiaries"
                    value={`${beneficiaries.length}`}
                    isLengthy={false}
                />
                <InfoSummary
                    heading="Group Name"
                    value={`Bulk Payout`}
                    isLengthy={false}
                />

                <div className="h-[1px] w-full bg-[#E9EAEB] dark:border-[#373A41]"></div>

                <div className="flex flex-col gap-2.5">
                    <h2 className="text-[14px] leading-[20px] font-medium text-[#414651]">
                        Payment Account
                    </h2>

                    <div className="flex h-[36px] w-full items-center gap-[8px] rounded-[8px] border border-[#D5D7DA] bg-[#FAFAFA] px-[12px] py-[8px] dark:border-[#373A41] dark:bg-[#0C0E12]">
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                            alt="country flag"
                            width={20}
                            height={20}
                            className="h-[20px] w-[20px] rounded-full"
                        />

                        <h2 className="m-0 text-[14px] text-[#414651] dark:text-white">
                            Balance
                            <span className="ml-1.5 font-semibold text-[#717680] dark:text-white">
                                ({`${symbol}${balance}`})
                            </span>
                        </h2>
                    </div>
                </div>
            </InfoSummaryCard>

            <div className="mx-auto mt-[40px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handlePayoutConfirmation(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => setOtpModal(true)}
                >
                    Authorize
                </Button>
            </div>
        </section>
    );
};

export default BulkPayoutConfirmation;
