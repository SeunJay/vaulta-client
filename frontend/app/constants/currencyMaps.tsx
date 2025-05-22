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

export const currencyNameToCountry: Record<string, string> = {
    NGN: "Nigeria",
    USD: "United States",
    USDT: "United States",
    USDC: "United States",
    GBP: "United Kingdom",
};

export const currencyCodeToFlag: Record<string, React.ReactNode> = {
    NGN: <NGNFlagIcon />,
    USD: <USDFlagIcon />,
    USDT: <USDTIcon width="40" height="40" />,
    USDC: <USDCIcon width="16" height="16" />,
    GBP: <GBPFlagIcon />,
};

export const accountSwitcherMap: Record<string, React.ReactNode> = {
    NGN: <NGNFlagIcon width="40" height="40" />,
    USD: <USDFlagIcon width="40" height="40" />,
    USDT: <USDTIcon width="40" height="40" />,
    USDC: <USDCIcon width="40" height="40" />,
    GBP: <GBPFlagIcon width="40" height="40" />,
};
