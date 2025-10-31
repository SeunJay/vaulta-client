import axios from "axios";
import { format, formatDistanceToNow, parseISO } from "date-fns";
import { parsePhoneNumberFromString } from "libphonenumber-js";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { GenericObject } from "@/types";
import { ExchangeRateDataPoint } from "@/apiSlices/exchange-rates/exchangeRatesAPI.types";
import { hexColors } from "@/constants";
import {
    Beneficiary,
    FormattedBeneficiary,
} from "@/apiSlices/beneficiary/beneficiaryAPI.types";

export function cn(...inputs: ClassValue[]) {
    return twMerge(clsx(inputs));
}

export const truncateText = (text: string, limit = 10) => {
    return text.length > 15 ? `${text.slice(0, limit)}...` : text;
};

export const hasAtLeastFiveDecimalPlaces = (num: number): boolean => {
    const decimalPart = num.toString().split(".")[1];
    return decimalPart ? decimalPart.length >= 5 : false;
};

export const formatNumber = (value: number): number => {
    if (value > 0 && Number.isInteger(value)) {
        // Condition 1: Positive integer
        return parseFloat(value.toFixed(2));
    } else if (value > 0 && value < 1) {
        // Condition 2: Positive number < 1
        return parseFloat(value.toFixed(5));
    } else {
        // Condition 3: All other cases
        return parseFloat(value.toFixed(2));
    }
};

export const formatNumberWithCommas = (num: number | string): string => {
    return num.toLocaleString("en-US");
};

export const getNameInitials = (name: string) => {
    const nameParts = name.split(" ");

    return `${nameParts[0]
        .charAt(0)
        .toUpperCase()}${nameParts.length > 1 ? nameParts[1].charAt(0).toUpperCase() : ""}`;
};

export const removeEmptyObjectKeys = (obj: GenericObject) => {
    let finalObj = {};
    for (const key in obj) {
        if (obj[key] !== "") {
            finalObj = {
                ...finalObj,
                [key]: obj[key],
            };
        }
    }

    return finalObj;
};

export const capitalizeFirstLetter = (str: string): string => {
    if (!str) return "";
    return str.charAt(0).toUpperCase() + str.slice(1);
};

export const formatDateAsText = (date: string) => {
    return format(parseISO(date), "MMMM do yyyy");
};

export const fetchFileFromUrl = async (url: string) => {
    if (!url) return null;
    try {
        const response = await fetch(url);
        const blob = await response.blob();
        return new File([blob], url.split("/").pop() || "file", {
            type: blob.type,
        });
    } catch (error) {
        console.error("Error fetching file:", error);
        return null;
    }
};

export const downloadFile = async (fileUrl: string) => {
    if (!fileUrl) return;
    try {
        const response = await axios.get(fileUrl, { responseType: "blob" });
        const url = window.URL.createObjectURL(new Blob([response.data]));
        const link = document.createElement("a");
        link.href = url;
        link.download = fileUrl.split("/").pop() || "downloaded-file";
        document.body.appendChild(link);
        link.click();
        link.remove();
        window.URL.revokeObjectURL(url);
    } catch (error) {
        console.error("Error downloading file:", error);
    }
};

export const getFileExtension = (url: string): string => {
    try {
        const pathname = new URL(url).pathname;
        const lastSegment = pathname.split("/").pop();
        const extension = lastSegment?.split(".").pop();

        // Ensure there's an extension and it's not the full filename
        if (extension && extension !== lastSegment) {
            return extension.toLowerCase();
        }

        return "";
    } catch (error) {
        console.error("Invalid URL:", error);
        return "";
    }
};

export const getCountryByPhoneNumber = (phoneNumber: string): string | null => {
    try {
        const phone = parsePhoneNumberFromString(phoneNumber);
        return phone?.country ?? null;
    } catch (error) {
        console.error("Invalid phone number:", error);
        return null;
    }
};

export const averageAmountsByDay = (
    data: ExchangeRateDataPoint[],
): ExchangeRateDataPoint[] => {
    const daySums: Record<string, number> = {};
    const latestDaySum: Record<string, number> = {};
    const dayCounts: Record<string, number> = {};
    const firstOccurrenceMap: Record<string, ExchangeRateDataPoint> = {};

    data.forEach(item => {
        if (!daySums[item.day]) {
            daySums[item.day] = 0;
            dayCounts[item.day] = 0;
            firstOccurrenceMap[item.day] = item;
            latestDaySum[item.day] = item.amount;
        }
        daySums[item.day] += item.amount;
        dayCounts[item.day] += 1;
        latestDaySum[item.day] = item.amount;
    });

    const result: ExchangeRateDataPoint[] = Object.keys(daySums).map(day => {
        const avg = daySums[day] / dayCounts[day];
        return {
            ...firstOccurrenceMap[day],
            // amount: formatToTwoDecimalPlaces(avg),
        };
    });

    return result.reverse();
};

export const assignBackgroundColors = (
    beneficiaries: Beneficiary[],
): FormattedBeneficiary[] =>
    beneficiaries.map((b, i) => ({
        ...b,
        customId: "",
        backgroundColor: hexColors[i % hexColors.length],
    }));

export const getRelativeTime = (date: Date | string): string => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
};

export const parseCurrencyString = (value: string): number => {
    if (!value) return 0;

    // Remove commas
    const normalized = value.replace(/,/g, "");

    // Convert to number
    const result = parseFloat(normalized);

    if (isNaN(result)) {
        throw new Error(`Invalid currency value: ${value}`);
    }

    return result;
};

export const formatNumberShort = (
    num: number,
    decimals: number = 1,
): string => {
    if (num === null || num === undefined || isNaN(num)) return "0";

    const absNum = Math.abs(num);
    const sign = num < 0 ? "-" : "";

    const units = [
        { value: 1e12, symbol: "t" },
        { value: 1e9, symbol: "b" },
        { value: 1e6, symbol: "m" },
        { value: 1e3, symbol: "k" },
    ];

    for (const unit of units) {
        if (absNum >= unit.value) {
            const formatted = (absNum / unit.value)
                .toFixed(decimals)
                .replace(/\.0+$/, "");
            return `${sign}${formatted}${unit.symbol}`;
        }
    }

    return `${sign}${num}`;
};

export const formatToHumanTime = (isoString: string): string => {
    const date = new Date(isoString);

    if (isNaN(date.getTime())) {
        throw new Error(`Invalid date string: ${isoString}`);
    }

    let hours = date.getHours();
    const minutes = date.getMinutes();
    const period = hours >= 12 ? "pm" : "am";

    hours = hours % 12 || 12; // Convert to 12-hour format

    const paddedMinutes = minutes.toString().padStart(2, "0");

    return `${hours}:${paddedMinutes} ${period}`;
};

export const formatToTwoDecimalPlaces = (value: number): number => {
    return parseFloat(value.toFixed(2));
};

export const getPathPrefix = (pathname: string): string => {
    const match = pathname.match(/^([^\/]+)/);
    return match ? match[1] : "";
};

export const formFilterQuery = (filter: GenericObject) => {
    const query = Object.entries(filter)
        .flatMap(([key, value]) => {
            if (key === "endDate") {
                return [`created_at|lt|${value}`];
            } else if (key === "startDate") {
                return [`created_at|gt|${value}`];
            } else if (Array.isArray(value)) {
                return value.map(el => `${key}|eq|${el}`);
            } else {
                return [`${key}|eq|${value}`];
            }
        })
        .join(":");

    return `filter=${query}&logic=and`;
};

export const formatParams = (filter: GenericObject) => {
    let params = "";
    Object.entries(filter).forEach(([key, value]) => {
        params += `&${key}=${value}`;
    });

    return params;
};
