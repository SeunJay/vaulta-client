import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import { Label } from "@/components/ui/label";
import Image from "next/image";
import CustomBaseModal from "../CustomBaseModal";
import { DateRangePicker } from "@/components/form/input/DateRangePicker";
import { DateRange } from "react-day-picker";
import RadioButton from "@/components/form/RadioButton";
import pdfIcon from "../../../public/images/pdf-icon.svg";
import csvIcon from "../../../public/images/csv-icon.svg";

interface Props {
    isOpen: boolean;
    downloadType: string;
    handleModalVisibility: (status: boolean) => void;
    dateRange: DateRange | undefined;
    handleDateRangeChange: (dateRange: DateRange | undefined) => void;
    handleDownloadTypeChange: (type: string) => void;
}

const DownloadModal = ({
    isOpen,
    handleModalVisibility,
    dateRange,
    handleDateRangeChange,
    downloadType,
    handleDownloadTypeChange,
}: Props) => {
    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => handleModalVisibility(false)}
            modalClassName="bg-[white] p-[30px] w-full dark:border-[#373A41]"
            modalContentClassName="!w-[320px] pb-[25px] p-[20px] z-[10px] rounded-[15px]"
        >
            <div className="flex flex-col gap-[16px]">
                <div className="flex w-full flex-col gap-[7px]">
                    <Label className="mb-[px] text-[14px] text-[#414651]">
                        Date Range
                    </Label>

                    <DateRangePicker
                        name="dateRange"
                        date={dateRange}
                        handleDateRangeChange={handleDateRangeChange}
                        onChange={() => {}}
                    />
                </div>

                <div className="flex w-full flex-col gap-[8px]">
                    <Label className="mb-[px] text-[14px] text-[#414651]">
                        Downloaded as
                    </Label>

                    <div className="flex w-full flex-col gap-[12px] p-[8px]">
                        <div className="flex items-center gap-[8px]">
                            <RadioButton
                                value="pdf"
                                checked={downloadType === "pdf"}
                                onChange={handleDownloadTypeChange}
                            />
                            <Image
                                src={pdfIcon}
                                alt="PDF icon"
                                priority
                                width={24}
                                height={24}
                            />

                            <span className="text-[14px] font-semibold text-[#717680]">
                                PDF
                            </span>
                        </div>

                        <div className="flex items-center gap-[8px]">
                            <RadioButton
                                value="csv"
                                checked={downloadType === "csv"}
                                onChange={handleDownloadTypeChange}
                            />

                            <Image
                                src={csvIcon}
                                alt="CSV icon"
                                priority
                                width={24}
                                height={24}
                            />

                            <span className="text-[14px] font-semibold text-[#717680]">
                                CSV
                            </span>
                        </div>
                    </div>
                </div>

                <section className="flex w-full gap-[12px]">
                    <Button
                        type="button"
                        variant={"outline"}
                        className="w-full flex-1 rounded-[5px] border !bg-[#fff] text-[14px] !text-[#414651]"
                        onClick={() => {
                            handleDownloadTypeChange("");
                            handleDateRangeChange(undefined);
                            handleModalVisibility(false)
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="button"
                        variant={"primary"}
                        className="w-full flex-1 rounded-[5px] bg-[#EAAA08] text-[14px] !text-[#fff]"
                        disabled={downloadType.length === 0}
                    >
                        Download
                    </Button>
                </section>
            </div>
        </CustomBaseModal>
    );
};

export default DownloadModal;
