import React, { useMemo, useState } from "react";
import AccountSwitcher from "./_partial/AccountSwitcher";
import useSinglePayoutController from "./_partial/useSinglePayoutController";
import AmountInputField from "../form/input/AmountInputField";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import FileInput from "../form/input/FileInput";
import BeneficiaryDropdown, {
    Beneficiary,
} from "../accounts/_partial/BeneficiaryDropdown";
import PayoutConfirmation from "./_partial/PayoutConfirmation";
import BeneficiaryModal from "../modals/payouts/BeneficiaryModal";
import { hexColors } from "@/constants";
import { useFetchBeneficiariesQuery } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";

let rawBeneficiaries = [
    {
        id: "1",
        name: "Tunde Dada",
        country: "USD",
        bank: "Zenith Bank",
        accountNumber: "0694875423",
        backgroundColor: "",
    },
    {
        id: "2",
        name: "Kayode Ajayi",
        country: "USD",
        bank: "Access Bank",
        accountNumber: "0694875423",
        backgroundColor: "",
    },
    {
        id: "3",
        name: "Chidinma Faith",
        country: "USD",
        bank: "Zenith Bank",
        accountNumber: "0694875423",
        backgroundColor: "",
    },
    {
        id: "4",
        name: "Chidinma Faith",
        country: "USD",
        bank: "Zenith Bank",
        accountNumber: "0694875423",
        backgroundColor: "",
    },
    {
        id: "5",
        name: "Chidinma Faith",
        country: "USD",
        bank: "Zenith Bank",
        accountNumber: "0694875423",
        backgroundColor: "",
    },
];

const assignBackgroundColors = (beneficiaries: Beneficiary[]): Beneficiary[] =>
    beneficiaries.map((b, i) => ({
        ...b,
        backgroundColor: hexColors[i % hexColors.length],
    }));

const SinglePayout = () => {
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);
    const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
    const [isConfirmation, setIsPayoutConfirmation] = useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id } = activeAccount;
    const symbol = currencyNameToSymbol[currencyCode] || "";

    const { data: beneficiariesResponse } = useFetchBeneficiariesQuery(null);

    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const { singlePayoutForm } = useSinglePayoutController({
        balance: Number(balance),
    });

    const beneficiaries = useMemo(
        () => assignBackgroundColors(rawBeneficiaries),
        [],
    );

    const handleBeneficiaryChange = (beneficiary: string) => {
        setSelectedBeneficiary(beneficiary);
    };

    const handlePayoutConfirmation = (status: boolean) => {
        setIsPayoutConfirmation(status);
    };

    const handleBeneficiaryModalVisibility = (status: boolean) =>
        setAddBeneficiaryModalOpen(status);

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
        <section className="auto flex w-full flex-col gap-[24px]">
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
                        />
                    </div>
                    <div className="flex flex-col gap-[24px]">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Beneficiary
                                <span className="text-red-500">*</span>{" "}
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
                                <span className="text-red-500">*</span>{" "}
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

                            <span></span>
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
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                                type="button"
                            >
                                Cancel
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                disabled={
                                    !singlePayoutForm.dirty ||
                                    Object.values(singlePayoutForm.errors)
                                        .length > 0
                                }
                                onClick={() => {
                                    setIsPayoutConfirmation(true);
                                }}
                            >
                                Continue
                            </Button>
                        </div>
                    </div>
                </>
            ) : (
                <PayoutConfirmation
                    amount={singlePayoutForm.values.amount}
                    currencyCode={currencyCode}
                    handlePayoutConfirmation={handlePayoutConfirmation}
                />
            )}
        </section>
    );
};

export default SinglePayout;
