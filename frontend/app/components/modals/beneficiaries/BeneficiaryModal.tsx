import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";

import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import CustomBaseModal from "../CustomBaseModal";
import CloseIcon from "@/components/svg_components/CloseIcon";
import useAddBeneficiaryController from "./_partial/useAddBeneficiaryController";
import {
    countries,
    cryptoAssetsOptions,
    cryptoNetworksOptions,
    supportedCurrencies,
} from "@/constants";
import CustomCountryDropdown from "@/components/form/CustomCountryDropdown";
import {
    countryNameToCurrencyCodeMap,
    countryNameToSupportedCurrenciesMap,
} from "@/constants/maps";
import ACHSwiftTabs from "./_partial/ACHSwiftTabs";
import LocalSwiftTabs from "./_partial/LocalSwiftTabs";
import NGNTab from "./_partial/NGNTab";
import SwiftTab from "./_partial/SwiftTab";
import { currencyNameToCountry } from "@/constants/currencyMaps";
import { useLazyFetchAccountNameQuery } from "@/apiSlices/banks/banksAPISlice";
import { beneficiaryAddressRequiredMethods } from "./_partial/validationSchema";
import Dropdown from "@/components/form/Dropdown";
import CustomCurrencyDropdown from "@/components/form/CustomCurrencyDropdown";

interface Props {
    isOpen: boolean;
    isDisabled?: boolean;
    currencyCode: string;
    handleModalVisibility: (status: boolean) => void;
    handleConfirmModalVisibility: (status: boolean) => void;
}

const currencyCodeToPaymentMethodMap: Record<string, string> = {
    USD: "ach",
    GBP: "swift",
    NGN: "nuban",
    USDC: "crypto",
    USDT: "crypto",
};

const BeneficiaryModal = ({
    isOpen,
    isDisabled = true,
    currencyCode,
    handleModalVisibility,
    handleConfirmModalVisibility,
}: Props) => {
    const [currencies, setCurrencies] = useState(supportedCurrencies);
    const { addBeneficiaryForm, isLoading, isSuccess, resetForm } =
        useAddBeneficiaryController({
            currencyCode,
        });

    const selectedCurrency = addBeneficiaryForm.values.currency;

    useEffect(() => {
        if (currencyCode) {
            addBeneficiaryForm.setFieldValue("currency", currencyCode);
        } else {
            addBeneficiaryForm.setFieldValue("currency", "USD");
        }
    }, [currencyCode]);

    const [triggerFetchAccountName, { data }] = useLazyFetchAccountNameQuery();

    useEffect(() => {
        if (isSuccess) {
            resetForm();
            handleConfirmModalVisibility(true);
            handleModalVisibility(false);
        }
    }, [isSuccess]);

    useEffect(() => {
        if (
            addBeneficiaryForm.values.account_number.length === 10 &&
            addBeneficiaryForm.values.bank_code
        ) {
            triggerFetchAccountName({
                account_number: addBeneficiaryForm.values.account_number,
                bank_code: addBeneficiaryForm.values.bank_code,
            });
        } else {
            addBeneficiaryForm.setFieldValue("account_name", "");
        }
    }, [
        addBeneficiaryForm.values.account_number,
        addBeneficiaryForm.values.bank_code,
    ]);

    useEffect(() => {
        if (!data) return;
        const accountName = data.data.account_name;

        addBeneficiaryForm.setFieldValue("account_name", accountName);
    }, [data]);

    const paymentMethod = addBeneficiaryForm.values.payment_method;

    const selectedCountry =
        countryNameToCurrencyCodeMap[addBeneficiaryForm.values.country];

    useEffect(() => {
        addBeneficiaryForm.setFieldValue(
            "payment_method",
            currencyCodeToPaymentMethodMap[currencyCode || "USD"],
        );
    }, [currencyCode]);

    const handlePaymentMethodChange = (method: string) => {
        addBeneficiaryForm.setFieldValue("payment_method", method);
    };

    useEffect(() => {
        if (addBeneficiaryForm.values.country.length === 0) return;

        const selectedCountry =
            countryNameToCurrencyCodeMap[addBeneficiaryForm.values.country];
        const updatedCurrencies =
            countryNameToSupportedCurrenciesMap[selectedCountry];

        setCurrencies(
            updatedCurrencies ?? countryNameToSupportedCurrenciesMap["USD"],
        );
    }, [addBeneficiaryForm.values.country]);

    const renderPaymentMethodTab = () => {
        if (selectedCountry === "USD" && selectedCurrency === "USD") {
            return (
                <ACHSwiftTabs
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                />
            );
        }

        if (
            (selectedCountry === "GBP" && selectedCurrency === "USD") ||
            (selectedCountry === "GBP" && selectedCurrency === "EUR")
        ) {
            return (
                <LocalSwiftTabs
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                    tabToHide="faster-payment"
                />
            );
        }

        if (selectedCountry === "GBP" && selectedCurrency === "GBP") {
            return (
                <LocalSwiftTabs
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                />
            );
        }

        if (selectedCountry === "NGN" && selectedCurrency === "NGN") {
            return (
                <NGNTab
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                />
            );
        }

        if (
            selectedCountry?.length > 0 &&
            selectedCountry !== selectedCurrency
        ) {
            return (
                <SwiftTab
                    addBeneficiaryFormik={addBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                />
            );
        }

        return null;
    };

    return (
        <CustomBaseModal
            isOpen={isOpen}
            onClickAway={() => {}}
            modalClassName="bg-[white] p-[30px] w-full dark:border-[#373A41]"
            modalContentClassName="w-full md:max-w-[480px] pb-[40px] p-[20px] z-[200px] rounded-[15px]"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                    Add Beneficiary
                </h2>

                <span
                    className="cursor-pointer"
                    onClick={() => handleModalVisibility(false)}
                >
                    <CloseIcon />
                </span>
            </div>

            <form
                className="no-scrollbar mt-[20px] h-[500px] overflow-auto md:h-[600px]"
                onSubmit={addBeneficiaryForm.handleSubmit}
            >
                <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
                    Details
                </h2>

                <div className="mt-[10px] flex flex-col gap-[24px]">
                    <section className="flex h-auto w-full flex-col gap-[20px]">
                        {currencyCodeToPaymentMethodMap[selectedCurrency] !==
                            "crypto" && (
                            <div className="flex w-full flex-col gap-[7px]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Account Name
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="account_name"
                                    value={
                                        addBeneficiaryForm.values.account_name
                                    }
                                    onChange={addBeneficiaryForm.handleChange}
                                    placeholder="Enter name"
                                    type="text"
                                    error={
                                        addBeneficiaryForm?.errors?.account_name
                                            ?.length
                                            ? addBeneficiaryForm?.errors
                                                  ?.account_name?.length > 0
                                            : false
                                    }
                                    hint={
                                        addBeneficiaryForm?.errors?.account_name
                                    }
                                    disabled={
                                        addBeneficiaryForm.values
                                            .payment_method === "nuban"
                                    }
                                />
                            </div>
                        )}

                        {currencyCodeToPaymentMethodMap[selectedCurrency] ===
                            "crypto" && (
                            <>
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Wallet Name
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Input
                                        name="wallet_name"
                                        value={
                                            addBeneficiaryForm.values
                                                .wallet_name
                                        }
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        placeholder="Enter name"
                                        type="text"
                                        error={
                                            addBeneficiaryForm?.errors
                                                ?.wallet_name?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.wallet_name?.length > 0
                                                : false
                                        }
                                        hint={
                                            addBeneficiaryForm?.errors
                                                ?.wallet_name
                                        }
                                    />
                                </div>
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Asset
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Dropdown
                                        name="asset"
                                        options={cryptoAssetsOptions}
                                        selected={
                                            addBeneficiaryForm.values.asset
                                        }
                                        handleSelected={() => {}}
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        hint={addBeneficiaryForm?.errors?.asset}
                                        error={
                                            addBeneficiaryForm?.errors?.asset
                                                ?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.asset?.length > 0
                                                : false
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Network
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Dropdown
                                        name="network"
                                        options={cryptoNetworksOptions}
                                        selected={
                                            addBeneficiaryForm.values.network
                                        }
                                        handleSelected={() => {}}
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            addBeneficiaryForm?.errors?.network
                                        }
                                        error={
                                            addBeneficiaryForm?.errors?.network
                                                ?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.network?.length > 0
                                                : false
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Wallet Address
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Input
                                        name="wallet_address"
                                        value={
                                            addBeneficiaryForm.values
                                                .wallet_address
                                        }
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            addBeneficiaryForm?.errors
                                                ?.wallet_address?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.wallet_address?.length >
                                                  0
                                                : false
                                        }
                                        hint={
                                            addBeneficiaryForm?.errors
                                                ?.wallet_address
                                        }
                                    />
                                </div>
                            </>
                        )}

                        {currencyCodeToPaymentMethodMap[selectedCurrency] !==
                            "crypto" && (
                            <>
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Country
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <CustomCountryDropdown
                                        name="country"
                                        options={countries}
                                        defaultSelected={
                                            currencyNameToCountry[
                                                selectedCurrency
                                            ]
                                        }
                                        selected={
                                            addBeneficiaryForm.values.country ||
                                            currencyNameToCountry[
                                                selectedCurrency
                                            ]
                                        }
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            addBeneficiaryForm?.errors?.country
                                        }
                                        error={
                                            addBeneficiaryForm?.errors?.country
                                                ?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.country?.length > 0
                                                : false
                                        }
                                        // disabled={
                                        //     addBeneficiaryForm.values
                                        //         .country === "Nigeria"
                                        // }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Currency
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <CustomCurrencyDropdown
                                        name="currency"
                                        options={currencies}
                                        defaultSelected={currencyCode || "NGN"}
                                        selected={
                                            addBeneficiaryForm.values
                                                .currency || currencyCode
                                        }
                                        handleSelected={value => {}}
                                        onChange={
                                            addBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            addBeneficiaryForm?.errors?.currency
                                        }
                                        disabled={isDisabled}
                                        error={
                                            addBeneficiaryForm?.errors?.currency
                                                ?.length
                                                ? addBeneficiaryForm?.errors
                                                      ?.currency?.length > 0
                                                : false
                                        }
                                    />
                                </div>
                            </>
                        )}
                    </section>
                    {currencyCodeToPaymentMethodMap[selectedCurrency] !==
                        "crypto" && (
                        <div className="flex flex-col gap-[8px]">
                            <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
                                Bank account Details
                            </h2>
                            {renderPaymentMethodTab()}
                        </div>
                    )}

                    {beneficiaryAddressRequiredMethods.includes(
                        paymentMethod,
                    ) ? (
                        <>
                            <section className="flex flex-col gap-[8px]">
                                <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
                                    Beneficiary Address
                                </h2>

                                <div className="flex flex-col gap-[8px] md:gap-[20px]">
                                    <div className="flex w-full flex-col gap-[7px]">
                                        <Label className="mb-[px] text-[13px] text-[#414651]">
                                            Email
                                            <span className="text-red-500">
                                                *
                                            </span>
                                        </Label>

                                        <Input
                                            name="email"
                                            value={
                                                addBeneficiaryForm.values.email
                                            }
                                            onChange={
                                                addBeneficiaryForm.handleChange
                                            }
                                            placeholder=""
                                            type="email"
                                            error={
                                                addBeneficiaryForm?.errors
                                                    ?.email?.length
                                                    ? addBeneficiaryForm?.errors
                                                          ?.email?.length > 0
                                                    : false
                                            }
                                            hint={
                                                addBeneficiaryForm?.errors
                                                    ?.email
                                            }
                                        />
                                    </div>
                                    <div className="flex flex-col items-center gap-5 lg:flex-row lg:gap-3">
                                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                                Address
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>

                                            <Input
                                                name="address"
                                                value={
                                                    addBeneficiaryForm.values
                                                        .address
                                                }
                                                onChange={
                                                    addBeneficiaryForm.handleChange
                                                }
                                                placeholder=""
                                                type="text"
                                                error={
                                                    addBeneficiaryForm?.errors
                                                        ?.address?.length
                                                        ? addBeneficiaryForm
                                                              ?.errors?.address
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    addBeneficiaryForm?.errors
                                                        ?.address
                                                }
                                            />
                                        </div>

                                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                                State
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>

                                            <Input
                                                name="state"
                                                value={
                                                    addBeneficiaryForm.values
                                                        .state
                                                }
                                                onChange={
                                                    addBeneficiaryForm.handleChange
                                                }
                                                error={
                                                    addBeneficiaryForm?.errors
                                                        ?.state?.length
                                                        ? addBeneficiaryForm
                                                              ?.errors?.state
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    addBeneficiaryForm?.errors
                                                        ?.state
                                                }
                                                placeholder=""
                                                type="text"
                                            />
                                        </div>
                                    </div>

                                    <div className="flex flex-col items-center gap-5 lg:flex-row lg:gap-3">
                                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                                City
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>

                                            <Input
                                                name="city"
                                                value={
                                                    addBeneficiaryForm.values
                                                        .city
                                                }
                                                onChange={
                                                    addBeneficiaryForm.handleChange
                                                }
                                                placeholder=""
                                                type="text"
                                                error={
                                                    addBeneficiaryForm?.errors
                                                        ?.city?.length
                                                        ? addBeneficiaryForm
                                                              ?.errors?.city
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    addBeneficiaryForm?.errors
                                                        ?.city
                                                }
                                            />
                                        </div>

                                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                                Zip Code
                                                <span className="text-red-500">
                                                    *
                                                </span>
                                            </Label>

                                            <Input
                                                name="zip_code"
                                                value={
                                                    addBeneficiaryForm.values
                                                        .zip_code
                                                }
                                                onChange={
                                                    addBeneficiaryForm.handleChange
                                                }
                                                error={
                                                    addBeneficiaryForm?.errors
                                                        ?.zip_code?.length
                                                        ? addBeneficiaryForm
                                                              ?.errors?.zip_code
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    addBeneficiaryForm?.errors
                                                        ?.zip_code
                                                }
                                                placeholder=""
                                                type="text"
                                            />
                                        </div>
                                    </div>
                                </div>
                            </section>
                        </>
                    ) : null}

                    <div className="mx-auto mt-[12px] mb-[20px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:mb-0 md:flex-row md:gap-3">
                        <Button
                            variant="ghost"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                            type="button"
                            onClick={() => {
                                handleModalVisibility(false);
                                resetForm();
                            }}
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant="primary"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                            disabled={
                                !addBeneficiaryForm.dirty ||
                                Object.values(addBeneficiaryForm.errors)
                                    .length > 0 ||
                                isLoading
                            }
                        >
                            {isLoading ? "loading..." : "Add Beneficiary"}
                        </Button>
                    </div>
                </div>
            </form>
        </CustomBaseModal>
    );
};

export default BeneficiaryModal;
