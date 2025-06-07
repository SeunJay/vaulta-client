"use client";
import React, { useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import { useRouter } from "next/navigation";
import SinglePayout from "@/components/payouts/SinglePayout";
import BulkPayout from "@/components/payouts/BulkPayout";
import { useTheme } from "@/context/ThemeContext";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";

const InitiatePayout = () => {
    const [activeTab, setActiveTab] = useState("single payout");
    const { theme } = useTheme();

    const router = useRouter();

    const handleActiveTabChange = (tab: string) => {
        setActiveTab(tab);
    };

    return (
        <ProtectedRoute>
            <div className="mt-[100px] h-full md:mt-[120px] xl:mt-[32px]">
                <div className="mx-auto flex h-full max-w-[640px] flex-col gap-[30px]">
                    <button
                        className="ml-[24px] flex cursor-pointer items-center gap-[10px]"
                        onClick={() => router.back()}
                    >
                        <ArrowLeftIcon
                            strokeColor={`${theme === "dark" ? "#fff" : "#181D27"}`}
                        />
                        <span className="text-[16px] leading-[24px] font-semibold text-[#181D27] capitalize dark:text-[#fff]">
                            {activeTab}
                        </span>
                    </button>

                    <div className="flex w-full flex-1 flex-col gap-[24px] px-[24px]">
                        <Tabs
                            value={activeTab}
                            onValueChange={handleActiveTabChange}
                            className="flex w-auto dark:border-none dark:border-[#0C0E12]"
                        >
                            <TabsList className="flex w-auto justify-start gap-[12px] bg-white dark:bg-[#0C0E12]">
                                <TabsTrigger
                                    value={"single payout"}
                                    className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:border hover:border-b-2 hover:border-b-[#CA8504] hover:font-bold hover:!text-[#A15C07] data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:font-bold data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                                >
                                    Single Payout
                                </TabsTrigger>
                                <TabsTrigger
                                    value={"bulk payout"}
                                    className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:border hover:border-b-2 hover:border-b-[#CA8504] hover:font-bold hover:!text-[#A15C07] data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:font-bold data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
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
                        </Tabs>
                    </div>
                </div>
            </div>
        </ProtectedRoute>
    );
};

export default InitiatePayout;
