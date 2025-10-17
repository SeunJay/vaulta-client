import React from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Checkbox } from "@/components/ui/checkbox";
import ChevronRightIcon from "@/components/svg_components/ChevronRightIcon";

interface Props {
    label: string;
    open: boolean;
    onOpen: (status: boolean) => void;
    options: string[];
    checkedStatuses: string[];
    onToggle: (status: string) => void;
}

const AccountFilterSubsection = ({
    label,
    onOpen,
    onToggle,
    open,
    options,
    checkedStatuses,
}: Props) => {
    return (
        <div className="flex h-[36px] w-full items-center justify-between px-[12px] py-[8px] dark:bg-[#0C0E12]">
            <span className="text-[13px] leading-[20px] font-normal text-[#535862] dark:text-[#fff]">
                {label}
            </span>
            <Popover open={open} onOpenChange={() => onOpen(!open)}>
                <PopoverTrigger asChild>
                    <span className="cursor-pointer" tabIndex={0}>
                        <ChevronRightIcon />
                    </span>
                </PopoverTrigger>
                <PopoverContent
                    side="right"
                    className="left-0 z-50 mt-7 ml-3.5 flex h-auto w-[140px] flex-col gap-[16px] rounded-[8px] p-[8px] dark:bg-[#0C0E12]"
                >
                    {options.map(option => (
                        <div
                            key={option}
                            className="flex h-[20px] w-full items-center gap-[8px] text-[14px] text-[#414651]"
                        >
                            <Checkbox
                                checked={checkedStatuses.includes(option)}
                                onCheckedChange={() => onToggle(option)}
                                className="!cursor-pointer !accent-yellow-300 data-[state=checked]:border-[#EAAA08] data-[state=checked]:bg-[#EAAA08] data-[state=checked]:text-white dark:data-[state=checked]:border-[#EAAA08] dark:data-[state=checked]:!bg-[#EAAA08]"
                            />
                            <label className="text-[13.5px] text-[#414651] dark:text-[#fff]">
                                {option.charAt(0).toUpperCase() +
                                    option.slice(1)}
                            </label>
                        </div>
                    ))}
                </PopoverContent>
            </Popover>
        </div>
    );
};

export default AccountFilterSubsection;
