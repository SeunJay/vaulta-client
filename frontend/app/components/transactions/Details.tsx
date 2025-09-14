"use client";
import { useParams, useRouter } from "next/navigation";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import { Skeleton } from "@/components/ui/skeleton";
import { Button } from "@/components/ui/button";
import {
    useFetchOneTransactionQuery,
    useLazyDownloadTransactionReceiptQuery,
} from "@/apiSlices/transactions/transactionsAPISlice";
import DetailsInfoContent from "./_partial/DetailsInfoContent";
import ArrowLeftIcon from "../svg_components/ArrowLeftIcon";
import TransactionHistory from "./TransactionHistory";
import { toast } from "react-toastify";
import { APIStatus } from "@/types";
import { downloadFile } from "@/lib/utils";

const Details = () => {
    const params = useParams();
    const id = params.id as string;
    const [activeTab, setActiveTab] = useState("details");
    const router = useRouter();

    const [triggerDownload, { isLoading }] =
        useLazyDownloadTransactionReceiptQuery();

    const { data, isFetching } = useFetchOneTransactionQuery(
        {
            id,
        },
        {
            skip: !id,
        },
    );

    const transactionType = data?.data.transaction_type || "";
    const transactionStatus = data?.data.status || "";

    const handleDownload = async () => {
        try {
            const response = await triggerDownload({ id });
            if (response.data?.status === APIStatus.Success) {
                const pdfFile = response.data?.data.receipt;

                await downloadFile(pdfFile);
            }
        } catch (error: any) {
            toast.error(error.data.message, {
                position: "top-left",
            });
        }
    };

    return (
        <div className="h-auto w-full flex-col gap-[32px]">
            <div className="flex w-full flex-col justify-between gap-3 md:flex-row md:items-center">
                {isFetching ? (
                    <Skeleton className="!h-[40px] w-[300px] md:w-[300px]" />
                ) : (
                    <div className="flex items-center gap-2">
                        <button
                            className="m-0 flex cursor-pointer items-center gap-1.5 text-[15px] font-medium text-[#181D27]"
                            onClick={() => router.back()}
                        >
                            <ArrowLeftIcon strokeColor="#000" />
                        </button>
                        <h2 className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                            {data?.data.reference}
                        </h2>
                    </div>
                )}

                {transactionStatus.toLowerCase() === "success" && (
                    <Button
                        variant="ghost"
                        className="flex h-[40px] w-[272px] cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right text-[14px] font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        type="button"
                        onClick={handleDownload}
                    >
                        {isLoading ? "loading..." : "Download Receipt"}
                    </Button>
                )}
            </div>

            {transactionType === "instant fx" ? (
                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="mt-3 w-full gap-0 md:mt-0"
                >
                    <TabsList className="mx-auto min-h-[42px] w-full rounded-none border-x-0 border-t-0 bg-white p-0 md:mx-0 md:p-1 dark:bg-[#0C0E12]">
                        <div className="no-scrollbar mx-auto flex w-[95%] gap-[15px] overflow-auto md:w-full">
                            <TabsTrigger
                                value="details"
                                className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:!border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                            >
                                Details
                            </TabsTrigger>

                            <TabsTrigger
                                value="history"
                                className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                            >
                                History
                            </TabsTrigger>
                        </div>
                    </TabsList>

                    <TabsContent value="details" className="mt-[25px] w-full">
                        <DetailsInfoContent
                            isFetching={isFetching}
                            transaction={data}
                        />
                    </TabsContent>
                    <TabsContent value="history" className="mt-[25px] w-full">
                        <TransactionHistory
                            isFetching={isFetching}
                            transaction={data}
                        />
                    </TabsContent>
                </Tabs>
            ) : (
                <div className="mt-3">
                    <DetailsInfoContent
                        isFetching={isFetching}
                        transaction={data}
                    />
                </div>
            )}
        </div>
    );
};

export default Details;
