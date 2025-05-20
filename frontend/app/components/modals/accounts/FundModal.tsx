import React, { useRef, useState } from "react";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BankIcon from "@/components/svg_components/BankIcon";
import SwapIcon from "@/components/svg_components/SwapIcon";
import BankTransferForm from "./BankTransferForm";
import SwapForm from "./SwapForm";
import CustomBaseModal from "../CustomBaseModal";

interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const FundModal = ({ isOpen, handleModalVisibility }: Props) => {
    const [activeTab, setActiveTab] = useState("bank-transfer");

    const modalRef = useRef<HTMLDivElement | null>(null);

    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => handleModalVisibility(false)}
            modalClassName="bg-[white] p-[20px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[480px] p-[20px] rounded-[15px]"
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

            <div className="mt-[20px] flex w-full flex-col gap-[12px]">
                <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    How do you want to send money?
                </h2>

                <Tabs
                    value={activeTab}
                    onValueChange={setActiveTab}
                    className="mt-7 gap-0 md:mt-0"
                >
                    <TabsList className="mx-auto min-h-[42px] w-full p-1 md:mx-0 md:w-fit">
                        <div className="no-scrollbar mx-auto flex w-[95%] gap-[5px] overflow-auto md:w-full md:gap-[15px]">
                            <TabsTrigger
                                value="bank-transfer"
                                className="tab flex cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                            >
                                Bank Transfer
                                <BankIcon />
                            </TabsTrigger>
                            <TabsTrigger
                                value="swap"
                                className="tab flex cursor-pointer gap-[10px] font-normal text-[#717680] data-[state=active]:font-medium data-[state=active]:text-[#414651]"
                            >
                                Swap Currency
                                <SwapIcon />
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
