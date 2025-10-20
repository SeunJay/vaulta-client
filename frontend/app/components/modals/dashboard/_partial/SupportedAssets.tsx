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
import { FormattedAccount } from "@/apiSlices/accounts/accountsAPI.types";
import { Spinner } from "@/components/ui/Spinner";

const INITIAL_CRYPTO_ASSETS = [
    {
        name: "USDT",
        icon: <USDTIcon />,
        networks: {
            eth: false,
            trn: false,
        },
    },
    {
        name: "USDC",
        icon: <USDCIcon />,
        networks: {
            eth: false,
            trn: false,
        },
    },
];

interface Group {
    name: string;
    networks: {
        eth: boolean;
        trn: boolean;
    };
}

interface CryptoAssetState {
    name: string;
    icon: React.ReactNode;
    isERC20Selected: boolean;
    isTRC20Selected: boolean;
    networks: {
        eth: boolean;
        trn: boolean;
    };
}

interface Props {
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const NETWORKS = [
    { code: "e", label: "ERC20", field: "isERC20Selected" },
    { code: "t", label: "TRC20", field: "isTRC20Selected" },
];

const groupAssetsByCurrency = (assets: FormattedAccount[]): Group[] => {
    const grouped = assets.reduce<Record<string, Group>>((acc, asset) => {
        const currency = asset.currency;
        const network = asset.network;

        if (!acc[currency]) {
            acc[currency] = {
                name: currency,
                networks: {
                    eth: false,
                    trn: false,
                },
            };
        }

        if (network === "ERC20") {
            acc[currency].networks.eth = true;
        }

        if (network === "TRC20") {
            acc[currency].networks.trn = true;
        }

        return acc;
    }, {});

    return Object.values(grouped);
};

const SupportedAssets = ({
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Props) => {
    const { allAccounts } = useFetchAllAccounts();
    const createdAssetCurrencies = allAccounts.map(account => account.currency);
    const assets = allAccounts.filter(account => account.network !== "");

    const groups = groupAssetsByCurrency(assets);

    const [searchTerm, setSearchTerm] = useState("");
    const [openItem, setOpenItem] = useState<string | undefined>("");
    const [cryptoAssets, setCryptoAssets] = useState<CryptoAssetState[]>([]);
    const { createCryptoWalletValues, isLoading } =
        useCreateCryptoWalletController({
            handleModalVisibility,
            handleConfirmModalVisibility,
        });

    const initialAssets = useMemo(() => {
        return INITIAL_CRYPTO_ASSETS.map((asset, i) => {
            const name = asset.name;
            const foundGroup = groups.find(group => group.name === name);
            return {
                ...asset,
                networks: {
                    eth: foundGroup ? foundGroup.networks.eth : false,
                    trn: foundGroup ? foundGroup.networks.trn : false,
                },
                isERC20Selected: false,
                isTRC20Selected: false,
            };
        });
    }, [allAccounts]);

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
                    return (
                        <Accordion
                            key={asset.name}
                            type="single"
                            collapsible
                            value={openItem}
                            onValueChange={value => {
                                setOpenItem(value);
                            }}
                        >
                            <AccordionItem value={asset.name}>
                                <AccordionTrigger
                                    className={`flex h-[40px] cursor-pointer rounded-[10px] text-sm font-semibold hover:no-underline ${"bg-white text-[#717680] dark:bg-[#0C0E12] dark:text-[#fff]"}`}
                                >
                                    <div className="flex items-center gap-2 dark:text-[#fff]">
                                        <span className={``}>{asset.icon}</span>

                                        <span className={``}>{asset.name}</span>
                                    </div>
                                </AccordionTrigger>
                                <AccordionContent className="mt-2 flex flex-col gap-2 pb-0">
                                    {Object.values(asset.networks).map(
                                        (val, i) => (
                                            <div
                                                key={NETWORKS[i].label}
                                                className={`flex h-10 cursor-pointer items-center justify-between text-sm font-medium text-[#181D27] hover:bg-[#FAFAFA] dark:text-[#fff] dark:hover:bg-[#181D27] ${val && "!cursor-not-allowed opacity-10"}`}
                                                onClick={() => {
                                                    if (val) return;
                                                    handleNetworkClick(
                                                        asset.name,
                                                        NETWORKS[i].label,
                                                        NETWORKS[i].code,
                                                    );
                                                }}
                                            >
                                                {NETWORKS[i].label}
                                                {asset[
                                                    NETWORKS[i]
                                                        .field as keyof CryptoAssetState
                                                ] && (
                                                    <CheckIcon
                                                        strokeColor="#CA8504"
                                                        width="20"
                                                        height="20"
                                                    />
                                                )}
                                            </div>
                                        ),
                                    )}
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
                        variant="ghost"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] px-[10px] py-[5px] font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        onClick={() => handleModalVisibility(false)}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant="primary"
                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] px-[10px] py-[5px] font-medium text-[#fff] md:h-[42px]"
                        disabled={
                            !createCryptoWalletValues.dirty ||
                            isLoading ||
                            Object.values(createCryptoWalletValues.values).some(
                                value => value === "",
                            )
                        }
                    >
                        {isLoading ? <Spinner /> : "Request Account"}
                    </Button>
                </div>
            </div>
        </form>
    );
};

export default SupportedAssets;
