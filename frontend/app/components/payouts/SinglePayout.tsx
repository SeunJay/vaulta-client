import React, { useEffect, useMemo, useState } from "react";
import AccountSwitcher from "./_partial/AccountSwitcher";
import useSinglePayoutController from "./_partial/useSinglePayoutController";
import AmountInputField from "../form/input/AmountInputField";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import FileInput from "../form/input/FileInput";
import BeneficiaryDropdown from "../accounts/_partial/BeneficiaryDropdown";
import PayoutConfirmation from "./_partial/PayoutConfirmation";
import BeneficiaryModal from "../modals/beneficiaries/BeneficiaryModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import useFetchAllBeneficiaries from "@/hooks/beneficiaries/useFetchAllBeneficiaries";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { parseCurrencyString } from "@/lib/utils";
import {
    useCalculateCryptoFeesMutation,
    useFetchFeesQuery,
} from "@/apiSlices/fees/feesAPISlice";
import formatCash from "@/lib/formatCash";
import { toast } from "react-toastify";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";
import { Spinner } from "../ui/Spinner";
import { countryNameToCodeMap } from "@/constants/maps";

const SinglePayout = () => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);
    const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
    const [fee, setFee] = useState("");
    const [beneficiary, setBeneficiary] = useState<FormattedBeneficiary | null>(
        null,
    );
    const [isConfirmation, setIsPayoutConfirmation] = useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id, network, wallet_address } =
        activeAccount;
    const symbol = currencyDetails[currencyCode]?.sign || "";

    const isCrypto = currencyCode === "USDT" || currencyCode === "USDC";

    let { beneficiaries } = useFetchAllBeneficiaries();

    const [calculateCryptoFees, { isLoading: cryptoFeeLoading }] =
        useCalculateCryptoFeesMutation();

    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const { singlePayoutForm } = useSinglePayoutController({
        balance: parseCurrencyString(balance),
    });

    const selectedBeneficiaryData = beneficiaries.find(
        b => b.id === selectedBeneficiary,
    );

    const { data } = useFetchFeesQuery(
        {
            currency: currencyCode,
            transaction_type: "account-payout",
            amount: currencyDetails[currencyCode]?.has_minor
                ? parseFloat(singlePayoutForm.values.amount) * 100
                : parseFloat(singlePayoutForm.values.amount),
            country:
                countryNameToCodeMap[selectedBeneficiaryData?.country ?? ""],
            momo_provider: selectedBeneficiaryData?.momo_provider ?? "",
            payment_method:
                selectedBeneficiaryData?.payment_method.toLowerCase() ?? "",
        },
        {
            skip:
                singlePayoutForm.values.amount === "" ||
                selectedBeneficiary === "",
        },
    );

    useEffect(() => {
        if (!data) return;

        if (!singlePayoutForm.values.amount) return setFee("");

        let fee = data?.data.fee || 0;
        fee = currencyDetails[currencyCode]?.has_minor ? fee / 100 : fee;
        const formattedFee = formatCash("", fee, true, 2) as string;
        setFee(formattedFee);
    }, [data, singlePayoutForm.values.amount, currencyCode]);

    beneficiaries = useMemo(() => {
        return beneficiaries.filter(
            beneficiary =>
                beneficiary.currency.toLowerCase() ===
                currencyCode.toLowerCase(),
        );
    }, [currencyCode, beneficiaries]);

    const handleBeneficiaryChange = (beneficiary: string) => {
        setSelectedBeneficiary(beneficiary);
        singlePayoutForm.setFieldValue("beneficiary", beneficiary);
    };

    const handlePayoutConfirmation = (status: boolean) => {
        setIsPayoutConfirmation(status);
    };

    const handleBeneficiaryModalVisibility = (status: boolean) =>
        setAddBeneficiaryModalOpen(status);

    const proceedToNextPage = async () => {
        const beneficiary = beneficiaries.find(
            beneficiary => beneficiary.id === selectedBeneficiary,
        );
        if (!beneficiary) return {};

        setBeneficiary(beneficiary);

        try {
            if (isCrypto) {
                const response = await calculateCryptoFees({
                    amount: parseFloat(singlePayoutForm.values.amount),
                    external_wallet_id: singlePayoutForm.values.beneficiary,
                    narration: singlePayoutForm.values.remarks,
                    network,
                    token: currencyCode,
                    transfer_type: "wallet",
                    wallet_address,
                });
                const fee = response.data?.data.fee || 0;
                const formattedFee = formatCash("", fee, true, 2) as string;
                setFee(formattedFee);
                setIsPayoutConfirmation(true);
                return;
            }

            setIsPayoutConfirmation(true);
        } catch (error: any) {
            toast.error(error.data.message || "An unexpected error occurred");
        }
    };

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={beneficiaryConfirmModal}
                title={`Beneficiary Added`}
                description={`Beneficiary successfully added.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleBeneficiaryConfirmModalVisibility}
            />
        );

        return modal;
    };

    return (
        <section className="flex w-full flex-col gap-[24px]">
            {renderConfirmModal()}
            <BeneficiaryModal
                isOpen={addBeneficiaryModalOpen}
                currencyCode={currencyCode}
                handleModalVisibility={handleBeneficiaryModalVisibility}
                handleConfirmModalVisibility={
                    handleBeneficiaryConfirmModalVisibility
                }
            />
            {!isConfirmation ? (
                <>
                    {" "}
                    <div className="flex h-auto flex-col gap-[6px]">
                        <p className="m-0 text-[14px] font-medium text-[#414651] dark:text-[#fff]">
                            Paying with
                        </p>
                        <AccountSwitcher
                            id={id}
                            currencyCode={currencyCode}
                            balance={balance}
                            network={network ?? ""}
                        />
                    </div>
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
                                currencyCode={currencyCode}
                                onChange={singlePayoutForm.handleChange}
                                handleBeneficiaryChange={
                                    handleBeneficiaryChange
                                }
                                handleBeneficiaryModalVisibility={
                                    handleBeneficiaryModalVisibility
                                }
                                hint={singlePayoutForm?.errors?.beneficiary}
                                error={
                                    singlePayoutForm?.errors?.beneficiary
                                        ?.length
                                        ? singlePayoutForm?.errors?.beneficiary
                                              ?.length > 0
                                        : false
                                }
                            />
                        </div>
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Amount
                                <span className="text-red-500">*</span>
                            </Label>

                            <AmountInputField
                                name={`amount`}
                                value={singlePayoutForm.values.amount}
                                className="!h-[40px]"
                                onValueChange={async value => {
                                    await singlePayoutForm.setFieldValue(
                                        `amount`,
                                        value,
                                    );
                                }}
                                hint={singlePayoutForm?.errors?.amount}
                                error={
                                    singlePayoutForm?.errors?.amount?.length
                                        ? singlePayoutForm?.errors?.amount
                                              ?.length > 0
                                        : false
                                }
                                prefix={symbol}
                            />

                            {fee.length > 0 && (
                                <p
                                    className={`m-0 text-[14px] text-[#717680] dark:text-white ${singlePayoutForm?.errors?.amount && "mt-2"}`}
                                >
                                    Fee:{" "}
                                    <span className="font-bold">
                                        {symbol}
                                        {fee}
                                    </span>
                                </p>
                            )}
                        </div>
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Invoice
                            </Label>

                            <FileInput
                                name={`invoice`}
                                setFieldValue={singlePayoutForm.setFieldValue}
                                file={singlePayoutForm.values.invoice}
                                documentType={
                                    singlePayoutForm.values.invoice?.name
                                }
                                error={
                                    singlePayoutForm?.errors?.invoice?.length
                                        ? singlePayoutForm?.errors?.invoice
                                              ?.length > 0
                                        : false
                                }
                                hint={singlePayoutForm?.errors?.invoice}
                            />
                        </div>
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Remark
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="remarks"
                                value={singlePayoutForm.values.remarks}
                                onChange={singlePayoutForm.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    singlePayoutForm?.errors?.remarks?.length
                                        ? singlePayoutForm?.errors?.remarks
                                              ?.length > 0
                                        : false
                                }
                                hint={singlePayoutForm?.errors?.remarks}
                            />
                        </div>
                        <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                            <Button
                                variant="ghost"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:border-[#0C0E12] dark:bg-[#0C0E12] dark:text-white"
                                type="button"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                className="flex h-[55px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                disabled={
                                    !singlePayoutForm.dirty ||
                                    cryptoFeeLoading ||
                                    Object.values(singlePayoutForm.errors)
                                        .length > 0
                                }
                                onClick={proceedToNextPage}
                            >
                                {cryptoFeeLoading ? <Spinner /> : "Continue"}
                            </Button>
                        </div>
                    </div>
                </>
            ) : (
                <PayoutConfirmation
                    account_id={id}
                    amount={singlePayoutForm.values.amount}
                    narration={singlePayoutForm.values.remarks}
                    invoice={singlePayoutForm.values.invoice}
                    balance={balance}
                    currencyCode={currencyCode}
                    beneficiaryDetails={beneficiary}
                    handlePayoutConfirmation={handlePayoutConfirmation}
                    fee={fee}
                />
            )}
        </section>
    );
};

export default SinglePayout;
