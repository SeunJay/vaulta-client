import React from "react";
import { Button } from "@/components/ui/button";
import InfoSummaryCard from "@/components/ui/info-summary/InfoSummaryCard";
import InfoSummary from "@/components/ui/info-summary/InfoSummary";
import OrangeIcon from "@/components/svg_components/OrangeIcon";

interface Props {
    callback: () => void;
    handleModalVisibility: (status: boolean) => void;
    handleCollectionAccountVisibility: (status: boolean) => void;
}

const CollectionAccount = ({
    callback,
    handleModalVisibility,
    handleCollectionAccountVisibility,
}: Props) => {
    return (
        <div className="mt-[24px] flex w-full flex-col gap-[24px]">
            <InfoSummaryCard heading="Account Information">
                <InfoSummary
                    heading="Bank Name"
                    value="Wema Bank"
                    isCopy={false}
                />
                <InfoSummary
                    heading="Account Name"
                    value="vaulta technologies"
                    isCopy={false}
                    textLimit={30}
                />
                <InfoSummary
                    heading="Account Number"
                    value="0694567837"
                    isCopy
                />
                <InfoSummary
                    heading="Deposit Reference Code"
                    value="ABC123"
                    isCopy
                />
            </InfoSummaryCard>

            <div className="flex w-full gap-[12px]">
                <div className="flex gap-[6px]">
                    <div className="flex h-[22.8px] w-[22.8px] items-center justify-center rounded-[24px] border border-[#e9ca90]">
                        <div className="flex h-[16.8px] w-[16.8px] items-center justify-center rounded-full border-[1.2px] border-[#e4ad45]">
                            <OrangeIcon />
                        </div>
                    </div>
                </div>

                <p className="text-[10px] leading-[18px] text-[#535862] md:text-[12px] dark:text-white">
                    Please include the deposit reference code in the
                    narration/description field when making your transfer. This
                    ensures we can correctly match your payment to your Vaulta
                    account. Deposits made without this code may be delayed or
                    rejected.
                </p>
            </div>

            <div className="mx-auto mt-[15px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => {
                        callback();
                        handleModalVisibility(false);
                        handleCollectionAccountVisibility(false);
                    }}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant="primary"
                    onClick={() => {
                        callback();
                        handleModalVisibility(false);
                        handleCollectionAccountVisibility(false);
                    }}
                    className="flex h-[55px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                >
                    Done
                </Button>
            </div>
        </div>
    );
};

export default CollectionAccount;
