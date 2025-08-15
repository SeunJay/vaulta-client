import { useRouter } from "next/navigation";
import React, { useEffect, useMemo, useState } from "react";
import InfoSummaryCard from "../ui/info-summary/InfoSummaryCard";
import InfoSummary from "../ui/info-summary/InfoSummary";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import {
    currencyNameToSymbol,
    fxPaymentMethodToName,
    paymentMethodToIconMap,
} from "@/constants/currencyMaps";
import { useAppSelector } from "@/redux/hook";
import {
    getDestinationAcct,
    getExchangeRateText,
    getFXFees,
    getFXNarration,
    getSelectedBeneficiaryId,
    getSourceAcct,
    getTotalPayableAmount,
} from "@/redux/fx/fxSlice";
import formatCash from "@/lib/formatCash";
import useApproveInstantFXTransfer from "@/hooks/fx-transfers/useApproveInstantFXTransfer";
import OTPModal from "../modals/auth/OTPModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import { resetFxFully } from "@/redux/util";
import { parseCurrencyString } from "@/lib/utils";
import useFetchAllBeneficiaries from "@/hooks/beneficiaries/useFetchAllBeneficiaries";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";

interface Props {
    paymentMethod: string;
    fundingType: string;
    isWalletFunding: boolean;
    isModalOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const cryptoCurrencies = ["USDT", "USDC"];

const ConfirmWalletFXTransfer = ({
    paymentMethod,
    isWalletFunding,
    isModalOpen,
    fundingType,
    handleModalVisibility,
}: Props) => {
    const { beneficiaries } = useFetchAllBeneficiaries();
    const router = useRouter();
    const narration = useAppSelector(getFXNarration);
    const beneficiaryId = useAppSelector(getSelectedBeneficiaryId);
    const totalPayableAmount = useAppSelector(getTotalPayableAmount);
    const fees = useAppSelector(getFXFees);
    const exchangeRate = useAppSelector(getExchangeRateText);
    const {
        currencyCode,
        amount,
        balance,
        id: source_id,
        network: from_network,
    } = useAppSelector(getSourceAcct);
    const [confirmModal, setConfirmModal] = useState(false);

    const {
        currencyCode: receiverCurrency,
        amount: receiverAmount,
        id: destination_id,
        network: to_network,
    } = useAppSelector(getDestinationAcct);

    const beneficiary = useMemo(() => {
        const foundBeneficiary = beneficiaries.find(
            beneficiary => beneficiary.id === beneficiaryId,
        );

        if (!foundBeneficiary) return {} as FormattedBeneficiary;

        return {
            ...foundBeneficiary,
            account_name: foundBeneficiary.account_name.split("*")[0].trim(),
        };
    }, [beneficiaries]);

    const senderCurrencySign = currencyNameToSymbol[currencyCode];
    const receiverCurrencySign = currencyNameToSymbol[receiverCurrency];
    const acctBalance = formatCash(
        senderCurrencySign,
        parseCurrencyString(balance),
    );

    const handleConfirmModalVisibility = (status: boolean) =>
        setConfirmModal(status);

    const {
        approveInstantFXTransfer,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    } = useApproveInstantFXTransfer({
        source_id,
        destination_id,
        paymentMethod,
        from_network,
        to_network,
        from_currency: currencyCode,
        to_currency: receiverCurrency,
        narration,
        from_amount:
            currencyCode === "NGN"
                ? parseFloat(amount) * 100
                : parseFloat(amount),
        transfer_funding_source_type: fundingType,
    });

    useEffect(() => {
        if (isApprovalSuccessful) {
            setConfirmModal(true);
        }
    }, [isApprovalSuccessful]);

    const renderIcon = () => {
        if (isWalletFunding) {
            const flag = countryNameToFlagMap[currencyCode];
            return (
                <Image
                    src={`data:image/png;base64,${flag}`}
                    alt="country flag"
                    width={16}
                    height={16}
                    className="h-[16px] w-[16px] rounded-full"
                />
            );
        }

        const IconComponent = paymentMethodToIconMap[paymentMethod];
        return (
            <span className="flex h-[20px] w-[20px] items-center justify-center rounded-[6px] border border-[#D5D7DA]">
                {IconComponent?.({ width: "10", height: "10" })}
            </span>
        );
    };

    return (
        <>
            <OTPModal
                isOpen={isModalOpen}
                loading={approvalLoading}
                isSuccessful={isApprovalSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={approveInstantFXTransfer}
                onSubmit={approveInstantFXTransfer.handleSubmit}
                handleModalVisibility={handleModalVisibility}
            />
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Payment Initiated`}
                description={`Your transfer is being processed`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
                callback={() => {
                    resetFxFully();
                    router.push("/dashboard");
                }}
            />
            <div className="flex h-auto w-full flex-col items-center gap-[16px] rounded-[8px] border px-[10px] py-[16px]">
                <h2 className="m-0 text-[16px] font-medium text-[#181D27] dark:text-white">
                    FX Transfer Confirmation
                </h2>

                <div className="flex flex-col items-center gap-0.5 text-[#181D27] dark:text-white">
                    <p className="m-0 text-[14px]">
                        You are about to make a transfer of
                    </p>
                    <h2 className="m-0 text-[24px] font-bold">
                        {formatCash(
                            senderCurrencySign,
                            Number(totalPayableAmount),
                        )}
                    </h2>
                </div>
            </div>

            <section className="flex h-auto w-full flex-col items-center gap-[16px] rounded-[8px] border p-[12px]">
                <InfoSummaryCard
                    heading="Transaction Information"
                    handleEdit={() =>
                        router.push("/fx-transfers/beneficiary-details")
                    }
                    isEdit
                >
                    <InfoSummary
                        heading="Exchange Rate"
                        value={exchangeRate}
                        isLengthy={false}
                    />
                    <InfoSummary
                        heading="Transaction Amount"
                        value={`${formatCash(senderCurrencySign, Number(amount))}`}
                    />
                    <InfoSummary heading="Fee" value={fees} />
                    <InfoSummary
                        heading="Total Amount Payable"
                        value={`${formatCash(senderCurrencySign, Number(totalPayableAmount))}`}
                    />
                    <InfoSummary
                        heading="Recipient gets"
                        value={`${formatCash(receiverCurrencySign, Number(receiverAmount))}`}
                    />
                    {/* <InfoSummary
                        heading="Estimated Arrival time"
                        value="24hrs"
                    /> */}
                </InfoSummaryCard>

                <InfoSummaryCard
                    heading="Beneficiary Information"
                    handleEdit={() =>
                        router.push("/fx-transfers/beneficiary-details")
                    }
                    isEdit
                >
                    {cryptoCurrencies.includes(receiverCurrency) ? (
                        <>
                            <InfoSummary
                                heading="Account Name"
                                value={beneficiary?.account_name}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Wallet Address"
                                value={beneficiary?.account_number}
                                isLengthy={false}
                                isCopy
                            />
                            <InfoSummary
                                heading="Asset"
                                value={beneficiary?.currency}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Network"
                                value={beneficiary?.network}
                                isLengthy={false}
                            />
                        </>
                    ) : (
                        <>
                            <InfoSummary
                                heading="Account Name"
                                value={beneficiary?.account_name}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Bank Name"
                                value={beneficiary?.bank_name}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Account Number"
                                value={beneficiary?.account_number}
                                isLengthy={false}
                            />
                        </>
                    )}
                </InfoSummaryCard>

                <div className="flex h-auto w-full flex-col gap-[6px]">
                    <h2 className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-white">
                        Payment Method
                    </h2>
                    <div className="h-[36px] w-full rounded-[8px] border border-[#D5D7DA] bg-[#FAFAFA] p-[8px] dark:bg-black">
                        <div className="flex h-full w-full items-center gap-[8px]">
                            {renderIcon()}
                            {isWalletFunding ? (
                                <h2 className="m-0 text-[14px] font-normal text-[#414651] dark:text-white">
                                    {fxPaymentMethodToName[paymentMethod]} (
                                    {acctBalance})
                                </h2>
                            ) : (
                                <h2 className="m-0 text-[14px] font-normal text-[#414651] dark:text-white">
                                    {fxPaymentMethodToName[paymentMethod]}
                                </h2>
                            )}
                        </div>
                    </div>
                </div>
            </section>

            <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() =>
                        router.push("/fx-transfers/beneficiary-details")
                    }
                >
                    Back
                </Button>
                {isWalletFunding ? (
                    <Button
                        type="button"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                        onClick={() => {
                            handleModalVisibility(true);
                        }}
                    >
                        Authorize
                    </Button>
                ) : (
                    <Button
                        type="button"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                        onClick={() => {}}
                    >
                        Continue
                    </Button>
                )}
            </div>
        </>
    );
};

export default ConfirmWalletFXTransfer;
