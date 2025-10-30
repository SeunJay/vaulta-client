import { countryNameToFlagMap } from "@/constants/maps";
import React, { useState } from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import useAuthorizePayout from "@/hooks/payouts/useAuthorizePayout";
import PayoutOTPModal from "@/components/modals/payouts/PayoutOTPModal";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import { useRouter } from "next/navigation";
import formatCash from "@/lib/formatCash";
import { parseCurrencyString } from "@/lib/utils";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

interface Props {
    account_id: string;
    amount: string;
    currencyCode: string;
    balance: string;
    narration: string;
    fee: string;
    beneficiaryDetails: FormattedBeneficiary | null;
    invoice?: File | null;
    handlePayoutConfirmation: (status: boolean) => void;
}

const PayoutConfirmation = ({
    account_id,
    amount,
    currencyCode,
    balance,
    beneficiaryDetails,
    narration,
    fee,
    invoice,
    handlePayoutConfirmation,
}: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const [otpModal, setOtpModal] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);

    const beneficiaryName = beneficiaryDetails
        ? beneficiaryDetails.account_name.split("*")[0]
        : "";

    const router = useRouter();

    const symbol = currencyDetails[currencyCode]?.sign;

    const totalTransactionAmount = parseCurrencyString(fee) + Number(amount);
    const formattedTotalTransactionAmount = formatCash(
        symbol,
        totalTransactionAmount,
    );

    const {
        authorizePayout,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    } = useAuthorizePayout({
        account_id: account_id,
        amount,
        narration,
        wallet_id: beneficiaryDetails?.id || "",
        beneficiary_id: beneficiaryDetails?.id || "",
        token: beneficiaryDetails?.currency || "",
        wallet_address: beneficiaryDetails?.account_number || "",
        network: beneficiaryDetails?.network || "",
        invoice,
        currencyCode,
    });

    const handleModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    const handleConfirmModalVisibility = (status: boolean) =>
        setConfirmModal(status);

    return (
        <section className="h-auto w-full">
            <PayoutOTPModal
                isOpen={otpModal}
                loading={approvalLoading}
                isSuccessful={isApprovalSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={authorizePayout}
                onSubmit={authorizePayout.handleSubmit}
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
                <div className="flex w-auto flex-col items-center justify-center gap-2 text-[#181D27] dark:text-white">
                    <h2 className="m-0 text-[14px] font-normal">
                        You are about to make a transfer of
                    </h2>
                    <h1 className="text-[24px] font-semibold">
                        {formattedTotalTransactionAmount}
                    </h1>
                </div>

                {currencyCode === "NGN" || currencyCode === "ZAR" ? (
                    <>
                        <InfoSummary
                            heading="Account Name"
                            value={beneficiaryName}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Bank"
                            value={beneficiaryDetails?.bank_name || ""}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Account Number"
                            value={beneficiaryDetails?.account_number || ""}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Transaction Fee"
                            value={`${symbol}${fee}`}
                        />
                    </>
                ) : null}

                {currencyCode === "XAF" || currencyCode === "XOF" ? (
                    <>
                        <InfoSummary
                            heading="Account Name"
                            value={beneficiaryName}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Network"
                            value={beneficiaryDetails?.bank_name || ""}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Mobile Number"
                            value={beneficiaryDetails?.account_number || ""}
                            isLengthy={false}
                        />
                        <InfoSummary
                            heading="Transaction Fee"
                            value={`${symbol}${fee}`}
                        />
                    </>
                ) : null}

                {currencyCode === "USDT" || currencyCode === "USDC" ? (
                    <>
                        <InfoSummary
                            heading="Account Name"
                            value={beneficiaryName}
                        />
                        <InfoSummary
                            heading="Network"
                            value={beneficiaryDetails?.network || ""}
                        />
                        <InfoSummary
                            heading="Token Type"
                            value={beneficiaryDetails?.currency || ""}
                        />
                        <InfoSummary
                            heading="Wallet Address"
                            value={beneficiaryDetails?.account_number || ""}
                            isCopy
                        />
                        <InfoSummary
                            heading="Transaction Fee"
                            value={`${symbol}${fee}`}
                        />
                    </>
                ) : null}

                {currencyCode === "USD" ? (
                    <>
                        <InfoSummary
                            heading="Account Name"
                            value={beneficiaryDetails?.account_name || ""}
                        />
                        <InfoSummary
                            heading="Bank"
                            value={beneficiaryDetails?.bank_name || ""}
                        />
                        <InfoSummary
                            heading="Account Number"
                            value={beneficiaryDetails?.account_number || ""}
                        />
                        <InfoSummary
                            heading="Transaction Fee"
                            value={`${symbol}${fee}`}
                        />
                    </>
                ) : null}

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
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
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

export default PayoutConfirmation;
