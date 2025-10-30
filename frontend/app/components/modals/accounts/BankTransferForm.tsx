import React, { useEffect, useState } from "react";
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
import { useFetchFeesQuery } from "@/apiSlices/fees/feesAPISlice";
import formatCash from "@/lib/formatCash";
import InfoIcon from "@/components/svg_components/InfoIcon";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";
import { Spinner } from "@/components/ui/Spinner";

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

const cryptoCurrencies = ["USDT", "USDC"];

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
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const canDoDeposit =
        currencyDetails[currencyCode]?.transactions?.allow_deposit;

    const [fee, setFee] = useState("");
    const [totalAmount, setTotalAmount] = useState("");
    const symbol = currencyNameToSymbol[currencyCode] || "";

    const fields = currencyFields[currencyCode]?.(data) ?? [];
    const skeletonHeight =
        skeletonHeights[currencyCode] ?? skeletonHeights.default;

    const country = currencyDetails[currencyCode]?.countries[0].code || "";
    const payment_method =
        currencyDetails[currencyCode]?.payment_methods[0].toLowerCase() || "";

    const { data: feesResponse } = useFetchFeesQuery(
        {
            currency: currencyCode,
            transaction_type: "account-funding",
            amount: currencyDetails[currencyCode]?.has_minor
                ? parseFloat(formik.values.amount) * 100
                : parseFloat(formik.values.amount),
            country,
            momo_provider: "",
            payment_method,
        },
        {
            skip: formik.values.amount == "",
        },
    );

    useEffect(() => {
        if (!feesResponse) return;

        if (!formik.values.amount) return setFee("");

        const toCredit = currencyDetails[feesResponse.data.currency]?.has_minor
            ? feesResponse.data.to_credit / 100
            : feesResponse.data.to_credit;

        const fee = feesResponse?.data.fee || 0;

        const formattedFee = currencyDetails[currencyCode]?.has_minor
            ? (formatCash("", fee / 100, true, 2) as string)
            : (formatCash("", fee, true, 2) as string);

        setFee(formattedFee);

        const formattedAmount = formatCash("", toCredit, true, 2) as string;
        setTotalAmount(formattedAmount);
    }, [feesResponse, formik.values.amount]);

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
        <section className="h:auto no-scrollbar mt-[20px] flex h-[200px] w-full flex-col gap-[20px] overflow-y-auto md:h-auto">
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

            {fee && (
                <div className="flex flex-col gap-[8px]">
                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                            <InfoIcon
                                strokeColor="#D5D7DA"
                                width="14"
                                height="14"
                            />
                            <span className="text-[12px] text-[#535862] dark:text-white">
                                Fee
                            </span>
                        </div>

                        <span className="text-[12px] font-medium text-[#181D27] dark:text-white">
                            {symbol}
                            {fee}
                        </span>
                    </div>

                    <div className="flex items-center justify-between">
                        <div className="flex items-center gap-1">
                            <span className="text-[12px] text-[#535862] dark:text-white">
                                Total Deposit
                            </span>
                        </div>

                        <span className="text-[12px] font-medium text-[#181D27] dark:text-white">
                            {symbol}
                            {totalAmount}
                        </span>
                    </div>
                </div>
            )}

            <div className="mx-auto mt-[12px] flex h-[90px] w-full flex-col-reverse items-center justify-between gap-4 md:h-auto md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] dark:border-[#0C0E12] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:bg-[#0C0E12] dark:text-white"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>

                <Button
                    type="button"
                    variant="primary"
                    disabled={
                        !canDoDeposit ||
                        !formik.dirty ||
                        Object.values(formik.errors).length > 0
                    }
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] px-[10px] py-[5px] font-medium text-[#fff] md:h-[42px]"
                    onClick={() => handleCreateDeposit()}
                >
                    {isCreatingDeposit ? <Spinner /> : "Create"}
                </Button>
            </div>
        </section>
    );
};

export default BankTransferForm;
