import React from "react";
import {
    Popover,
    PopoverContent,
    PopoverTrigger,
} from "@/components/ui/popover";
import { Button } from "@/components/ui/button";
import FilterLinesIcon from "@/components/svg_components/FilterLinesIcon";

interface Props {
    isOpen: boolean;
    toggleFilterPopover: (status: boolean) => void;
    children: React.ReactNode;
}

const FilterPopover = ({ isOpen, toggleFilterPopover, children }: Props) => {
    return (
        <Popover
            open={isOpen}
            onOpenChange={() => toggleFilterPopover(!isOpen)}
        >
            <PopoverTrigger asChild>
                <Button
                    variant="outline"
                    className="h-[40px] w-fit cursor-pointer font-normal dark:bg-[#0C0E12]"
                >
                    <FilterLinesIcon /> Filters
                </Button>
            </PopoverTrigger>
            <PopoverContent
                side="bottom"
                className="z-50 ml-5 flex h-auto w-[120px] flex-col rounded-[8px] p-0 md:w-auto dark:bg-[#0C0E12]"
            >
                {children}
            </PopoverContent>
        </Popover>
    );
};

export default FilterPopover;
