import { clsx, type ClassValue } from "clsx";
import { twMerge } from "tailwind-merge";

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
