import React, { useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import CustomBaseModal from "../CustomBaseModal";
import CloseIcon from "@/components/svg_components/CloseIcon";
import useAddPayoutController from "./useAddPayout";
import BeneficiaryDropdown from "@/components/accounts/_partial/BeneficiaryDropdown";
import useFetchAllBeneficiaries from "@/hooks/beneficiaries/useFetchAllBeneficiaries";
import { useAppDispatch } from "@/redux/hook";
import FileInput from "@/components/form/input/FileInput";
import Input from "@/components/form/input/InputField";
import AmountInputField from "@/components/form/input/AmountInputField";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import formatCash from "@/lib/formatCash";
import { updatePayoutBeneficiary } from "@/redux/payout/payoutSlice";

interface Props {
    isOpen: boolean;
    isDisabled?: boolean;
    currencyCode: string;
    network: string;
    balance: number;
    handleModalVisibility: (status: boolean) => void;
    handleBeneficiaryModalVisibility: (status: boolean) => void;
}

const cryptoCurrencies = ["USDT", "USDC"];

const AddPayoutModal = ({
    isOpen,
    currencyCode,
    handleModalVisibility,
    handleBeneficiaryModalVisibility,
    network,
    balance,
}: Props) => {
    const dispatch = useAppDispatch();
    const symbol = currencyNameToSymbol[currencyCode] || "";
    const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    let { beneficiaries } = useFetchAllBeneficiaries();

    const { addPayoutForm } = useAddPayoutController({
        balance,
    });

    beneficiaries = useMemo(() => {
        return cryptoCurrencies.includes(currencyCode)
            ? beneficiaries.filter(
                  beneficiary =>
                      beneficiary.currency.toLowerCase() ===
                          currencyCode.toLowerCase() &&
                      network === beneficiary.network,
              )
            : beneficiaries.filter(
                  beneficiary =>
                      beneficiary.currency.toLowerCase() ===
                      currencyCode.toLowerCase(),
              );
    }, [beneficiaries, currencyCode, network]);

    const handleBeneficiaryChange = (beneficiary: string) => {
        setSelectedBeneficiary(beneficiary);
        addPayoutForm.setFieldValue("beneficiary", beneficiary);
    };

    const handleAdd = () => {
        const beneficiaryInfo = beneficiaries.find(
            b => b.id === selectedBeneficiary,
        );
        if (!beneficiaryInfo) return;

        const currencySign = currencyNameToSymbol[beneficiaryInfo.currency];

        const bulkPayoutBeneficiary = {
            id: beneficiaryInfo.id,
            customId: beneficiaryInfo.customId,
            name: `${beneficiaryInfo.account_name.split("*")[0].trim()}*${beneficiaryInfo.account_number}*${beneficiaryInfo.bank_name}`,
            payment_method: beneficiaryInfo.payment_method,
            routing_number: beneficiaryInfo.routing_number || "-",
            amount: parseFloat(addPayoutForm.values.amount || "0"),
            formattedAmount: `${formatCash(currencySign, parseFloat(addPayoutForm.values.amount || "0"))}`,
            currency: beneficiaryInfo.currency,
            remarks: addPayoutForm.values.remarks,
            invoice: addPayoutForm.values.invoice || null,
            backgroundColor: "",
            network,
            account_number: beneficiaryInfo.account_number,
            isFromFile: false,
        };

        dispatch(
            updatePayoutBeneficiary({ beneficiary: bulkPayoutBeneficiary }),
        );
        handleModalVisibility(false);
        addPayoutForm.resetForm();
        setSelectedBeneficiary("");
    };
    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => {}}
            modalClassName="bg-[white] p-[30px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[480px] pb-[40px] p-[20px] z-[200px] rounded-[15px]"
        >
            <div className="flex items-center justify-between">
                <div className="flex flex-col gap-1">
                    <h2 className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                        Add Payout
                    </h2>
                    <p className="m-0 text-[14px] text-[#535862]">
                        Define the details of your payout
                    </p>
                </div>

                <span
                    className="cursor-pointer"
                    onClick={() => handleModalVisibility(false)}
                >
                    <CloseIcon />
                </span>
            </div>

            <div className="mt-3.5 flex w-full flex-col gap-[24px]">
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
                        onChange={addPayoutForm.handleChange}
                        handleBeneficiaryChange={handleBeneficiaryChange}
                        beneficiaryFormik={addPayoutForm}
                        handleBeneficiaryModalVisibility={
                            handleBeneficiaryModalVisibility
                        }
                        hint={
                            selectedBeneficiary === ""
                                ? addPayoutForm?.errors?.beneficiary
                                : ""
                        }
                        error={
                            addPayoutForm?.errors?.beneficiary?.length
                                ? addPayoutForm?.errors?.beneficiary?.length > 0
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
                        value={addPayoutForm.values.amount}
                        className="!h-[40px]"
                        onValueChange={async value => {
                            await addPayoutForm.setFieldValue(`amount`, value);
                        }}
                        hint={addPayoutForm?.errors?.amount}
                        error={
                            addPayoutForm?.errors?.amount?.length
                                ? addPayoutForm?.errors?.amount?.length > 0
                                : false
                        }
                        prefix={symbol}
                    />

                    <span></span>
                </div>

                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Remark
                        <span className="text-red-500">*</span>
                    </Label>

                    <Input
                        name="remarks"
                        value={addPayoutForm.values.remarks}
                        onChange={addPayoutForm.handleChange}
                        placeholder=""
                        type="type"
                        error={
                            addPayoutForm?.errors?.remarks?.length
                                ? addPayoutForm?.errors?.remarks?.length > 0
                                : false
                        }
                        hint={addPayoutForm?.errors?.remarks}
                    />
                </div>

                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Invoice
                    </Label>

                    <FileInput
                        name={`invoice`}
                        setFieldValue={addPayoutForm.setFieldValue}
                        file={addPayoutForm.values.invoice}
                        documentType={addPayoutForm.values.invoice?.name}
                        error={
                            addPayoutForm?.errors?.invoice?.length
                                ? addPayoutForm?.errors?.invoice?.length > 0
                                : false
                        }
                        hint={addPayoutForm?.errors?.invoice}
                    />
                </div>
            </div>

            <div className="mx-auto mt-[30px] mb-[10px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:mb-0 md:flex-row md:gap-3">
                <Button
                    type="button"
                    variant="primary"
                    className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={
                        !addPayoutForm.dirty ||
                        Object.values(addPayoutForm.errors).length > 0
                    }
                    onClick={handleAdd}
                >
                    Add
                </Button>
            </div>
        </CustomBaseModal>
    );
};

export default AddPayoutModal;
