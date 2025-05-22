import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import CopyIcon from "@/components/svg_components/CopyIcon";
import CurrencyDropdown from "@/components/form/input/CurrencySelect";

interface Props {
    handleModalVisibility: (status: boolean) => void;
    popoverContainer?: React.RefObject<HTMLElement | null>;
}

const currencyAmtMap: Record<string, number> = {
    NGN: 1560.35,
    GBP: 0.024,
};

const SwapForm = ({ popoverContainer, handleModalVisibility }: Props) => {
    const [referenceCurrencyCode, setReferenceCurrencyCode] = useState("USD");
    const [selectedCurrency, setSelectedCurrency] = useState("NGN");
    const [amount, setAmount] = useState(currencyAmtMap["NGN"]);

    const handleReferenceCodeUpdate = (currencyCode: string) => {
        setReferenceCurrencyCode(currencyCode);
    };

    const handleCurrencyCodeUpdate = (currencyCode: string) => {
        setSelectedCurrency(currencyCode);
        setAmount(currencyAmtMap[currencyCode]);
    };

    return (
        <section className="mt-[20px] flex w-full flex-col gap-[20px]">
            <div className="flex flex-col gap-[6px]">
                <label className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                    Send from
                </label>

                <CurrencyDropdown
                    className="w-full"
                    selectedCurrency={referenceCurrencyCode}
                    amount={1}
                    handleCurrencyCodeChange={handleReferenceCodeUpdate}
                    containerRef={popoverContainer}
                />
            </div>

            <div className="flex h-[42px] w-full items-center justify-between rounded-[8px] border border-[#E9EAEB] p-[12px]">
                <p className="text-[12px] leading-[18px] text-[#535862]">
                    Exchange rate (refreshed every 30 secs)
                </p>

                <p className="text-[12px] leading-[18px] font-medium text-[#181D27]">
                    x0.9278035
                </p>
            </div>

            <div className="flex flex-col gap-[6px]">
                <label className="m-0 text-[14px] leading-[20px] font-medium text-[#414651] dark:text-[#fff]">
                    Send to
                </label>

                <CurrencyDropdown
                    className="w-full"
                    selectedCurrency={selectedCurrency}
                    amount={amount || 1}
                    handleCurrencyCodeChange={handleCurrencyCodeUpdate}
                    containerRef={popoverContainer}
                />
            </div>

            <div className="mx-auto mt-[12px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handleModalVisibility(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    variant={"primary"}
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    onClick={() => handleModalVisibility(false)}
                >
                    Swap
                </Button>
            </div>
        </section>
    );
};

export default SwapForm;
