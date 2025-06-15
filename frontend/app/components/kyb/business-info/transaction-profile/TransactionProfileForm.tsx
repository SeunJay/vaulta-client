import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hook";
import { updateBusinessInfoActiveTab, updateKybEditMode } from "@/redux/kyb/kybSlice";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import MultiSelect from "@/components/form/input/MultiSelect";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import useTransactionProfileController from "./useTransactionProfileController";
import {
    sourceOfFunds,
    transactionCurrencies,
    TransactionNumberOptions,
    TransactionsAmountOptions,
} from "@/constants";
import { Textarea } from "@/components/ui/textarea";

const TransactionProfileForm = () => {
    const dispatch = useAppDispatch();
    const [confirmModal, setConfirmModal] = useState(false);
    const [selectedMultiCountry, setSelectedMultiCountry] = useState<string[]>(
        [],
    );

    const { loading, isSuccessful, transactionProfileValues } =
        useTransactionProfileController();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const handleMultiSelectedCountry = (countryList: string[]) => {
        setSelectedMultiCountry(countryList);
    };

    useEffect(() => {
        if (isSuccessful) {
            setConfirmModal(true);
            transactionProfileValues.resetForm();
            dispatch(updateKybEditMode(false));
            dispatch(updateBusinessInfoActiveTab("entity-address"));
        }
    }, [isSuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Transaction Profile`}
                description={`Transaction profile submitted successfully`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="mt-[-25px] w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
            {renderConfirmModal()}

            <form
                className="mt-4 h-auto w-full"
                onSubmit={transactionProfileValues.handleSubmit}
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Expected Annual Turnover
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="expected_annual_turnover"
                                options={TransactionsAmountOptions}
                                handleSelected={() => {}}
                                selected={
                                    transactionProfileValues.values
                                        .expected_annual_turnover
                                }
                                onChange={transactionProfileValues.handleChange}
                                error={
                                    transactionProfileValues?.errors
                                        ?.expected_annual_turnover?.length
                                        ? transactionProfileValues?.errors
                                              ?.expected_annual_turnover
                                              ?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.expected_annual_turnover
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Expected Monthly Turnover
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="expected_monthly_turnover"
                                options={TransactionsAmountOptions}
                                handleSelected={() => {}}
                                selected={
                                    transactionProfileValues.values
                                        .expected_monthly_turnover
                                }
                                onChange={transactionProfileValues.handleChange}
                                error={
                                    transactionProfileValues?.errors
                                        ?.expected_monthly_turnover?.length
                                        ? transactionProfileValues?.errors
                                              ?.expected_monthly_turnover
                                              ?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.expected_monthly_turnover
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[1px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Number Of Monthly Transactions
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="number_of_monthly_transaction"
                                options={TransactionNumberOptions}
                                handleSelected={() => {}}
                                selected={
                                    transactionProfileValues.values
                                        .number_of_monthly_transaction
                                }
                                onChange={transactionProfileValues.handleChange}
                                error={
                                    transactionProfileValues?.errors
                                        ?.number_of_monthly_transaction?.length
                                        ? transactionProfileValues?.errors
                                              ?.number_of_monthly_transaction
                                              ?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.number_of_monthly_transaction
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[1px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Expected Transaction Currencies
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <MultiSelect
                                name="expected_transaction_currencies"
                                options={transactionCurrencies}
                                defaultSelected={
                                    transactionProfileValues.values
                                        .expected_transaction_currencies
                                }
                                onChange={transactionProfileValues.handleChange}
                                error={
                                    transactionProfileValues?.errors
                                        ?.expected_transaction_currencies
                                        ?.length
                                        ? transactionProfileValues?.errors
                                              ?.expected_transaction_currencies
                                              ?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.expected_transaction_currencies
                                }
                            />
                        </div>
                    </div>

                    <div className="m-0 flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Purpose of Account
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Textarea
                                name="purpose_of_account"
                                value={
                                    transactionProfileValues.values
                                        .purpose_of_account
                                }
                                onChange={transactionProfileValues.handleChange}
                                onBlur={transactionProfileValues.handleBlur}
                                error={
                                    transactionProfileValues?.errors
                                        ?.purpose_of_account?.length
                                        ? transactionProfileValues?.errors
                                              ?.purpose_of_account?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.purpose_of_account
                                }
                                placeholder=""
                            />
                        </div>
                    </div>

                    <div className="m-0 flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Source of Fund
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="source_of_fund"
                                options={sourceOfFunds}
                                handleSelected={() => {}}
                                selected={
                                    transactionProfileValues.values
                                        .source_of_fund
                                }
                                onChange={transactionProfileValues.handleChange}
                                error={
                                    transactionProfileValues?.errors
                                        ?.source_of_fund?.length
                                        ? transactionProfileValues?.errors
                                              ?.source_of_fund?.length > 0
                                        : false
                                }
                                hint={
                                    transactionProfileValues?.errors
                                        ?.source_of_fund
                                }
                            />
                        </div>
                    </div>

                    <div className="mx-auto mt-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
                        <Button
                            variant="ghost"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                            type="button"
                            onClick={() => dispatch(updateKybEditMode(false))}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={"primary"}
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                            disabled={
                                !transactionProfileValues.dirty ||
                                Object.values(transactionProfileValues.errors)
                                    .length > 0 ||
                                loading
                            }
                        >
                            {loading ? "loading..." : "Submit"}
                        </Button>
                    </div>
                </div>
            </form>
        </div>
    );
};

export default TransactionProfileForm;
