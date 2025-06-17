import React, { useEffect, useMemo, useState } from "react";
import { Label } from "@/components/ui/label";

import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import CustomBaseModal from "../CustomBaseModal";
import CloseIcon from "@/components/svg_components/CloseIcon";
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
import useUpdateBeneficiaryController from "./_partial/useUpdateBeneficiaryController";

interface Props {
    isOpen: boolean;
    isDisabled?: boolean;
    beneficiaryId: string;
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

const UpdateBeneficiaryModal = ({
    isOpen,
    isDisabled = true,
    currencyCode,
    handleModalVisibility,
    handleConfirmModalVisibility,
    beneficiaryId,
}: Props) => {
    const [currencies, setCurrencies] = useState(supportedCurrencies);
    const { updateBeneficiaryForm, isLoading, isSuccess, resetForm } =
        useUpdateBeneficiaryController({
            currencyCode,
            beneficiaryId,
        });

    const selectedCurrency = updateBeneficiaryForm.values.currency;

    useEffect(() => {
        if (currencyCode) {
            updateBeneficiaryForm.setFieldValue("currency", currencyCode);
        } else {
            updateBeneficiaryForm.setFieldValue("currency", "NGN");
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
            updateBeneficiaryForm.values.account_number.length === 10 &&
            updateBeneficiaryForm.values.bank_code
        ) {
            triggerFetchAccountName({
                account_number: updateBeneficiaryForm.values.account_number,
                bank_code: updateBeneficiaryForm.values.bank_code,
            });
        } else {
            updateBeneficiaryForm.setFieldValue("account_name", "");
        }
    }, [
        updateBeneficiaryForm.values.account_number,
        updateBeneficiaryForm.values.bank_code,
    ]);

    useEffect(() => {
        if (!data) return;
        const accountName = data.data.account_name;

        updateBeneficiaryForm.setFieldValue("account_name", accountName);
    }, [data]);

    const paymentMethod = updateBeneficiaryForm.values.payment_method;

    const selectedCountry =
        countryNameToCurrencyCodeMap[updateBeneficiaryForm.values.country];

    useEffect(() => {
        updateBeneficiaryForm.setFieldValue(
            "payment_method",
            currencyCodeToPaymentMethodMap[currencyCode || "NGN"],
        );
    }, [currencyCode]);

    const handlePaymentMethodChange = (method: string) => {
        updateBeneficiaryForm.setFieldValue("payment_method", method);
    };

    useEffect(() => {
        if (updateBeneficiaryForm.values.country.length === 0) return;

        const selectedCountry =
            countryNameToCurrencyCodeMap[updateBeneficiaryForm.values.country];
        const updatedCurrencies =
            countryNameToSupportedCurrenciesMap[selectedCountry];

        setCurrencies(updatedCurrencies ?? []);
    }, [updateBeneficiaryForm.values.country]);

    const renderPaymentMethodTab = () => {
        if (selectedCountry === "USD" && selectedCurrency === "USD") {
            return (
                <ACHSwiftTabs
                    addBeneficiaryFormik={updateBeneficiaryForm}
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
                    addBeneficiaryFormik={updateBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                    tabToHide="faster-payment"
                />
            );
        }

        if (selectedCountry === "GBP" && selectedCurrency === "GBP") {
            return (
                <LocalSwiftTabs
                    addBeneficiaryFormik={updateBeneficiaryForm}
                    handlePaymentMethodChange={handlePaymentMethodChange}
                />
            );
        }

        if (selectedCountry === "NGN" && selectedCurrency === "NGN") {
            return (
                <NGNTab
                    addBeneficiaryFormik={updateBeneficiaryForm}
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
                    addBeneficiaryFormik={updateBeneficiaryForm}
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
            modalContentClassName="w-full md:max-w-[480px]   pb-[40px] p-[20px] z-[200px]  rounded-[15px]"
        >
            <div className="flex items-center justify-between">
                <h2 className="text-[16px] font-semibold text-[#181D27] dark:text-white">
                    Edit Beneficiary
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
                onSubmit={updateBeneficiaryForm.handleSubmit}
            >
                <h2 className="text-[14px] font-semibold text-[#181D27] dark:text-white">
                    Details
                </h2>

                <div className="mt-[10px] flex flex-col gap-[24px]">
                    <section className="flex h-auto w-full flex-col gap-[20px]">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Account Name
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="account_name"
                                value={
                                    updateBeneficiaryForm.values.account_name
                                }
                                onChange={updateBeneficiaryForm.handleChange}
                                placeholder="Enter name"
                                type="text"
                                error={
                                    updateBeneficiaryForm?.errors?.account_name
                                        ?.length
                                        ? updateBeneficiaryForm?.errors
                                              ?.account_name?.length > 0
                                        : false
                                }
                                hint={
                                    updateBeneficiaryForm?.errors?.account_name
                                }
                                disabled={
                                    updateBeneficiaryForm.values
                                        .payment_method === "nuban"
                                }
                            />
                        </div>

                        {currencyCodeToPaymentMethodMap[selectedCurrency] ===
                            "crypto" && (
                            <>
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Asset
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Dropdown
                                        name="asset"
                                        options={cryptoAssetsOptions}
                                        selected={
                                            updateBeneficiaryForm.values.asset
                                        }
                                        handleSelected={() => {}}
                                        onChange={
                                            updateBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            updateBeneficiaryForm?.errors?.asset
                                        }
                                        error={
                                            updateBeneficiaryForm?.errors?.asset
                                                ?.length
                                                ? updateBeneficiaryForm?.errors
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
                                            updateBeneficiaryForm.values.network
                                        }
                                        handleSelected={() => {}}
                                        onChange={
                                            updateBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            updateBeneficiaryForm?.errors
                                                ?.network
                                        }
                                        error={
                                            updateBeneficiaryForm?.errors
                                                ?.network?.length
                                                ? updateBeneficiaryForm?.errors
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
                                            updateBeneficiaryForm.values
                                                .wallet_address
                                        }
                                        onChange={
                                            updateBeneficiaryForm.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            updateBeneficiaryForm?.errors
                                                ?.wallet_address?.length
                                                ? updateBeneficiaryForm?.errors
                                                      ?.wallet_address?.length >
                                                  0
                                                : false
                                        }
                                        hint={
                                            updateBeneficiaryForm?.errors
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
                                            updateBeneficiaryForm.values
                                                .country ||
                                            currencyNameToCountry[
                                                selectedCurrency
                                            ]
                                        }
                                        onChange={
                                            updateBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            updateBeneficiaryForm?.errors
                                                ?.country
                                        }
                                        error={
                                            updateBeneficiaryForm?.errors
                                                ?.country?.length
                                                ? updateBeneficiaryForm?.errors
                                                      ?.country?.length > 0
                                                : false
                                        }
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
                                            updateBeneficiaryForm.values
                                                .currency || currencyCode
                                        }
                                        handleSelected={value => {}}
                                        onChange={
                                            updateBeneficiaryForm.handleChange
                                        }
                                        hint={
                                            updateBeneficiaryForm?.errors
                                                ?.currency
                                        }
                                        disabled={isDisabled}
                                        error={
                                            updateBeneficiaryForm?.errors
                                                ?.currency?.length
                                                ? updateBeneficiaryForm?.errors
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
                                                updateBeneficiaryForm.values
                                                    .email
                                            }
                                            onChange={
                                                updateBeneficiaryForm.handleChange
                                            }
                                            placeholder=""
                                            type="email"
                                            error={
                                                updateBeneficiaryForm?.errors
                                                    ?.email?.length
                                                    ? updateBeneficiaryForm
                                                          ?.errors?.email
                                                          ?.length > 0
                                                    : false
                                            }
                                            hint={
                                                updateBeneficiaryForm?.errors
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
                                                    updateBeneficiaryForm.values
                                                        .address
                                                }
                                                onChange={
                                                    updateBeneficiaryForm.handleChange
                                                }
                                                placeholder=""
                                                type="text"
                                                error={
                                                    updateBeneficiaryForm
                                                        ?.errors?.address
                                                        ?.length
                                                        ? updateBeneficiaryForm
                                                              ?.errors?.address
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    updateBeneficiaryForm
                                                        ?.errors?.address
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
                                                    updateBeneficiaryForm.values
                                                        .state
                                                }
                                                onChange={
                                                    updateBeneficiaryForm.handleChange
                                                }
                                                error={
                                                    updateBeneficiaryForm
                                                        ?.errors?.state?.length
                                                        ? updateBeneficiaryForm
                                                              ?.errors?.state
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    updateBeneficiaryForm
                                                        ?.errors?.state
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
                                                    updateBeneficiaryForm.values
                                                        .city
                                                }
                                                onChange={
                                                    updateBeneficiaryForm.handleChange
                                                }
                                                placeholder=""
                                                type="text"
                                                error={
                                                    updateBeneficiaryForm
                                                        ?.errors?.city?.length
                                                        ? updateBeneficiaryForm
                                                              ?.errors?.city
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    updateBeneficiaryForm
                                                        ?.errors?.city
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
                                                    updateBeneficiaryForm.values
                                                        .zip_code
                                                }
                                                onChange={
                                                    updateBeneficiaryForm.handleChange
                                                }
                                                error={
                                                    updateBeneficiaryForm
                                                        ?.errors?.zip_code
                                                        ?.length
                                                        ? updateBeneficiaryForm
                                                              ?.errors?.zip_code
                                                              ?.length > 0
                                                        : false
                                                }
                                                hint={
                                                    updateBeneficiaryForm
                                                        ?.errors?.zip_code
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
                                !updateBeneficiaryForm.dirty ||
                                Object.values(updateBeneficiaryForm.errors)
                                    .length > 0 ||
                                isLoading
                            }
                        >
                            {isLoading ? "loading..." : "Save"}
                        </Button>
                    </div>
                </div>
            </form>
        </CustomBaseModal>
    );
};

export default UpdateBeneficiaryModal;
