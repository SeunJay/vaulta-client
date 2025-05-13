import GBPFlagIcon from "@/components/svg_components/GBPFlagIcon";
import NGNFlagIcon from "@/components/svg_components/NGNFlagIcon";
import USDCIcon from "@/components/svg_components/USDCIcon";
import USDFlagIcon from "@/components/svg_components/USDFlagIcon";
import USDTIcon from "@/components/svg_components/USDTIcon";

export const currencyNameToSymbol: Record<string, string> = {
    NGN: "₦",
    USD: "$",
    USDT: "$",
    USDC: "$",
    GBP: "£",
    CAD: "$",
};

export const currencyCodeToFlag: Record<string, React.ReactNode> = {
    NGN: <NGNFlagIcon />,
    USD: <USDFlagIcon />,
    USDT: <USDTIcon width="16" height="16" />,
    USDC: <USDCIcon width="16" height="16" />,
    GBP: <GBPFlagIcon />,
};
