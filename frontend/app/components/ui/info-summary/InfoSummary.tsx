import SmallCopyIcon from "@/components/svg_components/SmallCopyIcon";
import { truncateText } from "@/lib/utils";
import { Check } from "lucide-react";
import { useState } from "react";

interface InfoSummaryProps {
    heading: string;
    value: string;
    isCopy?: boolean;
    isLengthy?: boolean;
    textLimit?: number;
}

const InfoSummary = ({
    heading,
    value,
    isCopy,
    textLimit = 15,
    isLengthy = true,
}: InfoSummaryProps) => {
    const [isCopied, setIsCopied] = useState(false);

    const handleCopy = async (textToCopy: string) => {
        try {
            await navigator.clipboard.writeText(textToCopy);
            setIsCopied(true);

            setTimeout(() => setIsCopied(false), 1500); // reset copied message
        } catch (err) {
            console.error("Failed to copy: ", err);
        }
    };
    
    return (
        <div className="flex w-full items-center justify-between">
            <h2 className="m-0 text-[14px] font-normal text-[#535862]">
                {heading}
            </h2>
            <h2 className="m-0 line-clamp-2 flex items-center gap-[5px] text-[14px] font-medium text-wrap text-[#181D27] md:gap-[7px] dark:text-[#fff]">
                {isLengthy ? truncateText(value, textLimit) : value}
                {isCopy && (
                    <button
                        className="cursor-pointer"
                        onClick={() => handleCopy(value)}
                    >
                        {isCopied ? (
                            <Check color="#067647" size={15} />
                        ) : (
                            <SmallCopyIcon />
                        )}
                    </button>
                )}
            </h2>
        </div>
    );
};

export default InfoSummary;
