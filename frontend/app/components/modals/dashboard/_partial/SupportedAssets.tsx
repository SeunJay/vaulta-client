import React, { useEffect, useMemo, useState } from "react";
import { Button } from "@/components/ui/button";
import SearchBar from "@/components/form/input/SearchBar";
import {
    Accordion,
    AccordionContent,
    AccordionItem,
    AccordionTrigger,
} from "@/components/ui/accordion";
import CheckIcon from "@/components/svg_components/CheckIcon";
import USDTIcon from "@/components/svg_components/USDTIcon";
import USDCIcon from "@/components/svg_components/USDCIcon";
import useCreateCryptoWalletController from "./useCreateCrypoWalletController";
import useFetchAllAccounts from "@/hooks/accounts/useFetchAllAccounts";

const INITIAL_CRYPTO_ASSETS = [
    { name: "USDT", icon: <USDTIcon /> },
    { name: "USDC", icon: <USDCIcon /> },
];

interface CryptoAssetState {
    name: string;
    icon: React.ReactNode;
    isERC20Selected: boolean;
    isTRC20Selected: boolean;
}

interface Props {
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const NETWORKS = [
    { code: "e", label: "ERC20", field: "isERC20Selected" },
    { code: "t", label: "TRC20", field: "isTRC20Selected" },
];

const SupportedAssets = ({
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Props) => {
    const { allAccounts } = useFetchAllAccounts();
    const createdAssetCurrencies = allAccounts.map(account => account.currency);
    console.log(createdAssetCurrencies, " createdAssetCurrencies");

    const [searchTerm, setSearchTerm] = useState("");
    const [openItem, setOpenItem] = useState<string | undefined>("");
    const [cryptoAssets, setCryptoAssets] = useState<CryptoAssetState[]>([]);
    const { createCryptoWalletValues, isLoading } =
        useCreateCryptoWalletController({
            handleModalVisibility,
            handleConfirmModalVisibility,
        });

    const initialAssets = useMemo(() => {
        return INITIAL_CRYPTO_ASSETS.map(asset => ({
            ...asset,
            isERC20Selected: false,
            isTRC20Selected: false,
        }));
    }, []);

    console.log(cryptoAssets, " cryptoAssets");

    useEffect(() => {
        if (!searchTerm) {
            setCryptoAssets(initialAssets);
        } else {
            const filtered = initialAssets.filter(asset =>
                asset.name.toLowerCase().includes(searchTerm.toLowerCase()),
            );
            setCryptoAssets(filtered);
        }
    }, [searchTerm, initialAssets]);

    const toggleNetworkSelection = (token: string, networkCode: string) => {
        const updated = cryptoAssets.map(asset => {
            if (asset.name === token) {
                return {
                    ...asset,
                    isERC20Selected: networkCode === "e",
                    isTRC20Selected: networkCode === "t",
                };
            }
            return {
                ...asset,
                isERC20Selected: false,
                isTRC20Selected: false,
            };
        });
        setCryptoAssets(updated);
    };

    const handleNetworkClick = (token: string, label: string, code: string) => {
        createCryptoWalletValues.setFieldValue("token", token);
        createCryptoWalletValues.setFieldValue("network", label);

        createCryptoWalletValues.setTouched({
            token: true,
            network: true,
        });
        toggleNetworkSelection(token, code);
    };

    return (
        <form
            className="flex w-full flex-col gap-[20px]"
            onSubmit={createCryptoWalletValues.handleSubmit}
        >
            <SearchBar
                onSearch={setSearchTerm}
                placeholder="Search crypto asset"
            />

            <section className="flex h-auto w-full flex-col gap-[8px]">
                <h2 className="text-[14px] font-medium text-[#181D27] dark:text-[#fff]">
                    Assets
                </h2>
                {cryptoAssets.map(asset => {
                    const isAssetCreated = createdAssetCurrencies.includes(
                        asset.name,
                    );

                    return (
                        <Accordion
                            key={asset.name}
                            type="single"
                            collapsible
                            value={openItem}
                            onValueChange={value => {
                                if (!isAssetCreated) setOpenItem(value);
                            }}
                        >
                            <AccordionItem value={asset.name}>
                                <AccordionTrigger
                                    className={`flex h-[40px] cursor-pointer rounded-[10px] text-sm font-semibold hover:no-underline ${
                                        isAssetCreated
                                            ? "cursor-not-allowed"
                                            : "bg-white text-[#717680] dark:bg-[#0C0E12] dark:text-[#fff]"
                                    }`}
                                >
                                    <div className="flex items-center gap-2 dark:text-[#fff]">
                                        <span
                                            className={`${isAssetCreated ? "opacity-25" : ""}`}
                                        >
                                            {asset.icon}
                                        </span>

                                        <span
                                            className={`${isAssetCreated ? "opacity-25" : ""}`}
                                        >
                                            {asset.name}
                                        </span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="mt-2 flex flex-col gap-2 pb-0">
                                    {NETWORKS.map(({ label, code, field }) => (
                                        <div
                                            key={label}
                                            className={`flex h-10 cursor-pointer items-center justify-between text-sm font-medium text-[#181D27] hover:bg-[#FAFAFA] dark:text-[#fff] dark:hover:bg-[#181D27] ${createdAssetCurrencies.includes(
                                                asset.name &&
                                                    "cursor-not-allowed opacity-10",
                                            )}`}
                                            onClick={() => {
                                                if (
                                                    createdAssetCurrencies.includes(
                                                        asset.name,
                                                    )
                                                )
                                                    return;
                                                handleNetworkClick(
                                                    asset.name,
                                                    label,
                                                    code,
                                                );
                                            }}
                                        >
                                            {label}
                                            {asset[
                                                field as keyof CryptoAssetState
                                            ] && (
                                                <CheckIcon
                                                    strokeColor="#CA8504"
                                                    width="20"
                                                    height="20"
                                                />
                                            )}
                                        </div>
                                    ))}
                                </AccordionContent>
                            </AccordionItem>
                        </Accordion>
                    );
                })}
            </section>

            <div className="mx-auto mt-3 flex w-full flex-col gap-4">
                <div className="flex justify-start gap-2.5">
                    <Button
                        type="button"
                        className="!h-[40px] w-full flex-1 cursor-pointer rounded-[8px] border !bg-[#fff] text-[14px] !text-[#414651]"
                        onClick={() => handleModalVisibility(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        className="!h-[40px] w-full flex-1 cursor-pointer rounded-[8px] bg-[#EAAA08] text-[14px] !text-[#fff] hover:bg-[#EAAA08]"
                        disabled={
                            !createCryptoWalletValues.dirty ||
                            isLoading ||
                            Object.values(createCryptoWalletValues.values).some(
                                value => value === "",
                            )
                        }
                    >
                        {isLoading ? "loading..." : "Request Account"}
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default SupportedAssets;
