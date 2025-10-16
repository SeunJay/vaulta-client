import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import { useAppDispatch } from "@/redux/hook";
import {
    updateBusinessInfoActiveTab,
    updateKybEditMode,
} from "@/redux/kyb/kybSlice";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import { countries } from "@/constants";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import useEntityAddressController from "./useEntityAddressController";
import { useQuery } from "@tanstack/react-query";
import { toast } from "react-toastify";
import { fetchCityByCountryAndState, fetchStatesByCountry } from "@/lib";
import { Spinner } from "@/components/ui/spinner";

const EntityAddressForm = () => {
    const [confirmModal, setConfirmModal] = useState(false);
    const [selectedCountry, setSelectedCountry] = useState("");
    const [selectedState, setSelectedState] = useState("");
    const [selectedCountryCode, setSelectedCountryCode] = useState("");
    const [selectedStateCode, setSelectedStateCode] = useState("");
    const [selectedCity, setSelectedCity] = useState("");

    const dispatch = useAppDispatch();

    const { loading, isSuccessful, entityAddressValues } =
        useEntityAddressController();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };

    const { data: states, isError } = useQuery({
        queryFn: async () => await fetchStatesByCountry(selectedCountryCode),
        queryKey: ["states", selectedCountryCode],
        enabled: !!selectedCountryCode, // Only fetch selectedCountryCode id is available
    });

    if (isError) {
        toast.error("Error fetching states of country selected");
        return;
    }

    const { data: cities } = useQuery({
        queryFn: async () =>
            await fetchCityByCountryAndState(
                selectedCountryCode,
                selectedStateCode,
            ),
        queryKey: ["cities", selectedStateCode],
        enabled: !!selectedStateCode, // Only fetch selectedCountryCode id is available
    });

    useEffect(() => {
        if (selectedCountry !== "") {
            const countryCode = countries.find(
                country => country.label === selectedCountry,
            )?.countryCode;

            countryCode
                ? setSelectedCountryCode(countryCode)
                : setSelectedCountryCode("");
        }
    }, [selectedCountry]);

    useEffect(() => {
        if (isSuccessful) {
            setConfirmModal(true);
            entityAddressValues.resetForm();
            dispatch(updateKybEditMode(false));
            dispatch(updateBusinessInfoActiveTab("contact-info"));
        }
    }, [isSuccessful]);

    useEffect(() => {
        if (entityAddressValues.values.state !== "" && states !== undefined) {
            const stateCode = states.find(
                state => state.label === entityAddressValues.values.state,
            )?.stateCode;

            stateCode
                ? setSelectedStateCode(stateCode)
                : setSelectedStateCode("");
        }
    }, [entityAddressValues.values.state, states]);

    useEffect(() => {
        if (entityAddressValues.values.country_of_operation !== "") {
            const countryCode = countries.find(
                country =>
                    country.label ===
                    entityAddressValues.values.country_of_operation,
            )?.countryCode;

            countryCode
                ? setSelectedCountryCode(countryCode)
                : setSelectedCountryCode("");
        }
    }, [entityAddressValues.values.country_of_operation]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Entity Address`}
                description={`Entity address submitted successfully`}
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
                className="mt-4 h-auto w-full"
                onSubmit={entityAddressValues.handleSubmit}
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Country of Incorporation{" "}
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="country_of_operation"
                                options={countries}
                                selected={
                                    entityAddressValues.values
                                        .country_of_operation
                                }
                                handleSelected={value =>
                                    setSelectedCountry(value)
                                }
                                onChange={entityAddressValues.handleChange}
                                hint={
                                    entityAddressValues?.errors
                                        ?.country_of_operation
                                }
                                error={
                                    entityAddressValues?.errors
                                        ?.country_of_operation?.length
                                        ? entityAddressValues?.errors
                                              ?.country_of_operation?.length > 0
                                        : false
                                }
                            />
                        </div>
                    </div>
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Business Address
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="full_business_address"
                                value={
                                    entityAddressValues.values
                                        .full_business_address
                                }
                                onChange={entityAddressValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    entityAddressValues?.errors
                                        ?.full_business_address?.length
                                        ? entityAddressValues?.errors
                                              ?.full_business_address?.length >
                                          0
                                        : false
                                }
                                hint={
                                    entityAddressValues?.errors
                                        ?.full_business_address
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                State
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="state"
                                options={states || []}
                                selected={entityAddressValues.values.state}
                                handleSelected={setSelectedState}
                                onChange={entityAddressValues.handleChange}
                                hint={entityAddressValues?.errors?.state}
                                error={
                                    entityAddressValues?.errors?.state?.length
                                        ? entityAddressValues?.errors?.state
                                              ?.length > 0
                                        : false
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                City
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <SearchableSelect
                                name="city"
                                options={cities || []}
                                selected={entityAddressValues.values.city}
                                handleSelected={setSelectedCity}
                                onChange={entityAddressValues.handleChange}
                                hint={entityAddressValues?.errors?.city}
                                error={
                                    entityAddressValues?.errors?.city?.length
                                        ? entityAddressValues?.errors?.city
                                              ?.length > 0
                                        : false
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Postal Code
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="postal_code"
                                value={entityAddressValues.values.postal_code}
                                onChange={entityAddressValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    entityAddressValues?.errors?.postal_code
                                        ?.length
                                        ? entityAddressValues?.errors
                                              ?.postal_code?.length > 0
                                        : false
                                }
                                hint={entityAddressValues?.errors?.postal_code}
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Operational Address
                                <span className="text-red-500">*</span>{" "}
                            </Label>

                            <Input
                                name="operational_address"
                                value={
                                    entityAddressValues.values
                                        .operational_address
                                }
                                onChange={entityAddressValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    entityAddressValues?.errors
                                        ?.operational_address?.length
                                        ? entityAddressValues?.errors
                                              ?.operational_address?.length > 0
                                        : false
                                }
                                hint={
                                    entityAddressValues?.errors
                                        ?.operational_address
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Same as office address
                            </Label>

                            <Checkbox
                                id="same_as_office_address"
                                name="same_as_office_address"
                                className="border-gray-300 data-[state=checked]:border-[#EAAA08] data-[state=checked]:bg-[#EAAA08]"
                                checked={
                                    entityAddressValues.values
                                        .same_as_office_address
                                }
                                onCheckedChange={checked => {
                                    entityAddressValues.setFieldValue(
                                        "same_as_office_address",
                                        checked,
                                    );

                                    if (checked) {
                                        entityAddressValues.setFieldValue(
                                            "operational_address",
                                            entityAddressValues.values
                                                .full_business_address,
                                        );
                                    } else {
                                        entityAddressValues.setFieldValue(
                                            "operational_address",
                                            "",
                                        );
                                    }
                                }}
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
                            !entityAddressValues.dirty ||
                            Object.values(entityAddressValues.errors).length >
                                0 ||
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

export default EntityAddressForm;
