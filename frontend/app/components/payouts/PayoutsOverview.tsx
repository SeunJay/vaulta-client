"use client";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SinglePayout from "@/components/payouts/SinglePayout";
import BulkPayout from "@/components/payouts/BulkPayout";

const PayoutsOverview = () => {
    const [activeTab, setActiveTab] = useState("single payout");

    const handleActiveTabChange = (tab: string) => {
        setActiveTab(tab);
    };

    return (
        <section className="flex h-auto w-full flex-col">
            <div className="mt-[10px] h-full md:mt-[20px] xl:mt-[15px]">
                <div className="mx-auto flex h-full max-w-[640px] flex-col gap-[30px]">
                    <div className="flex w-full flex-1 flex-col gap-[24px] md:px-[24px]">
                        {/* TODO: Remove this when bulk payout integration is completed */}
                        <div className="mt-[15px]">
                            <SinglePayout />
                        </div>

                        {/* <Tabs
                            value={activeTab}
                            onValueChange={handleActiveTabChange}
                            className="flex w-auto dark:border-none dark:border-[#0C0E12]"
                        >
                            <TabsList className="flex w-auto justify-start gap-[12px] bg-white dark:bg-[#0C0E12]">
                                <TabsTrigger
                                    value={"single payout"}
                                    className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:!border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                >
                                    Single Payout
                                </TabsTrigger>
                                <TabsTrigger
                                    value={"bulk payout"}
                                    className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] border-2 px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:!bg-transparent dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:!border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                >
                                    Bulk Payout
                                </TabsTrigger>
                            </TabsList>

                            <TabsContent
                                value={"single payout"}
                                className="mt-[20px] flex w-full flex-col gap-6"
                            >
                                <SinglePayout />
                            </TabsContent>
                            <TabsContent
                                value={"bulk payout"}
                                className="mt-[20px] flex w-full flex-col gap-6"
                            >
                                <BulkPayout />
                            </TabsContent>
                        </Tabs> */}
                    </div>
                </div>
            </div>
        </section>
    );
};

export default PayoutsOverview;
