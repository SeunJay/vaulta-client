import GBPFlagIcon from "@/components/svg_components/GBPFlagIcon";
import HouseIcon from "@/components/svg_components/HouseIcon";
import MobileIcon from "@/components/svg_components/MobileIcon";
import NGNFlagIcon from "@/components/svg_components/NGNFlagIcon";
import StackedCoinsIcon from "@/components/svg_components/StackedCoinsIcon";
import USDCIcon from "@/components/svg_components/USDCIcon";
import USDFlagIcon from "@/components/svg_components/USDFlagIcon";
import USDTIcon from "@/components/svg_components/USDTIcon";
import ZARFlagIcon from "@/components/svg_components/ZARFlagIcon";

export const currencyNameToSymbol: Record<string, string> = {
    NGN: "₦",
    USD: "$",
    USDT: "$",
    USDC: "$",
    GBP: "£",
    EUR: "€",
    ZAR: "R",
};

export const currencyNameToCountry: Record<string, string> = {
    NGN: "Nigeria",
    USD: "United States",
    USDT: "United States",
    USDC: "United States",
    GBP: "United Kingdom",
    ZAR: "South Africa",
    XOF: "Ivory Coast",
    XAF: "Cameroon",
};

export const fxPaymentMethodToName: Record<string, string> = {
    NGN: "NGN",
    USDT: "USDT",
    USDC: "USDC",
    bank: "Bank Transfer",
    asset: "Asset Transfer",
    mobile: "Mobile Money Transfer",
};

export const currencyCodeToFlag: Record<string, React.ReactNode> = {
    NGN: <NGNFlagIcon />,
    ZAR: <ZARFlagIcon />,
    USD: <USDFlagIcon />,
    USDT: <USDTIcon width="40" height="40" />,
    USDC: <USDCIcon width="16" height="16" />,
    GBP: <GBPFlagIcon />,
};

export const accountSwitcherMap: Record<string, React.ReactNode> = {
    NGN: <NGNFlagIcon width="40" height="40" />,
    ZAR: <ZARFlagIcon width="40" height="40" />,
    USD: <USDFlagIcon width="40" height="40" />,
    USDT: <USDTIcon width="40" height="40" />,
    USDC: <USDCIcon width="40" height="40" />,
    GBP: <GBPFlagIcon width="40" height="40" />,
};

type IconProps = {
    width?: string;
    height?: string;
};

export const paymentMethodToIconMap: Record<
    string,
    (props?: IconProps) => React.ReactNode
> = {
    bank: ({ width = "16", height = "16" } = {}) => (
        <HouseIcon width={width} height={height} />
    ),
    asset: ({ width = "16", height = "16" } = {}) => (
        <StackedCoinsIcon width={width} height={height} />
    ),
    mobile: ({ width = "16", height = "16" } = {}) => (
        <MobileIcon width={width} height={height} />
    ),
    NGN: ({ width = "16", height = "16" } = {}) => (
        <NGNFlagIcon width={width} height={height} />
    ),
    USDT: ({ width = "16", height = "16" } = {}) => (
        <USDTIcon width={width} height={height} />
    ),
    USDC: ({ width = "16", height = "16" } = {}) => (
        <USDCIcon width={width} height={height} />
    ),
};
