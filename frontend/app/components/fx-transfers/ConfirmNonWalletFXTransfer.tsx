import React, { useEffect, useState } from "react";
import { useTimer } from "react-timer-hook";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import useApproveInstantFXTransfer from "@/hooks/fx-transfers/useApproveInstantFXTransfer";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import OTPModal from "../modals/auth/OTPModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import InfoSummaryCard from "../ui/info-summary/InfoSummaryCard";
import InfoSummary from "../ui/info-summary/InfoSummary";
import formatCash from "@/lib/formatCash";
import { useAppSelector } from "@/redux/hook";
import {
    getDestinationAcct,
    getFXNarration,
    getSourceAcct,
} from "@/redux/fx/fxSlice";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { resetFxFully } from "@/redux/util";
import AlertIcon from "../svg_components/AlertIcon";
import AlertModal from "../modals/confirmation/AlertModal";

interface Props {
    paymentMethod: string;
    isModalOpen: boolean;
    fundingType: string;
    handleModalVisibility: (status: boolean) => void;
}

const ConfirmNonWalletFXTransfer = ({
    isModalOpen,
    paymentMethod,
    fundingType,
    handleModalVisibility,
}: Props) => {
    const time = new Date();
    time.setSeconds(time.getSeconds() + 1200);

    const [alertModal, setAlertModal] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const [openItem, setOpenItem] = useState<string | undefined>("");

    const narration = useAppSelector(getFXNarration);

    const {
        currencyCode,
        amount,
        balance,
        id: source_id,
        network: from_network,
    } = useAppSelector(getSourceAcct);

    const {
        currencyCode: receiverCurrency,
        amount: receiverAmount,
        id: destination_id,
        network: to_network,
    } = useAppSelector(getDestinationAcct);
    const { minutes, seconds } = useTimer({
        expiryTimestamp: time,
        onExpire: () => {
            router.push("/fx-transfers");
            setTimeout(() => {
                resetFxFully();
            }, 500);
        },
    });

    const senderCurrencySign = currencyNameToSymbol[currencyCode];

    const handleConfirmModalVisibility = (status: boolean) =>
        setConfirmModal(status);

    const handleAlertModalVisibility = (status: boolean) =>
        setAlertModal(status);

    const router = useRouter();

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
        from_amount: parseFloat(amount),
        transfer_funding_source_type: fundingType,
    });

    useEffect(() => {
        if (isApprovalSuccessful) {
            setConfirmModal(true);
        }
    }, [isApprovalSuccessful]);

    return (
        <div className="mt-15 flex w-full flex-col gap-[16px]">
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
            <AlertModal
                isOpen={alertModal}
                title={`Cancel Transfer?`}
                description={`Are you sure you want to cancel this transfer?`}
                iconBgColor="#FEE4E2"
                Icon={AlertIcon}
                handleModalVisibility={handleAlertModalVisibility}
                loading={false}
                isSuccessful={false}
                handler={() => {
                    router.push("/fx-transfers");
                    setTimeout(() => {
                        resetFxFully();
                    }, 500);
                }}
            />

            <div className="flex flex-col items-center gap-0.5">
                <h2 className="m-0 text-[16px] font-semibold text-[#181D27] dark:text-white">
                    Awaiting Funding
                </h2>
                <p className="text-[14px] text-[#535862] dark:text-white">
                    Expires in {minutes}:{seconds}
                </p>
            </div>

            <section className="flex h-auto w-full flex-col items-center gap-[16px] rounded-[8px] p-[12px]">
                <InfoSummaryCard heading="Funding Information">
                    <div className="flex w-full flex-col items-center gap-0.5">
                        <p className="m-0 text-[14px] font-normal text-[#181D27] dark:text-white">
                            Funding required for transaction
                        </p>
                        <h2 className="m-0 text-[24px] font-bold">
                            {formatCash(senderCurrencySign, Number(amount))}
                        </h2>
                    </div>
                    <InfoSummary heading="Account Name" value="Tunde Dada" />
                    <InfoSummary heading="Bank Name" value="Bank of Columbia" />
                    <InfoSummary
                        heading="Account Number"
                        value="1234567899"
                        isCopy
                    />
                    <InfoSummary
                        heading="Routing Number"
                        value="1234567899"
                        isCopy
                    />
                    <InfoSummary
                        heading="Account Type"
                        value="Savings"
                        isCopy
                    />
                    <InfoSummary
                        heading="Bank Address"
                        value="5a Columbia Street, 5th FLoor, US"
                    />
                </InfoSummaryCard>

                <div className="w-full">
                    <Accordion
                        type="single"
                        collapsible
                        value={openItem}
                        onValueChange={setOpenItem}
                    >
                        <AccordionItem value="item-1">
                            <AccordionTrigger className="h-[56px] w-full cursor-pointer rounded-[10px] bg-[#FAFAFA] px-3.5 no-underline hover:no-underline focus:no-underline dark:border dark:border-[#45464b] dark:bg-[#000]">
                                <div className="flex w-full items-center justify-between">
                                    <h2 className="m-0 font-medium text-[#181D27] dark:text-[#fff]">
                                        Transaction Details
                                    </h2>
                                </div>
                            </AccordionTrigger>

                            <AccordionContent className="flex w-full flex-col gap-4 border border-t-0 border-[#E9EAEB] px-3 py-3 dark:border-[#45464b]"></AccordionContent>
                        </AccordionItem>
                    </Accordion>
                </div>
            </section>

            <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:w-[95%] md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => setAlertModal(true)}
                >
                    Cancel this transfer
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => {
                        handleModalVisibility(true);
                    }}
                >
                    I have paid
                </Button>
            </div>
        </div>
    );
};

export default ConfirmNonWalletFXTransfer;
