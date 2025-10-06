import React, { useEffect } from "react";
import { FormikProps } from "formik";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import { FormattedAccountResponse } from "@/apiSlices/accounts/accountsAPI.types";
import { currencyFields, skeletonHeights } from "./currencyFields";
import AmountInputField from "@/components/form/input/AmountInputField";
import { currencyNameToSymbol } from "@/constants/currencyMaps";

interface BaseFormikValues {
    amount: string;
}

interface Props<T extends BaseFormikValues> {
    id: string;
    currencyCode: string;
    data: FormattedAccountResponse | undefined;
    isFetching: boolean;
    hasVirtualAccount: boolean;
    handleModalVisibility: (status: boolean) => void;
    isCreatingDeposit: boolean;
    formik: FormikProps<T>;
    handleCreateDeposit: () => Promise<void>;
}

const BankTransferForm = <T extends BaseFormikValues>({
    id,
    currencyCode,
    handleModalVisibility,
    data,
    isFetching,
    isCreatingDeposit,
    hasVirtualAccount,
    formik,
    handleCreateDeposit,
}: Props<T>) => {
    const symbol = currencyNameToSymbol[currencyCode] || "";

    const fields = currencyFields[currencyCode]?.(data) ?? [];
    const skeletonHeight =
        skeletonHeights[currencyCode] ?? skeletonHeights.default;

    const renderInfoCard = () => {
        if (!hasVirtualAccount) {
            return isFetching && data === undefined ? (
                <Skeleton className={`w-full ${skeletonHeight}`} />
            ) : null;
        }

        if (isFetching && data === undefined) {
            return <Skeleton className={`w-full ${skeletonHeight}`} />;
        }

        if (fields.length === 0) return null;

        const heading =
            currencyCode === "USDC" || currencyCode === "USDT"
                ? "Wallet Information"
                : "Account Information";

        return (
            <InfoSummaryCard heading={heading}>
                {fields.map((f, idx) => (
                    <InfoSummary
                        key={idx}
                        heading={f.heading}
                        value={f.value}
                        isCopy={f.isCopy}
                    />
                ))}
            </InfoSummaryCard>
        );
    };

    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            {renderInfoCard()}

            <div className="flex w-full flex-col gap-[7px]">
                <Label className="mb-[px] text-[13px] text-[#414651]">
                    Amount
                </Label>

                <AmountInputField
                    name={`amount`}
                    value={formik.values.amount}
                    className="!h-[40px]"
                    onValueChange={async value => {
                        await formik.setFieldValue(`amount`, value);
                    }}
                    prefix={symbol}
                />
            </div>

            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>
                {hasVirtualAccount ? (
                    <Button
                        type="button"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] px-[10px] py-[5px] font-medium text-[#fff] md:h-[42px]"
                        onClick={() => handleModalVisibility(false)}
                    >
                        Done
                    </Button>
                ) : (
                    <Button
                        type="button"
                        variant="primary"
                        disabled={
                            !formik.dirty ||
                            Object.values(formik.errors).length > 0
                        }
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] px-[10px] py-[5px] font-medium text-[#fff] md:h-[42px]"
                        onClick={() => handleCreateDeposit()}
                    >
                        {isCreatingDeposit ? "loading..." : "Create"}
                    </Button>
                )}
            </div>
        </section>
    );
};

export default BankTransferForm;
