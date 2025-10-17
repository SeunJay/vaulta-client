import React, { useEffect, useState } from "react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/form/input/SearchBar";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import CheckIcon from "@/components/svg_components/CheckIcon";
import { useTheme } from "@/context/ThemeContext";
import { useCreateAccountMutation } from "@/apiSlices/accounts/accountAPISlice";
import { toast } from "react-toastify";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";
import { Spinner } from "@/components/ui/Spinner";

interface Props {
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

interface SupportedCurrencyProps {
    name: string;
    clickedCurrency: string;
    isCurrencyPresent: boolean;
    handleCurrencyChange: (currency: string) => void;
}

const SupportedCurrency = ({
    name,
    clickedCurrency,
    handleCurrencyChange,
    isCurrencyPresent,
}: SupportedCurrencyProps) => {
    const { theme } = useTheme();

    return (
        <div
            className={`flex h-[40px] cursor-pointer items-center justify-between gap-[8px] px-1.5 hover:bg-[#FAFAFA] dark:bg-[#0c0d0f] dark:hover:bg-[#181D27] ${isCurrencyPresent && "!cursor-not-allowed opacity-20"} ${name === clickedCurrency && theme === "dark" ? "bg-[#181D27]" : ""}`}
            onClick={() => {
                if (isCurrencyPresent) return;
                handleCurrencyChange(name);
            }}
        >
            {" "}
            <div className="flex items-center gap-[8px]">
                <span className="flex h-[24px] w-[24px] items-center justify-center rounded-full">
                    <Image
                        src={`data:image/png;base64,${countryNameToFlagMap[name]}`}
                        alt="country flag"
                        width={24}
                        height={24}
                        className="h-[24px] w-[24px] rounded-full"
                    />
                </span>
                <h2 className="m-0 text-[14px] font-semibold text-[#717680] dark:text-[#fff]">
                    {name}
                </h2>
            </div>
            {name === clickedCurrency && (
                <CheckIcon strokeColor="#CA8504" width="20" height="20" />
            )}
        </div>
    );
};

const SupportedCurrencies = ({
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Props) => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const supportedCurrencies = Object.entries(currencyDetails ?? {})
        .filter(
            ([key, value]) =>
                value.status === "active" && value.has_minor && key,
        )
        .map(([key]) => key);
    const [clickedCurrency, setClickedCurrency] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const originalCurrencies = supportedCurrencies; // ✅ no useState needed here
    const [currencies, setCurrencies] = useState(supportedCurrencies);
    const { allAccounts } = useFetchAllAccounts();

    const createdAcctCurrencies = allAccounts.map(account => account.currency);

    const [createAccount, { isLoading }] = useCreateAccountMutation();

    const handleCreateAccount = async (e: React.FormEvent) => {
        e.preventDefault();

        try {
            await createAccount({ currency: clickedCurrency }).unwrap();
            handleModalVisibility(false);
            handleConfirmModalVisibility(true);
        } catch (error: any) {
            toast.error(error.data.message);
        }
    };

    const handleSearch = (query: string) => {
        setSearchTerm(query);
    };

    useEffect(() => {
        if (!searchTerm) return setCurrencies(originalCurrencies);

        const filteredCurrencies = originalCurrencies.filter(currency =>
            currency.toLowerCase().includes(searchTerm.toLowerCase()),
        );

        setCurrencies(filteredCurrencies);
    }, [searchTerm]);

    const handleCurrencyChange = (currency: string) => {
        setClickedCurrency(currency);
    };

    return (
        <form className="no-scrollbar flex h-[300px] w-full flex-col gap-[20px] overflow-y-auto md:h-auto">
            <SearchBar
                onSearch={handleSearch}
                placeholder="Search currency"
                className=""
            />

            <section className="flex h-auto w-full flex-col gap-[8px]">
                <h2 className="text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    Currencies
                </h2>

                <div className="flex flex-col gap-[12px]">
                    {currencies.map(currency => (
                        <SupportedCurrency
                            name={currency}
                            key={currency}
                            clickedCurrency={clickedCurrency}
                            isCurrencyPresent={createdAcctCurrencies.includes(
                                currency,
                            )}
                            handleCurrencyChange={handleCurrencyChange}
                        />
                    ))}
                </div>
            </section>

            <div className="mx-auto mt-[12px] flex w-full flex-col gap-[18px]">
                <div className="flex !justify-start gap-2.5">
                    <Button
                        type="button"
                        variant="ghost"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        onClick={() => {
                            handleModalVisibility(false);
                        }}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] px-[10px] py-[5px] font-medium text-[#fff] md:h-[42px]"
                        onClick={handleCreateAccount}
                        disabled={!clickedCurrency || isLoading}
                    >
                        {isLoading ? <Spinner /> : "Request Account"}
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default SupportedCurrencies;
