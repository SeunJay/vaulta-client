import { format, formatDistanceToNow, parseISO } from "date-fns";
import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";
import { GenericObject } from "@/types";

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
