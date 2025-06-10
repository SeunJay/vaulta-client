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
    const dayCounts: Record<string, number> = {};
    const firstOccurrenceMap: Record<string, ExchangeRateDataPoint> = {};

    data.forEach(item => {
        if (!daySums[item.day]) {
            daySums[item.day] = 0;
            dayCounts[item.day] = 0;
            firstOccurrenceMap[item.day] = item;
        }
        daySums[item.day] += item.amount;
        dayCounts[item.day] += 1;
    });

    const result: ExchangeRateDataPoint[] = Object.keys(daySums).map(day => {
        const avg = daySums[day] / dayCounts[day];
        return {
            ...firstOccurrenceMap[day],
            amount: avg,
        };
    });

    return result.reverse();
};

export const assignBackgroundColors = (
    beneficiaries: Beneficiary[],
): FormattedBeneficiary[] =>
    beneficiaries.map((b, i) => ({
        ...b,
        backgroundColor: hexColors[i % hexColors.length],
    }));

export const getRelativeTime = (date: Date | string): string => {
    return formatDistanceToNow(new Date(date), { addSuffix: true });
};
