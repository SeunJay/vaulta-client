import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import CustomBaseModal from "../CustomBaseModal";
import CloseIcon from "@/components/svg_components/CloseIcon";
import useAddPayoutController from "./useAddPayout";
import BeneficiaryDropdown from "@/components/accounts/_partial/BeneficiaryDropdown";
import useFetchAllBeneficiaries from "@/hooks/beneficiaries/useFetchAllBeneficiaries";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getDestinationAcct } from "@/redux/fx/fxSlice";
import FileInput from "@/components/form/input/FileInput";
import Input from "@/components/form/input/InputField";
import AmountInputField from "@/components/form/input/AmountInputField";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import formatCash from "@/lib/formatCash";
import {
    editPayoutBeneficiary,
    updatePayoutBeneficiary,
} from "@/redux/payout/payoutSlice";
import useUpdatePayoutController from "./useUpdatePayout";

interface Props {
    isOpen: boolean;
    isDisabled?: boolean;
    id: string;
    currencyCode: string;
    balance: number;
    handleModalVisibility: (status: boolean) => void;
    handleBeneficiaryModalVisibility: (status: boolean) => void;
}

const cryptoCurrencies = ["USDT", "USDC"];

const UpdatePayoutModal = ({
    id,
    isOpen,
    currencyCode,
    handleModalVisibility,
    handleBeneficiaryModalVisibility,
    balance,
}: Props) => {
    console.log(id, " id");
    const dispatch = useAppDispatch();
    const symbol = currencyNameToSymbol[currencyCode] || "";
    const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const { network } = useAppSelector(getDestinationAcct);
    let { beneficiaries } = useFetchAllBeneficiaries();

    const { updatePayoutForm } = useUpdatePayoutController({
        balance,
        id,
    });

    useEffect(() => {
        if (id) setSelectedBeneficiary(id);
    }, [id]);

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
        updatePayoutForm.setFieldValue("beneficiary", beneficiary);
    };

    const handleUpdate = () => {
        const beneficiaryInfo = beneficiaries.find(b => b.customId === id);
        if (!beneficiaryInfo) return;

        const currencySign = currencyNameToSymbol[beneficiaryInfo.currency];

        const bulkPayoutBeneficiary = {
            id: beneficiaryInfo.id,
            customId: beneficiaryInfo.customId,
            name: `${beneficiaryInfo.account_name.split("*")[0].trim()}*${beneficiaryInfo.account_number}*${beneficiaryInfo.bank_name}`,
            payment_method: beneficiaryInfo.payment_method,
            routing_number: beneficiaryInfo.routing_number || "-",
            amount: parseFloat(updatePayoutForm.values.amount || "0"),
            formattedAmount: `${formatCash(currencySign, parseFloat(updatePayoutForm.values.amount || "0"))}`,
            currency: beneficiaryInfo.currency,
            remarks: updatePayoutForm.values.remarks,
            invoice: updatePayoutForm.values.invoice || null,
            backgroundColor: "",
        };

        dispatch(editPayoutBeneficiary({ ...bulkPayoutBeneficiary }));
        handleModalVisibility(false);
        updatePayoutForm.resetForm();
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
                        Edit Payout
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
                        selectedBeneficiary={
                            updatePayoutForm.values.beneficiary
                        }
                        beneficiaries={beneficiaries}
                        currencyCode={currencyCode}
                        onChange={updatePayoutForm.handleChange}
                        handleBeneficiaryChange={handleBeneficiaryChange}
                        beneficiaryFormik={updatePayoutForm}
                        handleBeneficiaryModalVisibility={
                            handleBeneficiaryModalVisibility
                        }
                        hint={
                            selectedBeneficiary === ""
                                ? updatePayoutForm?.errors?.beneficiary
                                : ""
                        }
                        error={
                            updatePayoutForm?.errors?.beneficiary?.length
                                ? updatePayoutForm?.errors?.beneficiary
                                      ?.length > 0
                                : false
                        }
                        isDisabled
                    />
                </div>

                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Amount
                        <span className="text-red-500">*</span>
                    </Label>

                    <AmountInputField
                        name={`amount`}
                        value={updatePayoutForm.values.amount}
                        className="!h-[40px]"
                        onValueChange={async value => {
                            await updatePayoutForm.setFieldValue(
                                `amount`,
                                value,
                            );
                        }}
                        hint={updatePayoutForm?.errors?.amount}
                        error={
                            updatePayoutForm?.errors?.amount?.length
                                ? updatePayoutForm?.errors?.amount?.length > 0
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
                        value={updatePayoutForm.values.remarks}
                        onChange={updatePayoutForm.handleChange}
                        placeholder=""
                        type="type"
                        error={
                            updatePayoutForm?.errors?.remarks?.length
                                ? updatePayoutForm?.errors?.remarks?.length > 0
                                : false
                        }
                        hint={updatePayoutForm?.errors?.remarks}
                    />
                </div>

                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[13px] text-[#414651]">
                        Invoice
                    </Label>

                    <FileInput
                        name={`invoice`}
                        setFieldValue={updatePayoutForm.setFieldValue}
                        file={updatePayoutForm.values.invoice}
                        documentType={updatePayoutForm.values.invoice?.name}
                        error={
                            updatePayoutForm?.errors?.invoice?.length
                                ? updatePayoutForm?.errors?.invoice?.length > 0
                                : false
                        }
                        hint={updatePayoutForm?.errors?.invoice}
                    />
                </div>
            </div>

            <div className="mx-auto mt-[30px] mb-[10px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:mb-0 md:flex-row md:gap-3">
                <Button
                    type="button"
                    variant="primary"
                    className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={
                        !updatePayoutForm.dirty ||
                        Object.values(updatePayoutForm.errors).length > 0
                    }
                    onClick={handleUpdate}
                >
                    Save
                </Button>
            </div>
        </CustomBaseModal>
    );
};

export default UpdatePayoutModal;
