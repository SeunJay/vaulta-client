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
import Link from "next/link";
import { truncateText } from "@/lib/utils";
import PreviewKybDoc from "@/components/kyb/preview-kyb-doc/PreviewKybDoc";

interface Props {
    isFetching: boolean;
    transaction: FormattedTransactionResponse | undefined;
}

const cryptoCurrencies = ["USDT", "USDC"];

const DetailsInfoContent = ({ isFetching, transaction }: Props) => {
    const transactionType = transaction?.data.transaction_type || "";
    const transactionMode = transaction?.data.mode || "";
    const transactionStatus = transaction?.data.status || "";
    const invoiceUrl = transaction?.data.invoice_url || "";
    const isCredit = transactionMode.toLowerCase() === "credit";
    const isFX =
        transactionType.toLowerCase() === "currency swap" ||
        transactionType.toLowerCase() === "instant fx";

    return (
        <section className="flex w-full flex-col gap-[24px]">
            {isFetching || transaction === undefined ? (
                <Skeleton className="!h-[88px] w-full md:w-[446px]" />
            ) : (
                <div className="h-[88px] w-full rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px] md:w-[446px] dark:border-[#45464b]">
                    <div className="flex h-full flex-col gap-[0px]">
                        <div className="flex justify-between">
                            <div className="flex gap-2.5">
                                <div
                                    className={`flex h-[42px] w-[42px] items-center justify-center rounded-full border-2 ${isCredit ? "border-[#bfead6]" : "border-[#f0a9a5]"}`}
                                >
                                    <div
                                        className={`flex h-[30px] w-[30px] items-center justify-center rounded-full border-2 ${isCredit ? "border-[#49ce92]" : "border-[#ec4138]"}`}
                                    >
                                        {isCredit ? (
                                            <ArrowDownLeftIcon />
                                        ) : (
                                            <ArrowUpRightIcon
                                                strokeColor={`${isCredit ? "#079455" : "#ec4138"}`}
                                            />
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
                                            {transaction.data.transactionAmount}
                                        </p>
                                    </div>
                                </div>
                            </div>

                            <div
                                className={`flex h-[20px] w-fit items-center justify-center gap-1.5 rounded-[30px] border px-2 py-0.5 text-center text-[13px] capitalize ${transactionStatusClassMap[transactionStatus]}`}
                            >
                                <span
                                    className={`h-[7px] w-[7px] rounded-full ${transactionDotClassMap[transactionStatus]}`}
                                ></span>
                                {transactionStatus === "pending-approval"
                                    ? "Processing"
                                    : transactionStatus}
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
                            {isFX && (
                                <InfoSummary
                                    heading={`${transactionType.toLowerCase() === "currency swap" ? "Swapped to" : "Sent to beneficiary"}`}
                                    value={transaction.data.to_amount}
                                />
                            )}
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
                            {isFX ? (
                                <>
                                    <InfoSummary
                                        heading="Currency"
                                        value={transaction.data.currencyPair}
                                        isLengthy={false}
                                    />
                                    <InfoSummary
                                        heading="Exchange Rate"
                                        value={transaction.data.exchange_rate}
                                        isLengthy={false}
                                    />
                                </>
                            ) : null}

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

                            {invoiceUrl !== "" && (
                                <PreviewKybDoc
                                    name="Invoice"
                                    value={invoiceUrl}
                                    documentType={""}
                                    uploadSignoffStatus={false}
                                />
                            )}

                            {cryptoCurrencies.includes(
                                transaction.data.to_currency,
                            ) &&
                                transaction.data?.hash_url && (
                                    <div className="flex w-full items-center justify-between">
                                        <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                                            Hash URL
                                        </h2>
                                        <Link
                                            href={
                                                transaction.data?.hash_url || ""
                                            }
                                            className="m-0 line-clamp-2 flex items-center gap-[5px] text-[14px] font-medium text-wrap text-[#181D27] underline md:gap-[7px] dark:text-[#fff]"
                                            target="_blank"
                                        >
                                            {truncateText(
                                                transaction.data?.hash_url,
                                                30,
                                            ) || ""}
                                        </Link>
                                    </div>
                                )}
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
                                                {transaction.data
                                                    .from_account_name !==
                                                    "N/A" && (
                                                    <InfoSummary
                                                        heading="Account Name"
                                                        value={
                                                            transaction.data
                                                                .from_account_name
                                                        }
                                                        isLengthy={false}
                                                    />
                                                )}

                                                {transaction.data
                                                    .from_account_number !==
                                                    "N/A" && (
                                                    <InfoSummary
                                                        heading="Account Number"
                                                        value={
                                                            transaction.data
                                                                .from_account_number
                                                        }
                                                        isLengthy={false}
                                                        isCopy
                                                    />
                                                )}

                                                {transaction.data
                                                    .from_bank_name !==
                                                    "N/A" && (
                                                    <InfoSummary
                                                        heading="Bank Name"
                                                        value={
                                                            transaction.data
                                                                .from_bank_name
                                                        }
                                                        isLengthy={false}
                                                    />
                                                )}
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
                                    "instant fx" && (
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
                                                        {transaction.data
                                                            .to_currency ===
                                                            "USD" && (
                                                            <>
                                                                <InfoSummary
                                                                    heading="Currency"
                                                                    value={
                                                                        transaction
                                                                            .data
                                                                            ?.to_currency ||
                                                                        ""
                                                                    }
                                                                    isLengthy={
                                                                        false
                                                                    }
                                                                />
                                                                <InfoSummary
                                                                    heading="Routing Number"
                                                                    value={
                                                                        transaction
                                                                            .data
                                                                            ?.routing_number ||
                                                                        ""
                                                                    }
                                                                    isLengthy={
                                                                        false
                                                                    }
                                                                />
                                                            </>
                                                        )}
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

                                        {transactionType.toLowerCase() ===
                                            "instant fx" && (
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
