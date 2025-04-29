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
