import React from "react";
import {
    Sheet,
    SheetClose,
    SheetContent,
    SheetDescription,
    SheetHeader,
    SheetTitle,
} from "@/components/ui/sheet";
import { X } from "lucide-react"; // if using Lucide icons

export interface Props {
    isOpen: boolean;
    handleModalVisibility: (status: boolean) => void;
}

const ViewTransactionDetailsModal = ({
    isOpen,
    handleModalVisibility,
}: Props) => {
    return (
        <Sheet open={isOpen} onOpenChange={handleModalVisibility}>
            <SheetContent
                side="right"
                className="h-screen w-full !gap-0 md:w-[480px]"
            >
                <SheetHeader>
                    <div className="flex items-center justify-between">
                        <SheetTitle>Transaction Details</SheetTitle>
                        <SheetDescription></SheetDescription>
                    </div>
                </SheetHeader>

                <section className="mt-[20px] flex flex-col gap-[20px] overflow-y-auto px-[15px] md:mt-[50px] md:px-[24px]">
                    <div className="h-[114px] rounded-[8px] border border-[#E9EAEB] px-[16px] py-[10px]">
                        <div className="flex h-full flex-col gap-[4px]">
                            <div className="flex items-center justify-between">
                                <h2 className="m-0 text-[14px] font-normal text-[#181D27]">
                                    FX Transfer to Tunde Dada
                                </h2>
                            </div>

                            <div className="flex flex-col gap-[4px]">
                                <p className="m-0 text-[24px] font-bold text-[#181D27]">
                                    $3,500.00
                                </p>
                            </div>
                        </div>
                    </div>
                </section>
            </SheetContent>
        </Sheet>
    );
};

export default ViewTransactionDetailsModal;
