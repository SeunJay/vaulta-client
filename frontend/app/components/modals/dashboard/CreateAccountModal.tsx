import React, { useState } from "react";
import {
    Dialog,
    DialogContent,
    DialogDescription,
    DialogHeader,
    DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsContent, TabsList, TabsTrigger } from "@/components/ui/tabs";
import SupportedCurrencies from "./_partial/SupportedCurrencies";
import SupportedAssets from "./_partial/SupportedAssets";

interface ModalProps {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const RequestAccountModal = ({
    isOpen,
    handleModalVisibility,
    handleConfirmModalVisibility,
}: ModalProps) => {
    const [activeTab, setActiveTab] = useState("currency");

    const handleActiveTabChange = (tab: string) => {
        setActiveTab(tab);
    };

    return (
        <Dialog open={isOpen} onOpenChange={() => handleModalVisibility(false)}>
            <DialogContent className="w-full overflow-hidden px-5 pb-[25px] md:max-w-[480px] dark:bg-[#13161B]">
                {" "}
                <DialogHeader className="flex flex-col gap-[16px]">
                    <DialogTitle className="m-0 text-[16px] leading-[24px] font-semibold text-[#181D27] dark:text-white">
                        Request Account
                    </DialogTitle>
                    <DialogDescription></DialogDescription>
                </DialogHeader>
                <Tabs
                    value={activeTab}
                    onValueChange={handleActiveTabChange}
                    className="mt-[-20px] flex w-auto dark:border-none dark:border-[#0C0E12]"
                >
                    <TabsList className="flex w-auto justify-start gap-[12px] border border-t-0 border-r-0 border-l-0 border-[#E9EAEB] bg-white dark:border-none dark:bg-[#13161B]">
                        <TabsTrigger
                            value={"currency"}
                            className="flex h-[40px] !w-[65px] flex-0 cursor-pointer justify-start gap-0 rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:!bg-transparent data-[state=active]:font-medium data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:bg-[#13161B] dark:!shadow-none dark:hover:bg-[#0C0E12] dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                        >
                            Currency
                        </TabsTrigger>
                        <TabsTrigger
                            value={"asset"}
                            className="flex h-[40px] !w-[105px] flex-0 cursor-pointer justify-start rounded-[0px] px-0 text-left text-[14px] font-normal text-[#717680] !shadow-none data-[state=active]:border-b-2 data-[state=active]:border-b-[#CA8504] data-[state=active]:!bg-transparent data-[state=active]:font-medium data-[state=active]:text-[#A15C07] dark:border-x-0 dark:border-t-0 dark:bg-[#13161B] dark:!shadow-none dark:data-[state=active]:border-b-[#CA8504] dark:data-[state=active]:text-[#A15C07]"
                        >
                            Crypto Asset
                        </TabsTrigger>
                    </TabsList>

                    <TabsContent
                        value={"currency"}
                        className="mt-[20px] flex w-full flex-col gap-6"
                    >
                        <SupportedCurrencies
                            handleModalVisibility={handleModalVisibility}
                            handleConfirmModalVisibility={
                                handleConfirmModalVisibility
                            }
                        />
                    </TabsContent>
                    <TabsContent
                        value={"asset"}
                        className="mt-[20px] flex w-full flex-col gap-6"
                    >
                        <SupportedAssets
                            handleModalVisibility={handleModalVisibility}
                            handleConfirmModalVisibility={
                                handleConfirmModalVisibility
                            }
                        />
                    </TabsContent>
                </Tabs>
            </DialogContent>
        </Dialog>
    );
};

export default RequestAccountModal;
