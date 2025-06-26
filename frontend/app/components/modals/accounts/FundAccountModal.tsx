import React, { useRef, useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import BankIcon from "@/components/svg_components/BankIcon";
import SwapIcon from "@/components/svg_components/SwapIcon";
import BankTransferForm from "./BankTransferForm";
import SwapForm from "./SwapForm";

interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const FundAccountModal = ({ isOpen, handleModalVisibility }: Props) => {
    const [activeTab, setActiveTab] = useState("bank-transfer");

    const modalRef = useRef<HTMLDivElement | null>(null);

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent
                ref={modalRef}
                className="!max-w-[480px] gap-[20px] overflow-hidden pb-[25px] dark:border dark:border-[#373A41]"
            >
                <DialogHeader className="flex flex-col gap-[16px]">
                    <div className="flex flex-col gap-[4px]">
                        <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-[#fff]">
                            Fund Wallet
                        </DialogTitle>

                        <DialogDescription className="m-0 text-[14px] leading-[20px] font-normal text-[#535862] dark:text-[#76797f]">
                            Make a transfer to the account details below.
                        </DialogDescription>
                    </div>
                </DialogHeader>

                <div className="flex w-full flex-col gap-[12px]">
                    <h2 className="m-0 text-[14px] font-medium text-[#181D27]">
                        How do you want to send money?
                    </h2>

                    <Tabs
                        value={activeTab}
                        onValueChange={setActiveTab}
                        className="mt-7 flex-1 gap-0 md:mt-0"
                    >
                        <TabsList className="background-light800_dark400 min-h-[42px] flex-wrap gap-[15px] p-1">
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
                        </TabsList>

                        <TabsContent value="bank-transfer" className="w-full">
                            <BankTransferForm
                                id=""
                                currencyCode=""
                                handleModalVisibility={handleModalVisibility}
                            />
                        </TabsContent>
                        <TabsContent value="swap" className="w-full">
                            <SwapForm
                                handleModalVisibility={handleModalVisibility}
                                popoverContainer={modalRef}
                                onOtpModalTrigger={() => {}}
                            />
                        </TabsContent>
                    </Tabs>
                </div>
            </DialogContent>
        </Dialog>
    );
};

export default FundAccountModal;
