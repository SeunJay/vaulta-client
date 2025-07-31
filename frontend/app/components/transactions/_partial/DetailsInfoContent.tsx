import React from "react";
import { Skeleton } from "@/components/ui/skeleton";
import { FormattedTransactionResponse } from "@/apiSlices/transactions/transactionsAPI.types";
import {
    transactionDotClassMap,
    transactionStatusClassMap,
} from "@/components/dashboard/_partial";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import ArrowDownLeftIcon from "@/components/svg_components/ArrowDownLeftIcon";
import ArrowUpRightIcon from "@/components/svg_components/ArrowUpRightIcon";

interface Props {
    isFetching: boolean;
    transaction: FormattedTransactionResponse | undefined;
}

const cryptoCurrencies = ["USDT", "USDC"];

const DetailsInfoContent = ({ isFetching, transaction }: Props) => {
    const transactionType = transaction?.data.transaction_type || "";
    const isFunding = transactionType.toLowerCase().includes("funding");

    return (
        <section className="flex w-full flex-col gap-[24px]">
            {isFetching || transaction === undefined ? (
                <Skeleton className="!h-[88px] w-full md:w-[446px]" />
            ) : (
                <div className="h-[88px] w-full rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px] md:w-[446px] dark:border-[#45464b]">
                    <div className="flex h-full flex-col gap-[0px]">
                        <div className="flex justify-between">
                            <div className="flex gap-2.5">
                                <div className="flex h-[42px] w-[42px] items-center justify-center rounded-full border-2 border-[#bfead6]">
                                    <div className="flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 border-[#49ce92]">
                                        {isFunding ? (
                                            <ArrowDownLeftIcon />
                                        ) : (
                                            <ArrowUpRightIcon />
                                        )}
                                    </div>
                                </div>

                                <div className="flex flex-col gap-[2px]">
                                    <h2 className="m-0 text-[14px] font-normal text-[#181D27] dark:text-white">
                                        Transfer
                                        {transaction.data.to_account_name
                                            ? ` to ${transaction.data.to_account_name}`
                                            : ""}
                                    </h2>

                                    <div className="flex flex-col gap-[4px]">
                                        <p className="m-0 text-[24px] font-bold text-[#181D27] dark:text-white">
                                            {transaction.data.total_debited}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div
                                className={`flex h-[24px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-0.5 text-center text-[13px] capitalize ${transactionStatusClassMap[transaction.status]}`}
                            >
                                <span
                                    className={`h-[7px] w-[7px] rounded-full ${transactionDotClassMap[transaction.status]}`}
                                ></span>
                                {transaction.status}
                            </div>
                        </div>
                    </div>
                </div>
            )}

            <div className="flex h-auto w-full flex-col gap-[24px] md:flex-row">
                <div className="h-auto w-full md:w-[50%]">
                    {isFetching || transaction === undefined ? (
                        <Skeleton className="h-[150px] w-full" />
                    ) : (
                        <InfoSummaryCard heading="Transaction Information">
                            <InfoSummary
                                heading="Reference"
                                value={transaction.data.reference}
                                isCopy
                            />
                            <InfoSummary
                                heading={`Total ${transaction.data.mode === "credit" ? "Credited" : "Debited"}`}
                                value={transaction.data.total_debited}
                            />
                            <InfoSummary
                                heading="Created at"
                                value={`${transaction.data.created_at.split("*")[0]}, ${transaction.data.created_at.split("*")[1]}`}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Completed at"
                                value={`${transaction.data.completed_at.split("*")[0]}, ${transaction.data.completed_at.split("*")[1]}`}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Fees"
                                value={transaction.data.fee}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Transaction Type"
                                value={transaction.data.transaction_type}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Payment Method"
                                value={transaction.data.payment_method}
                                isLengthy={false}
                            />
                            <InfoSummary
                                heading="Remarks"
                                value={transaction.data.narration}
                                isLengthy={false}
                            />
                        </InfoSummaryCard>
                    )}
                </div>

                <div className="flex h-auto w-full flex-col gap-[24px] md:w-[50%]">
                    <div className="h-auto w-full">
                        {isFetching || transaction === undefined ? (
                            <Skeleton className="h-[100px] w-full" />
                        ) : (
                            <InfoSummaryCard heading="Sender Information">
                                {transactionType.toLowerCase() === "payout" && (
                                    <>
                                        {cryptoCurrencies.includes(
                                            transaction.data.from_currency,
                                        ) ? (
                                            <>
                                                <InfoSummary
                                                    heading="Asset"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Network"
                                                    value={
                                                        transaction.data
                                                            ?.from_network || ""
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Wallet Address"
                                                    value={
                                                        transaction.data
                                                            ?.from_address || ""
                                                    }
                                                    isCopy
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <InfoSummary
                                                    heading="Account Used"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Account Name"
                                                    value={
                                                        transaction.data
                                                            .from_account_name
                                                    }
                                                    isLengthy={false}
                                                />
                                                <InfoSummary
                                                    heading="Account Number"
                                                    value={
                                                        transaction.data
                                                            .from_account_number
                                                    }
                                                    isLengthy={false}
                                                    isCopy
                                                />
                                                <InfoSummary
                                                    heading="Bank Name"
                                                    value={
                                                        transaction.data
                                                            .from_bank_name
                                                    }
                                                    isLengthy={false}
                                                />
                                            </>
                                        )}
                                    </>
                                )}

                                {transactionType
                                    .toLowerCase()
                                    .includes("fund") && (
                                    <>
                                        {cryptoCurrencies.includes(
                                            transaction.data.from_currency,
                                        ) ? (
                                            <>
                                                <InfoSummary
                                                    heading="Asset"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Network"
                                                    value={
                                                        transaction.data
                                                            ?.from_network || ""
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Wallet Address"
                                                    value={
                                                        transaction.data
                                                            ?.from_address || ""
                                                    }
                                                    isCopy
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <InfoSummary
                                                    heading="Account Used"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Account Name"
                                                    value={
                                                        transaction.data
                                                            .from_account_name
                                                    }
                                                    isLengthy={false}
                                                />
                                                <InfoSummary
                                                    heading="Account Number"
                                                    value={
                                                        transaction.data
                                                            .from_account_number
                                                    }
                                                    isLengthy={false}
                                                    isCopy
                                                />
                                                <InfoSummary
                                                    heading="Bank Name"
                                                    value={
                                                        transaction.data
                                                            .from_bank_name
                                                    }
                                                    isLengthy={false}
                                                />
                                            </>
                                        )}
                                    </>
                                )}

                                {transactionType.toLowerCase() ===
                                    "currency swap" && (
                                    <>
                                        {cryptoCurrencies.includes(
                                            transaction.data.from_currency,
                                        ) ? (
                                            <>
                                                <InfoSummary
                                                    heading="Asset"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Network"
                                                    value={
                                                        transaction.data
                                                            ?.from_network || ""
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Wallet Address"
                                                    value={
                                                        transaction.data
                                                            ?.from_address || ""
                                                    }
                                                    isCopy
                                                />
                                            </>
                                        ) : (
                                            <>
                                                <InfoSummary
                                                    heading="Account Used"
                                                    value={
                                                        transaction.data
                                                            .from_currency
                                                    }
                                                />
                                                <InfoSummary
                                                    heading="Account Name"
                                                    value={
                                                        transaction.data
                                                            .from_account_name
                                                    }
                                                    isLengthy={false}
                                                />
                                                <InfoSummary
                                                    heading="Account Number"
                                                    value={
                                                        transaction.data
                                                            .from_account_number
                                                    }
                                                    isLengthy={false}
                                                    isCopy
                                                />
                                                <InfoSummary
                                                    heading="Bank Name"
                                                    value={
                                                        transaction.data
                                                            .from_bank_name
                                                    }
                                                    isLengthy={false}
                                                />
                                            </>
                                        )}
                                    </>
                                )}
                            </InfoSummaryCard>
                        )}
                    </div>

                    <div className="h-auto w-full">
                        {isFetching || transaction === undefined ? (
                            <Skeleton className="h-[200px] w-full" />
                        ) : (
                            <>
                                {transactionType.toLowerCase() !==
                                    "account fund" && (
                                    <InfoSummaryCard heading="Beneficiary Information">
                                        {transactionType.toLowerCase() ===
                                            "payout" && (
                                            <>
                                                {cryptoCurrencies.includes(
                                                    transaction.data
                                                        .to_currency,
                                                ) ? (
                                                    <>
                                                        {" "}
                                                        <InfoSummary
                                                            heading="Asset"
                                                            value={
                                                                transaction.data
                                                                    .to_currency
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Network"
                                                            value={
                                                                transaction.data
                                                                    ?.to_network ||
                                                                ""
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Wallet Address"
                                                            value={
                                                                transaction.data
                                                                    ?.to_address ||
                                                                ""
                                                            }
                                                            isCopy
                                                        />
                                                        <InfoSummary
                                                            heading="Hash URL"
                                                            value={
                                                                transaction.data
                                                                    ?.hash_url ||
                                                                ""
                                                            }
                                                            isLengthy={false}
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <InfoSummary
                                                            heading="Name"
                                                            value={
                                                                transaction.data
                                                                    .to_account_name ||
                                                                ""
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Account Name"
                                                            value={
                                                                transaction.data
                                                                    ?.to_account_name ||
                                                                ""
                                                            }
                                                            isCopy
                                                        />
                                                        <InfoSummary
                                                            heading="Account Number"
                                                            value={
                                                                transaction.data
                                                                    ?.to_account_number ||
                                                                ""
                                                            }
                                                            isCopy
                                                        />
                                                        <InfoSummary
                                                            heading="Bank Name"
                                                            value={
                                                                transaction.data
                                                                    ?.to_bank_name ||
                                                                ""
                                                            }
                                                            isLengthy={false}
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}

                                        {transactionType.toLowerCase() ===
                                            "wallet fund" && (
                                            <>
                                                {cryptoCurrencies.includes(
                                                    transaction.data
                                                        .to_currency,
                                                ) ? (
                                                    <>
                                                        <InfoSummary
                                                            heading="Asset"
                                                            value={
                                                                transaction.data
                                                                    .to_currency
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Network"
                                                            value={
                                                                transaction.data
                                                                    ?.to_network ||
                                                                ""
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Wallet Address"
                                                            value={
                                                                transaction.data
                                                                    ?.to_address ||
                                                                ""
                                                            }
                                                            isCopy
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <InfoSummary
                                                            heading="Account Name"
                                                            value={
                                                                transaction.data
                                                                    .to_account_name
                                                            }
                                                            isLengthy={false}
                                                        />
                                                        <InfoSummary
                                                            heading="Account Number"
                                                            value={
                                                                transaction.data
                                                                    .to_account_number
                                                            }
                                                            isLengthy={false}
                                                            isCopy
                                                        />
                                                        <InfoSummary
                                                            heading="Bank Name"
                                                            value={
                                                                transaction.data
                                                                    .to_bank_name
                                                            }
                                                            isLengthy={false}
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}

                                        {transactionType.toLowerCase() ===
                                            "currency swap" && (
                                            <>
                                                {cryptoCurrencies.includes(
                                                    transaction.data
                                                        .to_currency,
                                                ) ? (
                                                    <>
                                                        <InfoSummary
                                                            heading="Asset"
                                                            value={
                                                                transaction.data
                                                                    .to_currency
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Network"
                                                            value={
                                                                transaction.data
                                                                    ?.to_network ||
                                                                ""
                                                            }
                                                        />
                                                        <InfoSummary
                                                            heading="Wallet Address"
                                                            value={
                                                                transaction.data
                                                                    ?.to_address ||
                                                                ""
                                                            }
                                                            isCopy
                                                        />
                                                    </>
                                                ) : (
                                                    <>
                                                        <InfoSummary
                                                            heading="Account Name"
                                                            value={
                                                                transaction.data
                                                                    .to_account_name
                                                            }
                                                            isLengthy={false}
                                                        />
                                                        <InfoSummary
                                                            heading="Account Number"
                                                            value={
                                                                transaction.data
                                                                    .to_account_number
                                                            }
                                                            isLengthy={false}
                                                            isCopy
                                                        />
                                                        <InfoSummary
                                                            heading="Bank Name"
                                                            value={
                                                                transaction.data
                                                                    .to_bank_name
                                                            }
                                                            isLengthy={false}
                                                        />
                                                    </>
                                                )}
                                            </>
                                        )}
                                    </InfoSummaryCard>
                                )}
                            </>
                        )}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default DetailsInfoContent;
