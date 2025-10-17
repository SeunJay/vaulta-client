import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import { useAppDispatch } from "@/redux/hook";
import DeleteIcon from "@/components/svg_components/DeleteIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import AmountInputField from "@/components/form/input/AmountInputField";
import { useQuery } from "@tanstack/react-query";
import { getStatesByCountry } from "@/lib";
import { countries } from "@/constants";
import FileInput from "@/components/form/input/FileInput";
import AlertIcon from "@/components/svg_components/AlertIcon";
import AlertModal from "@/components/modals/confirmation/AlertModal";
import { updateDirectorsInfoKybEditMode } from "@/redux/kyb/kybSlice";
import useSingleEntitySharesController from "./useSingleEntitySharesController";
import FormFieldsLoader from "../FormFieldsLoader";
import CustomDatepicker from "@/components/form/custom-datepicker/CustomDatepicker";
import { Spinner } from "@/components/ui/Spinner";

interface Props {
    title: string;
    entityId: string;
}

const options = [
    { label: "Yes", value: "yes" },
    { label: "No", value: "no" },
];

const EditEntityShares = ({ title, entityId }: Props) => {
    const [selectedCountry, setSelectedCountry] = useState("");
    const [selectedState, setSelectedState] = useState("");
    const [selectedCountryCode, setSelectedCountryCode] = useState("");
    const [selectedStateCode, setSelectedStateCode] = useState("");
    const [selectedCity, setSelectedCity] = useState("");
    const [alertModal, setAlertModal] = useState(false);
    const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);

    const dispatch = useAppDispatch();

    const {
        singleEntityWithSharesValues,
        loading,
        confirmModal,
        handleConfirmModalVisibility,
        removeEntity,
        deleteEntityLoading,
        deletionSuccessful,
        isFetching,
    } = useSingleEntitySharesController({
        entityId,
    });

    const handleAlertModalVisibility = (status: boolean) => {
        setAlertModal(status);
    };

    const handleDeleteModalVisibility = (status: boolean) => {
        setDeleteConfirmModal(status);
    };

    const { data: states } = useQuery({
        queryFn: async () => await getStatesByCountry(selectedCountryCode),
        queryKey: ["states", selectedCountryCode],
        enabled: !!selectedCountryCode, // Only fetch selectedCountryCode id is available
    });

    useEffect(() => {
        if (singleEntityWithSharesValues.values.country_of_operation !== "") {
            setSelectedCountryCode(
                singleEntityWithSharesValues.values.country_of_operation,
            );
        }
    }, [singleEntityWithSharesValues.values.country_of_operation]);

    useEffect(() => {
        if (
            singleEntityWithSharesValues.values.state !== "" &&
            states !== undefined
        ) {
            setSelectedStateCode(singleEntityWithSharesValues.values.state);
        }
    }, [singleEntityWithSharesValues.values.state, states]);

    useEffect(() => {
        if (deletionSuccessful) {
            setDeleteConfirmModal(true);
        }
    }, [deletionSuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Entity With Shares`}
                description={`Entity with shares submitted successfully`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
            />
        );

        return modal;
    };

    const renderDeleteModal = () => {
        const modal = (
            <AlertModal
                isOpen={alertModal}
                title={`Delete Entity`}
                description={`Are you sure you want to delete this entity?`}
                iconBgColor="#FEE4E2"
                Icon={AlertIcon}
                handleModalVisibility={handleAlertModalVisibility}
                loading={deleteEntityLoading}
                isSuccessful={deletionSuccessful}
                handler={async () => {
                    await removeEntity(entityId);
                }}
            />
        );

        return modal;
    };

    const renderDeleteConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={deleteConfirmModal}
                title={`Entity Deleted`}
                description={`Entity successfully deleted from records.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleDeleteModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="mt-0 w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
            {renderDeleteModal()}
            {renderConfirmModal()}
            {renderDeleteConfirmModal()}
            <div className="flex w-full items-center justify-between">
                <button
                    className="m-0 flex cursor-pointer items-center gap-1.5 text-[15px] font-medium text-[#181D27] dark:text-white"
                    onClick={() =>
                        dispatch(updateDirectorsInfoKybEditMode(false))
                    }
                >
                    <ArrowLeftIcon /> {title}
                </button>

                {entityId !== "" && (
                    <button
                        className="flex h-[40px] w-auto cursor-pointer items-center gap-2 rounded-[6px] border border-[#F04438] px-3"
                        onClick={() => setAlertModal(true)}
                    >
                        <span>
                            <DeleteIcon />
                        </span>
                        <span className="text-[13px] font-medium text-[#D92D20]">
                            Delete
                        </span>
                    </button>
                )}
            </div>
            {isFetching ? (
                Array.from({ length: 10 }).map((_, i) => (
                    <FormFieldsLoader key={i} />
                ))
            ) : (
                <>
                    <form
                        className="no-scrollbar mt-4 h-[calc(100vh-200px)] w-full overflow-y-auto px-4 pt-4 pb-7"
                        onSubmit={singleEntityWithSharesValues.handleSubmit}
                    >
                        <div className="flex flex-col gap-6">
                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Entity Name
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <Input
                                        name="name"
                                        value={
                                            singleEntityWithSharesValues.values
                                                .name
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.name?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.name?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.name
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Incorporation Number
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <Input
                                        name="incorporation_number"
                                        value={
                                            singleEntityWithSharesValues.values
                                                .incorporation_number
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_number?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.incorporation_number
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_number
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Country of Incorporation
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <SearchableSelect
                                        name={`country_of_incorporation`}
                                        options={countries || []}
                                        handleSelected={() => {}}
                                        selected={
                                            singleEntityWithSharesValues.values
                                                .country_of_incorporation
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.country_of_incorporation
                                                ?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.country_of_incorporation
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.country_of_incorporation
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Country of Operation
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <SearchableSelect
                                        name={`country_of_operation`}
                                        options={countries || []}
                                        handleSelected={() => {}}
                                        selected={
                                            singleEntityWithSharesValues.values
                                                .country_of_operation
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.country_of_operation?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.country_of_operation
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.country_of_operation
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Address
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <Input
                                        name="address"
                                        value={
                                            singleEntityWithSharesValues.values
                                                .address
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.address?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.address
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.address
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Incorporation Date
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <CustomDatepicker
                                        name={`incorporation_date`}
                                        value={
                                            singleEntityWithSharesValues.values
                                                .incorporation_date
                                        }
                                        onChange={date => {
                                            if (date) {
                                                singleEntityWithSharesValues.setFieldValue(
                                                    `incorporation_date`,
                                                    date.toISOString(),
                                                );
                                            } else {
                                                singleEntityWithSharesValues.setFieldValue(
                                                    `incorporation_date`,
                                                    "",
                                                );
                                            }
                                        }}
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_date?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.incorporation_date
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_date
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        State
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <SearchableSelect
                                        name={`state`}
                                        options={states || []}
                                        handleSelected={() => {}}
                                        selected={
                                            singleEntityWithSharesValues.values
                                                .state
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.state?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.state?.length >
                                                  0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.state
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Postal Code
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <Input
                                        name="postal_code"
                                        value={
                                            singleEntityWithSharesValues.values
                                                .postal_code
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.postal_code?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.postal_code
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.postal_code
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Shares
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <AmountInputField
                                        name={`shares_held`}
                                        value={
                                            singleEntityWithSharesValues.values
                                                .shares_held
                                        }
                                        onValueChange={async value => {
                                            await singleEntityWithSharesValues.setFieldValue(
                                                `shares_held`,
                                                value,
                                            );
                                        }}
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.shares_held
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.shares_held?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.shares_held
                                                      ?.length > 0
                                                : false
                                        }
                                        suffix="%"
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Politically Exposed Person
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <SearchableSelect
                                        name={`pep`}
                                        options={options}
                                        handleSelected={() => {}}
                                        selected={
                                            singleEntityWithSharesValues.values
                                                .pep
                                        }
                                        onChange={
                                            singleEntityWithSharesValues.handleChange
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.pep?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors?.pep?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.pep
                                        }
                                    />
                                </div>
                            </div>

                            <div className="flex flex-col items-center gap-5 lg:flex-row">
                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Incorporation Certificate
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <FileInput
                                        name={`incorporation_certificate`}
                                        setFieldValue={
                                            singleEntityWithSharesValues.setFieldValue
                                        }
                                        file={
                                            singleEntityWithSharesValues.values
                                                .incorporation_certificate
                                        }
                                        documentType={
                                            singleEntityWithSharesValues.values
                                                .incorporation_certificate?.name
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_certificate
                                                ?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.incorporation_certificate
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.incorporation_certificate
                                        }
                                    />
                                </div>

                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Shareholding Details
                                        <span className="text-red-500">
                                            *
                                        </span>{" "}
                                    </Label>

                                    <FileInput
                                        name={`shareholding_details`}
                                        setFieldValue={
                                            singleEntityWithSharesValues.setFieldValue
                                        }
                                        file={
                                            singleEntityWithSharesValues.values
                                                .shareholding_details
                                        }
                                        documentType={
                                            singleEntityWithSharesValues.values
                                                .shareholding_details?.name
                                        }
                                        error={
                                            singleEntityWithSharesValues?.errors
                                                ?.shareholding_details?.length
                                                ? singleEntityWithSharesValues
                                                      ?.errors
                                                      ?.shareholding_details
                                                      ?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleEntityWithSharesValues?.errors
                                                ?.shareholding_details
                                        }
                                    />
                                </div>
                            </div>
                        </div>

                        <div className="mx-auto mt-[52px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
                            <Button
                                variant="ghost"
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                                type="button"
                                onClick={() =>
                                    dispatch(
                                        updateDirectorsInfoKybEditMode(false),
                                    )
                                }
                            >
                                Cancel
                            </Button>
                            <Button
                                type="submit"
                                variant={"primary"}
                                className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                disabled={
                                    !singleEntityWithSharesValues.dirty ||
                                    Object.values(
                                        singleEntityWithSharesValues.errors,
                                    ).length > 0 ||
                                    loading
                                }
                            >
                                {loading ? <Spinner /> : "Submit"}
                            </Button>
                        </div>
                    </form>
                </>
            )}
        </div>
    );
};

export default EditEntityShares;
