"use client";
import React, { useMemo, useState } from "react";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import { useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { useFetchBeneficiariesQuery } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import useInstantFXController from "@/hooks/fx-transfers/useInstantFXController";
import BeneficiaryDropdown from "@/components/accounts/_partial/BeneficiaryDropdown";
import FileInput from "@/components/form/input/FileInput";
import { useRouter } from "next/navigation";
import BeneficiaryModal from "@/components/modals/payouts/BeneficiaryModal";

const FXBeneficiaryDetails = () => {
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const [selectedBeneficiary, setSelectedBeneficiary] = useState("");
    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id, network } = activeAccount;
    const symbol = currencyNameToSymbol[currencyCode] || "";

    const router = useRouter();

    const { data: beneficiariesResponse } = useFetchBeneficiariesQuery(null);
    const { instantFXForm } = useInstantFXController();

    const beneficiaries = useMemo(() => {
        if (!beneficiariesResponse) return [];

        return beneficiariesResponse.beneficiaries.filter(
            beneficiary =>
                beneficiary.currency.toLowerCase() ===
                currencyCode.toLowerCase(),
        );
    }, [beneficiariesResponse, currencyCode]);

    const handleBeneficiaryChange = (beneficiary: string) => {
        setSelectedBeneficiary(beneficiary);
    };
    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const handleBeneficiaryModalVisibility = (status: boolean) =>
        setAddBeneficiaryModalOpen(status);

    return (
        <ProtectedRoute>
            <main className="scrollbar-hide mx-auto mt-[100px] mb-[32px] h-full w-[90%] overflow-auto md:w-[95%] lg:w-full xl:mt-[32px]">
                <BeneficiaryModal
                    isOpen={addBeneficiaryModalOpen}
                    currencyCode={currencyCode}
                    handleModalVisibility={handleBeneficiaryModalVisibility}
                    handleConfirmModalVisibility={
                        handleBeneficiaryConfirmModalVisibility
                    }
                />
                <div className="mx-auto flex max-w-[640px] flex-col gap-[24px] px-[24px]">
                    <h2 className="m-0 text-[16px] leading-[24px] font-medium text-[#181D27] dark:text-white">
                        Beneficiary Details
                    </h2>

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
                                onChange={instantFXForm.handleChange}
                                handleBeneficiaryChange={
                                    handleBeneficiaryChange
                                }
                                handleBeneficiaryModalVisibility={
                                    handleBeneficiaryModalVisibility
                                }
                                hint={instantFXForm?.errors?.beneficiary}
                                error={
                                    instantFXForm?.errors?.beneficiary?.length
                                        ? instantFXForm?.errors?.beneficiary
                                              ?.length > 0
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
                                documentType={
                                    instantFXForm.values.invoice?.name
                                }
                                error={
                                    instantFXForm?.errors?.invoice?.length
                                        ? instantFXForm?.errors?.invoice
                                              ?.length > 0
                                        : false
                                }
                                hint={instantFXForm?.errors?.invoice}
                            />
                        </div>
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Remark
                            </Label>

                            <Input
                                name="remarks"
                                value={instantFXForm.values.remarks}
                                onChange={instantFXForm.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    instantFXForm?.errors?.remarks?.length
                                        ? instantFXForm?.errors?.remarks
                                              ?.length > 0
                                        : false
                                }
                                hint={instantFXForm?.errors?.remarks}
                            />
                        </div>
                        <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                            <Button
                                variant="ghost"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                                type="button"
                                onClick={() => router.push("/fx-transfers")}
                            >
                                Bank
                            </Button>
                            <Button
                                type="button"
                                variant="primary"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                disabled={
                                    !instantFXForm.dirty ||
                                    Object.values(instantFXForm.errors).length >
                                        0
                                }
                                onClick={() => {}}
                            >
                                Continue
                            </Button>
                        </div>
                    </div>
                </div>
            </main>
        </ProtectedRoute>
    );
};

export default FXBeneficiaryDetails;
