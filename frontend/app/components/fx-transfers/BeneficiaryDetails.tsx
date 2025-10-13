"use client";
import React, { useEffect, useMemo, useState } from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import {
    currencyNameToSymbol,
    fxPaymentMethodToName,
    paymentMethodToIconMap,
} from "@/constants/currencyMaps";
import useInstantFXController from "@/hooks/fx-transfers/useInstantFXController";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { useRouter } from "next/navigation";
import BeneficiaryModal from "../modals/beneficiaries/BeneficiaryModal";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import FileInput from "../form/input/FileInput";
import BeneficiaryDropdown from "../accounts/_partial/BeneficiaryDropdown";
import ChevronDownIcon from "../svg_components/ChevronDownIcon";
import { useTheme } from "@/context/ThemeContext";
import PaymentMethodCard from "./_partial/PaymentMethodCard";
import { FXPaymentOptions } from "@/constants";
import {
    getDestinationAcct,
    getFXPaymentMethod,
    getSelectedBeneficiaryId,
    getSourceAcct,
    updateBeneficiaryId,
    updateDestinationAcct,
    updateFXNarration,
    updateFXPaymentMethod,
} from "@/redux/fx/fxSlice";
import useFetchAllBeneficiaries from "@/hooks/beneficiaries/useFetchAllBeneficiaries";
import { parseCurrencyString } from "@/lib/utils";
import useApproveInstantFXTransfer from "@/hooks/fx-transfers/useApproveInstantFXTransfer";
import OTPModal from "../modals/auth/OTPModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import { resetFxFully } from "@/redux/util";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const cryptoCurrencies = ["USDT", "USDC"];

const BeneficiaryDetailsForm = () => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const dispatch = useAppDispatch();
    const [otpModalOpen, setOtpModal] = useState(false);
    const [confirmModal, setConfirmModal] = useState(false);
    const fxPaymentMethod = useAppSelector(getFXPaymentMethod);
    const selectedBeneficiaryId = useAppSelector(getSelectedBeneficiaryId);
    const {
        currencyCode,
        balance,
        amount,
        id: source_id,
        network: from_network,
    } = useAppSelector(getSourceAcct);
    const { currencyCode: receiverCurrencyCode } =
        useAppSelector(getDestinationAcct);

    const {
        currencyCode: to_currency,
        amount: to_amount,
        network,
        id: destination_id,
        network: to_network,
    } = useAppSelector(getDestinationAcct);

    let { beneficiaries } = useFetchAllBeneficiaries();

    const [paymentMethod, setPaymentMethod] = useState(
        currencyCode !== "" ? currencyCode : fxPaymentMethod,
    );
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);
    const [open, setOpen] = useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const [selectedBeneficiary, setSelectedBeneficiary] = useState(
        selectedBeneficiaryId,
    );

    const isWalletFunding =
        paymentMethod !== "bank" &&
        paymentMethod !== "asset" &&
        paymentMethod !== "mobile";
    const symbol = currencyNameToSymbol[currencyCode] || "";

    const { instantFXForm } = useInstantFXController({
        balance: parseCurrencyString(balance),
        amount: Number(amount),
    });

    useEffect(() => {
        instantFXForm.setFieldValue("payment_method", paymentMethod);
    }, []);

    const { theme } = useTheme();
    const isDarkMode = theme === "dark";

    const router = useRouter();

    const handlePaymentMethodChange = (method: string) => {
        setPaymentMethod(method);
        instantFXForm.setFieldValue("payment_method", method);
    };

    const handleOtpModalVisibility = (status: boolean) => {
        setOtpModal(status);
    };

    const handleConfirmModalVisibility = (status: boolean) =>
        setConfirmModal(status);

    beneficiaries = useMemo(() => {
        return cryptoCurrencies.includes(receiverCurrencyCode)
            ? beneficiaries.filter(
                  beneficiary =>
                      beneficiary.currency.toLowerCase() ===
                          receiverCurrencyCode.toLowerCase() &&
                      network === beneficiary.network,
              )
            : beneficiaries.filter(
                  beneficiary =>
                      beneficiary.currency.toLowerCase() ===
                      receiverCurrencyCode.toLowerCase(),
              );
    }, [beneficiaries, currencyCode, network]);

    const handleBeneficiaryChange = (beneficiary: string) => {
        setSelectedBeneficiary(beneficiary);
        instantFXForm.setFieldValue("beneficiary", beneficiary);
    };

    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const handleBeneficiaryModalVisibility = (status: boolean) =>
        setAddBeneficiaryModalOpen(status);

    const {
        approveInstantFXTransfer,
        isApprovalSuccessful,
        approvalLoading,
        handleSuccessUpdate,
    } = useApproveInstantFXTransfer({
        source_id,
        destination_id: instantFXForm.values.beneficiary,
        paymentMethod,
        from_network,
        to_network,
        from_currency: currencyCode,
        to_currency: receiverCurrencyCode,
        narration: instantFXForm.values.remarks,
        from_amount: currencyDetails[currencyCode]?.has_minor
            ? parseFloat(amount) * 100
            : parseFloat(amount),
        transfer_funding_source_type: "deposit",
    });

    useEffect(() => {
        if (isApprovalSuccessful) {
            setConfirmModal(true);
        }
    }, [isApprovalSuccessful]);

    const proceedToNextPage = async () => {
        if (paymentMethod === "bank" || paymentMethod === "asset") {
            setOtpModal(true);
            return;
        }
        dispatch(
            updateDestinationAcct({
                id: instantFXForm.values.beneficiary,
                currencyCode: to_currency,
                amount: to_amount,
                network,
            }),
        );
        dispatch(updateFXPaymentMethod(instantFXForm.values.payment_method));
        dispatch(updateBeneficiaryId(instantFXForm.values.beneficiary));
        dispatch(updateFXNarration(instantFXForm.values.remarks));
        router.replace("/fx-transfers/beneficiary-details/review");
    };

    return (
        <main className="mx-auto flex max-w-[600px] flex-col gap-[24px] px-[24px]">
            <OTPModal
                isOpen={otpModalOpen}
                loading={approvalLoading}
                isSuccessful={isApprovalSuccessful}
                handleSuccessUpdate={handleSuccessUpdate}
                formik={approveInstantFXTransfer}
                onSubmit={approveInstantFXTransfer.handleSubmit}
                handleModalVisibility={handleOtpModalVisibility}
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
            <BeneficiaryModal
                isOpen={addBeneficiaryModalOpen}
                currencyCode={receiverCurrencyCode}
                handleModalVisibility={handleBeneficiaryModalVisibility}
                handleConfirmModalVisibility={
                    handleBeneficiaryConfirmModalVisibility
                }
            />
            <h2 className="m-0 text-[16px] leading-[24px] font-medium text-[#181D27] dark:text-white">
                Beneficiary Details
            </h2>
            <div className="flex flex-col gap-[24px]">
                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Beneficiary
                        <span className="text-red-500">*</span>
                    </Label>

                    <BeneficiaryDropdown
                        name="beneficiary"
                        selectedBeneficiary={selectedBeneficiary}
                        beneficiaries={beneficiaries}
                        currencyCode={receiverCurrencyCode}
                        onChange={instantFXForm.handleChange}
                        handleBeneficiaryChange={handleBeneficiaryChange}
                        beneficiaryFormik={instantFXForm}
                        handleBeneficiaryModalVisibility={
                            handleBeneficiaryModalVisibility
                        }
                        hint={
                            selectedBeneficiary === ""
                                ? instantFXForm?.errors?.beneficiary
                                : ""
                        }
                        error={
                            instantFXForm?.errors?.beneficiary?.length
                                ? instantFXForm?.errors?.beneficiary?.length > 0
                                : false
                        }
                    />
                </div>

                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Invoice
                    </Label>

                    <FileInput
                        name={`invoice`}
                        setFieldValue={instantFXForm.setFieldValue}
                        file={instantFXForm.values.invoice}
                        documentType={instantFXForm.values.invoice?.name}
                        error={
                            instantFXForm?.errors?.invoice?.length
                                ? instantFXForm?.errors?.invoice?.length > 0
                                : false
                        }
                        hint={instantFXForm?.errors?.invoice}
                    />
                </div>
                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Remark
                        <span className="text-red-500">*</span>
                    </Label>

                    <Input
                        name="remarks"
                        value={instantFXForm.values.remarks}
                        onChange={instantFXForm.handleChange}
                        placeholder=""
                        type="type"
                        error={
                            instantFXForm?.errors?.remarks?.length
                                ? instantFXForm?.errors?.remarks?.length > 0
                                : false
                        }
                        hint={instantFXForm?.errors?.remarks}
                    />
                </div>
                <div className="relative flex w-full flex-col gap-[6px]">
                    <Label className="text-[13px] font-medium text-[#414651] dark:text-white">
                        Fund From
                    </Label>

                    <div className="flex items-center gap-[8px]">
                        <div className="relative flex h-auto w-auto items-center justify-center rounded-full">
                            {paymentMethodToIconMap[paymentMethod]?.({
                                width: "40",
                                height: "40",
                            })}
                        </div>

                        <div className="flex flex-col gap-[6px]">
                            <Popover open={open} onOpenChange={setOpen}>
                                <div className="flex items-center gap-3.5 text-[14px] font-semibold text-[#717680]">
                                    {isWalletFunding ? (
                                        <span className="text-[12px] font-normal capitalize">
                                            {
                                                fxPaymentMethodToName[
                                                    paymentMethod
                                                ]
                                            }{" "}
                                            Balance
                                        </span>
                                    ) : (
                                        <span className="text-[12px] font-normal capitalize">
                                            {
                                                fxPaymentMethodToName[
                                                    paymentMethod
                                                ]
                                            }
                                        </span>
                                    )}

                                    <PopoverTrigger asChild>
                                        <span
                                            className="flex h-[17.5px] w-[17.5px] cursor-pointer items-center justify-center rounded-full border border-[#E9EAEB]"
                                            onClick={() => {
                                                setOpen(!open);
                                            }}
                                        >
                                            <ChevronDownIcon
                                                strokeColor={`${isDarkMode ? "#fff" : "#181D27"}`}
                                                width="16"
                                                height="16"
                                            />
                                        </span>
                                    </PopoverTrigger>
                                    <PopoverContent className="flex flex-col gap-[12px] p-[15px] md:w-[400px]">
                                        {!cryptoCurrencies.includes(
                                            currencyCode,
                                        ) ? (
                                            <>
                                                {FXPaymentOptions.filter(
                                                    option =>
                                                        option.iconName !==
                                                        "asset",
                                                ).map((option, i) => (
                                                    <PaymentMethodCard
                                                        key={option.name}
                                                        index={i}
                                                        balance={Number(
                                                            balance,
                                                        )}
                                                        amount={parseFloat(
                                                            amount,
                                                        )}
                                                        iconName={
                                                            option.iconName
                                                        }
                                                        name={option.name}
                                                        fee={option.fee}
                                                        prompt={option.prompt}
                                                        currencyCode={
                                                            currencyCode
                                                        }
                                                        paymentMethod={
                                                            paymentMethod
                                                        }
                                                        onChange={
                                                            handlePaymentMethodChange
                                                        }
                                                    />
                                                ))}
                                            </>
                                        ) : (
                                            <>
                                                {FXPaymentOptions.map(
                                                    (option, i) => (
                                                        <PaymentMethodCard
                                                            key={option.name}
                                                            index={i}
                                                            balance={Number(
                                                                balance,
                                                            )}
                                                            amount={parseFloat(
                                                                amount,
                                                            )}
                                                            iconName={
                                                                option.iconName
                                                            }
                                                            name={option.name}
                                                            fee={option.fee}
                                                            prompt={
                                                                option.prompt
                                                            }
                                                            currencyCode={
                                                                currencyCode
                                                            }
                                                            paymentMethod={
                                                                paymentMethod
                                                            }
                                                            onChange={
                                                                handlePaymentMethodChange
                                                            }
                                                        />
                                                    ),
                                                )}
                                            </>
                                        )}
                                    </PopoverContent>
                                </div>
                            </Popover>
                            {isWalletFunding && (
                                <p className="m-0 text-[14px] font-semibold text-[#181D27] dark:text-white">
                                    {`${symbol}${balance.toLocaleString()}`}
                                </p>
                            )}
                        </div>
                    </div>

                    <span className="text-xs text-red-400">
                        {instantFXForm?.errors?.amount}
                    </span>
                </div>
                <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                    <Button
                        variant="ghost"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        type="button"
                        onClick={() => router.push("/fx-transfers")}
                    >
                        Back
                    </Button>
                    <Button
                        type="button"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                        disabled={
                            !instantFXForm.dirty ||
                            Object.values(instantFXForm.errors).length > 0
                        }
                        onClick={proceedToNextPage}
                    >
                        Continue
                    </Button>
                </div>
            </div>
        </main>
    );
};

export default BeneficiaryDetailsForm;
