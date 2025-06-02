import React, { useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BankIcon from "@/components/svg_components/BankIcon";
import SwapIcon from "@/components/svg_components/SwapIcon";
import BankTransferForm from "./BankTransferForm";
import SwapForm from "./SwapForm";
import CustomBaseModal from "../CustomBaseModal";
import { countryNameToFlagMap } from "@/constants/maps";
import Image from "next/image";

interface Props {
    isOpen: boolean;
    symbol: string;
    currencyCode: string;
    balance: string;
    handleModalVisibility: (status: boolean) => void;
}

const FundModal = ({
    isOpen,
    handleModalVisibility,
    symbol,
    currencyCode,
    balance,
}: Props) => {
    const [activeTab, setActiveTab] = useState("bank-transfer");

    const modalRef = useRef<HTMLDivElement | null>(null);

    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => handleModalVisibility(false)}
            modalClassName="bg-[white] p-[20px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[480px] overflow-y-auto p-[20px] rounded-[15px] no-scrollbar"
        >
            <div className="flex flex-col gap-[16px] dark:border-[#373A41]">
                <div className="flex flex-col gap-[4px]">
                    <h2 className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                        Fund Wallet
                    </h2>

                    <p className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                        Make a transfer to the account details below.
                    </p>
                </div>
            </div>

            {activeTab === "bank-transfer" && (
                <div className="mt-[20px] flex w-full flex-col gap-[6px]">
                    <h2 className="m-0 text-[14px] font-medium text-[#414651] dark:text-white">
                        Wallet
                    </h2>

                    <div className="flex items-center gap-[8px]">
                        <span className="flex h-[32px] w-[32px] items-center justify-center">
                            <Image
                                src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                                alt="country flag"
                                width={32}
                                height={32}
                                className="h-[32px] w-[32px] rounded-full"
                            />
                        </span>

                        <div className="flex flex-col gap-[4px]">
                            <h2 className="m-0 text-[14px] font-semibold text-[#717680]">
                                {currencyCode} Balance
                            </h2>
                            <p className="m-0 text-[12px] text-[#717680]">
                                {`${symbol}${balance}`}
                            </p>
                        </div>
                    </div>
                </div>
            )}

            <div className="mt-[20px] flex w-full flex-col gap-[6px]">
                <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    How do you want to send money?
                </h2>

                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="mt-0 gap-0 md:mt-0"
                >
                    <TabsList className="mx-auto min-h-[42px] w-full bg-white p-0 md:mx-0 md:w-fit md:p-1 dark:bg-[#0C0E12]">
                        <div className="no-scrollbar mx-auto flex w-[95%] gap-[15px] overflow-auto md:w-full">
                            <TabsTrigger
                                value="bank-transfer"
                                className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                            >
                                Bank Transfer
                            </TabsTrigger>
                            <TabsTrigger
                                value="swap"
                                className="flex h-[40px] w-fit flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none hover:font-normal hover:!text-[#A15C07] data-[state=active]:border-b-[#CA8504] data-[state=active]:font-normal data-[state=active]:text-[#A15C07] dark:border-0 dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                            >
                                Swap Currency
                            </TabsTrigger>
                        </div>
                    </TabsList>

                    <TabsContent value="bank-transfer" className="w-full">
                        <BankTransferForm
                            handleModalVisibility={handleModalVisibility}
                        />
                    </TabsContent>
                    <TabsContent value="swap" className="w-full">
                        <SwapForm
                            handleModalVisibility={handleModalVisibility}
                            popoverContainer={modalRef}
                        />
                    </TabsContent>
                </Tabs>
            </div>
        </CustomBaseModal>
    );
};

export default FundModal;
