"use client";

import { useEffect, useState } from "react";
import Image from "next/image";
import { Check, ChevronDown, ChevronRight } from "lucide-react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";

import {
    Command,
    CommandInput,
    CommandItem,
    CommandList,
} from "@/components/ui/command";
import { Button } from "@/components/ui/button";
import { countryNameToFlagMap } from "@/constants/maps";
import AddUsersIcon from "@/components/svg_components/AddUsersIcon";
import { getNameInitials } from "@/lib/utils";
import AlertCircle from "@/components/svg_components/AlertCircle";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { FormikProps } from "formik";
import { InstantFXForm } from "@/hooks/fx-transfers/useInstantFXController";

export interface Beneficiary {
    id: string;
    name: string;
    country: string;
    bank: string;
    accountNumber: string;
    backgroundColor: string;
}

interface Props {
    name: string;
    className?: string;
    selectedBeneficiary: string;
    currencyCode: string;
    onChange?: any;
    beneficiaries: FormattedBeneficiary[];
    beneficiaryFormik?: FormikProps<InstantFXForm>;
    handleBeneficiaryChange: (beneficiary: string) => void;
    handleBeneficiaryModalVisibility: (status: boolean) => void;
    containerRef?: React.RefObject<HTMLElement | null>;
    hint?: string; // Optional hint text
    error?: boolean | string;
    isDisabled?: boolean;
}

export default function BeneficiaryDropdown({
    name,
    className,
    selectedBeneficiary,
    handleBeneficiaryChange,
    beneficiaries,
    currencyCode,
    onChange,
    hint,
    handleBeneficiaryModalVisibility,
    beneficiaryFormik,
    isDisabled = false,
}: Props) {
    const [open, setOpen] = useState(false);

    const toggleOpen = (status: boolean) => {
        if (isDisabled) return;
        setOpen(status);
    };

    useEffect(() => {
        if (selectedBeneficiary && beneficiaryFormik) {
            beneficiaryFormik.setFieldValue("beneficiary", selectedBeneficiary);
            beneficiaryFormik.setFieldError("beneficiary", undefined);
        }
    }, [selectedBeneficiary]);

    const selected = beneficiaries.find(cur => cur.id === selectedBeneficiary);

    return (
        <div className="relative w-full">
            <Popover open={open} onOpenChange={toggleOpen}>
                <PopoverTrigger asChild className="cursor-pointer dark:bg-[#0C0E12]">
                    <Button
                        variant="ghost"
                        className={`flex h-[40px] w-full items-center justify-between gap-1 rounded-[8px] border px-3 py-2 ${hint && "border-red-500"} ${className} dark:border-[#373A41]`}
                    >
                        <div className="flex items-center gap-1.5">
                            {selected && (
                                <span
                                    className="relative flex h-[26px] w-[26px] items-center justify-center rounded-full border border-[#E9EAEB] text-[12px] font-semibold text-white"
                                    style={{
                                        backgroundColor:
                                            selected?.backgroundColor,
                                    }}
                                >
                                    {getNameInitials(
                                        selected?.account_name || "",
                                    )}

                                    <Image
                                        src={`data:image/png;base64,${countryNameToFlagMap[selected.currency]}`}
                                        alt="country flag"
                                        width={10}
                                        height={10}
                                        className="absolute right-[-2] bottom-0 z-20 flex h-[10px] w-[10px] items-center justify-center rounded-full border border-[#fff]"
                                    />
                                </span>
                            )}
                            <span className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                                {selected?.account_name.split("*")[0]}
                            </span>
                        </div>
                        <div className="ml-2 flex cursor-pointer items-center gap-3">
                            <span className="flex items-center gap-1">
                                <ChevronDown
                                    className="h-4 w-4 p-0"
                                    color="#A4A7AE"
                                />
                            </span>
                        </div>
                    </Button>
                </PopoverTrigger>
                <PopoverContent
                    forceMount
                    sideOffset={4}
                    className="max-h-auto left-0 z-9999 w-fit min-w-[var(--radix-popover-trigger-width)] overflow-y-auto p-0 dark:bg-[#181D27]"
                >
                    <Command className="w-full" value={selectedBeneficiary}>
                        <div className="flex items-center justify-between border border-[#E9EAEB] p-[12px] dark:border-[#373A41] dark:bg-[#0C0E12]">
                            <button
                                className="flex cursor-pointer items-center gap-[8px]"
                                onClick={() => {
                                    handleBeneficiaryModalVisibility(true);
                                    setOpen(false);
                                }}
                            >
                                <span className="flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] bg-[#F5F5F5] dark:border-[#373A41]">
                                    <AddUsersIcon />
                                </span>
                                <span className="text-[14px] leading-[20px] font-semibold text-[#717680]">
                                    Add Beneficiary
                                </span>
                            </button>
                            <ChevronRight className="text-primary h-4 w-4" />
                        </div>
                        <CommandList className="no-scrollbar flex max-h-[300px] flex-col gap-[8px] overflow-y-auto p-[20px] dark:bg-[#0C0E12]">
                            {beneficiaries.length > 0 ? (
                                beneficiaries.map(beneficiary => (
                                    <CommandItem
                                        key={beneficiary.id}
                                        value={beneficiary.id}
                                        onSelect={value => {
                                            if (beneficiary.status !== "active")
                                                return;
                                            handleBeneficiaryChange(value);
                                            setOpen(false);
                                        }}
                                        className={`flex h-[58px] cursor-pointer items-center justify-between p-[8px] pb-[20px] ${beneficiary.status !== "active" && "opacity-35"}`}
                                    >
                                        <div className="flex items-center gap-[8px]">
                                            <span
                                                className="relative flex h-[40px] w-[40px] items-center justify-center rounded-full border border-[#E9EAEB] text-[16px] font-semibold text-white"
                                                style={{
                                                    backgroundColor:
                                                        beneficiary.backgroundColor,
                                                }}
                                            >
                                                {getNameInitials(
                                                    beneficiary.account_name,
                                                )}

                                                <Image
                                                    src={`data:image/png;base64,${countryNameToFlagMap[beneficiary.currency]}`}
                                                    alt="country flag"
                                                    width={13}
                                                    height={13}
                                                    className="absolute right-0 bottom-0 z-20 flex h-[13px] w-[13px] items-center justify-center rounded-full border-2 border-[#fff]"
                                                />
                                            </span>
                                            <div className="flex flex-col gap-[6px]">
                                                <span className="text-[14px] leading-[20px] font-semibold text-[#717680] dark:text-[#fff]">
                                                    {
                                                        beneficiary.account_name.split(
                                                            "*",
                                                        )[0]
                                                    }
                                                </span>

                                                <span className="text-[12px] leading-[18px] text-[#717680]">{`${beneficiary.account_number} | ${beneficiary.bank_name}`}</span>
                                            </div>
                                        </div>
                                        {selectedBeneficiary ===
                                            beneficiary.id && (
                                            <Check className="h-4 w-4 text-[#CA8504]" />
                                        )}
                                    </CommandItem>
                                ))
                            ) : (
                                <div className="flex h-[112px] w-full flex-col items-center gap-[16px]">
                                    <span className="flex h-[48px] w-[48px] items-center justify-center rounded-[10px] border border-[#D5D7DA]">
                                        <AlertCircle />
                                    </span>

                                    <div className="flex flex-col gap-[4px]">
                                        <h2 className="m-0 text-center text-[16px] font-semibold text-[#181D27] dark:text-[#fff]">
                                            {currencyCode} beneficiary not found
                                        </h2>
                                        <p className="text-center text-[14px] text-[#535862]">
                                            All your beneficiaries will appear
                                            here
                                        </p>
                                    </div>
                                </div>
                            )}
                        </CommandList>
                    </Command>
                </PopoverContent>
                {hint && (
                    <p className={`absolute text-xs ${"text-red-500"}`}>
                        {hint}
                    </p>
                )}
            </Popover>
        </div>
    );
}
