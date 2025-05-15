import { countryNameToFlagMap } from "@/constants/maps";
import React from "react";
import Image from "next/image";
import { Button } from "@/components/ui/button";
import { currencyNameToSymbol } from "@/constants/currencyMaps";

interface Props {
    amount: string;
    currencyCode: string;
    handlePayoutConfirmation: (status: boolean) => void;
}

const DetailRow = ({ label, value }: { label: string; value: string }) => (
    <div className="flex w-full items-center justify-between">
        <h2 className="m-0 text-[14px] font-normal text-[#535862]">{label}</h2>
        <h2 className="m-0 text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
            {value}
        </h2>
    </div>
);

const PayoutConfirmation = ({
    amount,
    currencyCode,
    handlePayoutConfirmation,
}: Props) => {
    const symbol = currencyNameToSymbol[currencyCode];
    return (
        <section className="h-auto w-full">
            <div className="h-[40px] w-full bg-[#FAFAFA] p-[10px]">
                <h2 className="text-[14px] leading-[20px] font-medium text-[#181D27]">
                    Payout Confirmation
                </h2>
            </div>
            <div className="flex flex-col gap-[13px] rounded-[8px] rounded-tl-none rounded-tr-none border border-t-0 border-[#E9EAEB] px-[12px] pt-[16px] pb-[24px]">
                <div className="flex w-auto flex-col items-center justify-center gap-2 text-[#181D27]">
                    <h2 className="m-0 text-[14px] font-normal">
                        You are about to send a payout of
                    </h2>
                    <h1 className="text-[18px] font-semibold">{`${symbol}${amount}`}</h1>
                </div>

                <DetailRow label="Account Name" value="Tunde Dada" />
                <DetailRow label="Bank" value="Bank of Columbia" />
                <DetailRow label="Account Number" value="1234567899" />
                <DetailRow label="Routing Number" value="1234567899" />
                <DetailRow label="Account Type" value="Savings" />
                <DetailRow
                    label="Bank Address"
                    value="5a Columbia Street, 5th Floor, US"
                />
                <DetailRow label="Transaction Fee" value={`${symbol}5`} />

                <div className="h-[1px] w-full bg-[#E9EAEB]"></div>

                <div className="flex flex-col gap-2.5">
                    <h2 className="text-[14px] leading-[20px] font-medium text-[#414651]">
                        Payment Account
                    </h2>

                    <div className="flex h-[36px] w-full items-center gap-[8px] rounded-[8px] border border-[#D5D7DA] bg-[#FAFAFA] px-[12px] py-[8px]">
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[currencyCode]}`}
                            alt="country flag"
                            width={20}
                            height={20}
                            className="h-[20px] w-[20px] rounded-full"
                        />

                        <h2 className="m-0 text-[14px] text-[#414651]">
                            Balance
                            <span className="ml-1.5 text-[#717680]">
                                ({`${symbol}123,000.00`})
                            </span>
                        </h2>
                    </div>
                </div>
            </div>

            <div className="mx-auto mt-[40px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                    onClick={() => handlePayoutConfirmation(false)}
                >
                    Cancel
                </Button>
                <Button
                    type="button"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] hover:bg-[#EAAA08] md:h-[42px]"
                    onClick={() => {}}
                >
                    Authorize
                </Button>
            </div>
        </section>
    );
};

export default PayoutConfirmation;
