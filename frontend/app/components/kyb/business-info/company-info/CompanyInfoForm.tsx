import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import useCompanyInfoController from "./useCompanyInfoController";
import { useAppDispatch } from "@/redux/hook";
import {
    updateBusinessInfoActiveTab,
    updateKybEditMode,
} from "@/redux/kyb/kybSlice";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import { businessRegistrationTypes, countries } from "@/constants";
import CustomDatepicker from "@/components/form/custom-datepicker/CustomDatepicker";
import MultiSelect from "@/components/form/input/MultiSelect";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import { Spinner } from "@/components/ui/Spinner";

const options = [
    { label: "Yes", value: "yes" },
    { label: "No", value: "no" },
];

const CompanyInfoForm = () => {
    const [confirmModal, setConfirmModal] = useState(false);
    const [selectedMultiCountry, setSelectedMultiCountry] = useState<string[]>(
        [],
    );
    const dispatch = useAppDispatch();

    const { loading, isSuccessful, kybStatus, submitCompanyInfoValues } =
        useCompanyInfoController();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const handleMultiSelectedCountry = (countryList: string[]) => {
        setSelectedMultiCountry(countryList);
    };

    useEffect(() => {
        if (isSuccessful) {
            setConfirmModal(true);
            dispatch(updateKybEditMode(false));
            dispatch(updateBusinessInfoActiveTab("transaction-info"));
        }
    }, [isSuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Company Information`}
                description={`Company info submitted successfully`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="mt-[-25px] w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
            {renderConfirmModal()}
            <form
                className="mt-4 h-auto w-full p-0"
                onSubmit={submitCompanyInfoValues.handleSubmit}
            >
                <div className="flex flex-col gap-[16px]">
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Business Name{" "}
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="company_name"
                                value={
                                    submitCompanyInfoValues.values.company_name
                                }
                                onChange={submitCompanyInfoValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.company_name?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.company_name?.length > 0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.company_name
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Previous Business Name{" "}
                            </Label>

                            <Input
                                name="previous_company_name"
                                value={
                                    submitCompanyInfoValues.values
                                        .previous_company_name
                                }
                                onChange={submitCompanyInfoValues.handleChange}
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.previous_company_name?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.previous_company_name?.length >
                                          0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.previous_company_name
                                }
                                placeholder=""
                                type="type"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Registry Type{" "}
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="registration_type"
                                options={businessRegistrationTypes}
                                selected={
                                    submitCompanyInfoValues.values
                                        .registration_type
                                }
                                handleSelected={() => {}}
                                onChange={submitCompanyInfoValues.handleChange}
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.registration_type
                                }
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.registration_type?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.registration_type?.length > 0
                                        : false
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div
                            className={`flex w-full flex-col gap-[7px] ${submitCompanyInfoValues.values.is_regulated === "yes" ? "lg:w-[50%]" : ""}`}
                        >
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Is Entity Regulated?{" "}
                            </Label>

                            <SearchableSelect
                                name="is_regulated"
                                options={options}
                                selected={
                                    submitCompanyInfoValues.values.is_regulated
                                }
                                handleSelected={() => {}}
                                onChange={submitCompanyInfoValues.handleChange}
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.is_regulated
                                }
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.is_regulated?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.is_regulated?.length > 0
                                        : false
                                }
                            />
                        </div>

                        {submitCompanyInfoValues.values.is_regulated ===
                            "yes" && (
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Regulatory Body{" "}
                                </Label>

                                <Input
                                    name="regulatory_body"
                                    value={
                                        submitCompanyInfoValues.values
                                            .regulatory_body
                                    }
                                    onChange={
                                        submitCompanyInfoValues.handleChange
                                    }
                                    error={
                                        submitCompanyInfoValues?.errors
                                            ?.regulatory_body?.length
                                            ? submitCompanyInfoValues?.errors
                                                  ?.regulatory_body?.length > 0
                                            : false
                                    }
                                    hint={
                                        submitCompanyInfoValues?.errors
                                            ?.regulatory_body
                                    }
                                    placeholder=""
                                    type="type"
                                />
                            </div>
                        )}
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Incorporation Number
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="incorporation_number"
                                value={
                                    submitCompanyInfoValues.values
                                        .incorporation_number
                                }
                                onChange={submitCompanyInfoValues.handleChange}
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.incorporation_number?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.incorporation_number?.length > 0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.incorporation_number
                                }
                                placeholder=""
                                type="type"
                                className="dark:bg-[#0C0E12]"
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Incorporation Date
                                <span className="text-red-500">*</span>
                            </Label>

                            <CustomDatepicker
                                name="incorporation_date"
                                value={
                                    submitCompanyInfoValues.values
                                        .incorporation_date
                                }
                                onChange={date => {
                                    if (date) {
                                        submitCompanyInfoValues.setFieldValue(
                                            "incorporation_date",
                                            date.toISOString(),
                                        );
                                    } else {
                                        submitCompanyInfoValues.setFieldValue(
                                            "incorporation_date",
                                            "",
                                        );
                                    }
                                }}
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.incorporation_date?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.incorporation_date?.length > 0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.incorporation_date
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Country of Incorporation
                                <span className="text-red-500">*</span>
                            </Label>

                            <SearchableSelect
                                name="country_of_incorporation"
                                options={countries}
                                selected={
                                    submitCompanyInfoValues.values
                                        .country_of_incorporation
                                }
                                handleSelected={() => {}}
                                onChange={submitCompanyInfoValues.handleChange}
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.country_of_incorporation
                                }
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.country_of_incorporation?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.country_of_incorporation
                                              ?.length > 0
                                        : false
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mt-1 mb-[px] text-[13px] text-[#414651]">
                                Company Client’s Countries
                                <span className="text-red-500">*</span>
                            </Label>

                            <MultiSelect
                                name="client_countries"
                                options={countries}
                                defaultSelected={
                                    submitCompanyInfoValues.values
                                        .client_countries
                                }
                                onSelect={values =>
                                    handleMultiSelectedCountry(values)
                                }
                                onChange={submitCompanyInfoValues.handleChange}
                                error={
                                    submitCompanyInfoValues?.errors
                                        ?.client_countries?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.client_countries?.length > 0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors
                                        ?.client_countries
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Tax Number
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="tax_number"
                                value={
                                    submitCompanyInfoValues.values.tax_number
                                }
                                onChange={submitCompanyInfoValues.handleChange}
                                error={
                                    submitCompanyInfoValues?.errors?.tax_number
                                        ?.length
                                        ? submitCompanyInfoValues?.errors
                                              ?.tax_number?.length > 0
                                        : false
                                }
                                hint={
                                    submitCompanyInfoValues?.errors?.tax_number
                                }
                                placeholder=""
                                type="type"
                            />
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-[32px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
                    <Button
                        variant="ghost"
                        className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                        type="button"
                        onClick={() => dispatch(updateKybEditMode(false))}
                    >
                        Cancel
                    </Button>
                    <Button
                        type="submit"
                        variant={"primary"}
                        className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                        disabled={
                            !submitCompanyInfoValues.dirty ||
                            Object.values(submitCompanyInfoValues.errors)
                                .length > 0 ||
                            loading
                        }
                    >
                        {loading ? <Spinner /> : "Submit"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default CompanyInfoForm;
