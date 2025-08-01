const separateNumbers = (x: number | string, separator: string): string =>
    x?.toString()?.replace(/\B(?=(\d{3})+(?!\d))/g, separator);

const formatCash = (
    currencyIcon: string,
    numInp = 0,
    showDecimals = true,
    dp = 2,
): string | number => {
    let decimalPlaces = 2;
    if (Number.isNaN(Number(numInp))) {
        return numInp;
    }

    const num = Number(numInp ?? 0);

    decimalPlaces = num >= 1 ? decimalPlaces : 4;
    const currency = `${currencyIcon ?? ""}`;

    let formatted: string;

    if (showDecimals) {
        const [integer, decimal] = num.toFixed(decimalPlaces).split(".");
        formatted = `${addCommas(integer)}.${decimal}`;
    } else {
        formatted = addCommas(Math.floor(num).toString());
    }

    return currency + formatted;
};

const addCommas = (value: string): string => {
    return value.replace(/\B(?=(\d{3})+(?!\d))/g, ",");
};

export const hiddenCharacter = (
    char: string,
    hiddenFormatChar = "*",
): string => {
    const repeatedChar = hiddenFormatChar.repeat(char.length);
    if (repeatedChar.length < 3) return hiddenFormatChar.repeat(3);
    return repeatedChar;
};

export default formatCash;
