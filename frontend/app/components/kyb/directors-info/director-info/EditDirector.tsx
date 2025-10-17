import React, { useEffect, useState } from "react";
import {
    Tooltip,
    TooltipContent,
    TooltipProvider,
    TooltipTrigger,
} from "@/components/ui/tooltip";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { Checkbox } from "@/components/ui/checkbox";
import ArrowLeftIcon from "@/components/svg_components/ArrowLeftIcon";
import { useAppDispatch } from "@/redux/hook";
import { updateDirectorsInfoKybEditMode } from "@/redux/kyb/kybSlice";
import useSingleDirectorInfoController from "./useSingleDirectorInfoController";
import DeleteIcon from "@/components/svg_components/DeleteIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import CustomPhoneInput from "@/components/form/CustomPhoneInput";
import CustomDatepicker from "@/components/form/custom-datepicker/CustomDatepicker";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import { genderOptions, identityTypeOptions, titleOptions } from "@/constants";
import AmountInputField from "@/components/form/input/AmountInputField";
import { useQuery } from "@tanstack/react-query";
import { getCitiesByCountryAndState, getStatesByCountry } from "@/lib";
import { countries } from "@/constants";
import FileInput from "@/components/form/input/FileInput";
import AlertIcon from "@/components/svg_components/AlertIcon";
import AlertModal from "@/components/modals/confirmation/AlertModal";
import { Spinner } from "@/components/ui/Spinner";

interface Props {
    title: string;
    directorId: string;
}

const options = [
    { label: "Yes", value: "yes" },
    { label: "No", value: "no" },
];

const EditDirector = ({ title, directorId }: Props) => {
    const [selectedState, setSelectedState] = useState("");
    const [selectedCountryCode, setSelectedCountryCode] = useState("");
    const [selectedStateCode, setSelectedStateCode] = useState("");
    const [alertModal, setAlertModal] = useState(false);
    const [deleteConfirmModal, setDeleteConfirmModal] = useState(false);

    const dispatch = useAppDispatch();

    const handleAlertModalVisibility = (status: boolean) => {
        setAlertModal(status);
    };

    const handleDeleteModalVisibility = (status: boolean) => {
        setDeleteConfirmModal(status);
    };

    const {
        singleDirectorInfoValues,
        loading,
        confirmModal,
        handleConfirmModalVisibility,
        removeDirectorInfo,
        deleteDirectorLoading,
        deletionSuccessful,
    } = useSingleDirectorInfoController({
        directorId,
    });

    const { data: states } = useQuery({
        queryFn: async () => await getStatesByCountry(selectedCountryCode),
        queryKey: ["states", selectedCountryCode],
        enabled: !!selectedCountryCode, // Only fetch selectedCountryCode id is available
    });

    const { data: cities } = useQuery({
        queryFn: async () =>
            await getCitiesByCountryAndState(
                selectedCountryCode,
                selectedStateCode,
            ),
        queryKey: ["cities", selectedStateCode],
        enabled: !!selectedStateCode, // Only fetch selectedCountryCode id is available
    });

    useEffect(() => {
        if (singleDirectorInfoValues.values.citizenship !== "") {
            setSelectedCountryCode(singleDirectorInfoValues.values.citizenship);
        }
    }, [singleDirectorInfoValues.values.citizenship]);

    useEffect(() => {
        if (
            singleDirectorInfoValues.values.state !== "" &&
            states !== undefined
        ) {
            setSelectedStateCode(singleDirectorInfoValues.values.state);
        }
    }, [singleDirectorInfoValues.values.state, states]);

    useEffect(() => {
        if (deletionSuccessful) {
            setDeleteConfirmModal(true);
        }
    }, [deletionSuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Director Information`}
                description={`Director info submitted successfully`}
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
                title={`Delete Director`}
                description={`Are you sure you want to delete this director?`}
                iconBgColor="#FEE4E2"
                Icon={AlertIcon}
                handleModalVisibility={handleAlertModalVisibility}
                loading={deleteDirectorLoading}
                isSuccessful={deletionSuccessful}
                handler={async () => {
                    await removeDirectorInfo(directorId);
                }}
            />
        );

        return modal;
    };

    const renderDeleteConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={deleteConfirmModal}
                title={`Director Deleted`}
                description={`Director’s Information successfully deleted from records`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleDeleteModalVisibility}
            />
        );

        return modal;
    };

    return (
        <TooltipProvider>
            <div className="mt-0 w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
                {renderConfirmModal()}
                {renderDeleteModal()}
                {renderDeleteConfirmModal()}
                <div className="flex w-full items-center justify-between">
                    <button
                        className="m-0 flex cursor-pointer items-center gap-1.5 text-[15px] font-medium text-[#181D27] dark:text-[#fff]"
                        onClick={() =>
                            dispatch(updateDirectorsInfoKybEditMode(false))
                        }
                    >
                        <ArrowLeftIcon /> {title}
                    </button>
                    {directorId !== "" && (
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
                <form
                    className="no-scrollbar mt-4 h-[calc(100vh-200px)] w-full overflow-y-auto pt-4 pb-7"
                    onSubmit={singleDirectorInfoValues.handleSubmit}
                >
                    <div className="flex flex-col gap-6">
                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Tooltip>
                                    <TooltipTrigger asChild>
                                        <Label className="mb-[px] cursor-pointer text-[13px] text-[#414651]">
                                            Ultimate Beneficiary
                                            <span className="text-red-500">
                                                *
                                            </span>{" "}
                                        </Label>
                                    </TooltipTrigger>

                                    <Checkbox
                                        id="is_ubo"
                                        name={`is_ubo`}
                                        className="cursor-pointer border-gray-300 data-[state=checked]:border-[#EAAA08] data-[state=checked]:bg-[#EAAA08]"
                                        checked={
                                            singleDirectorInfoValues.values
                                                .is_ubo
                                        }
                                        onCheckedChange={checked => {
                                            singleDirectorInfoValues.setFieldValue(
                                                `is_ubo`,
                                                checked,
                                            );
                                        }}
                                    />
                                    <TooltipContent className="" side="top">
                                        The Ultimate Beneficial Owner (UBO) is
                                        an individual who ultimately controls a
                                        company, even if their name isn't on
                                        official documents
                                    </TooltipContent>
                                </Tooltip>
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Title
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="title"
                                    options={titleOptions}
                                    selected={
                                        singleDirectorInfoValues.values.title
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors?.title
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors?.title
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.title?.length > 0
                                            : false
                                    }
                                />
                            </div>
                        </div>
                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    First Name
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="first_name"
                                    value={
                                        singleDirectorInfoValues.values
                                            .first_name
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder=""
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.first_name?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.first_name?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.first_name
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Last Name
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="last_name"
                                    value={
                                        singleDirectorInfoValues.values
                                            .last_name
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder=""
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.last_name?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.last_name?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.last_name
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Email
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="email"
                                    value={
                                        singleDirectorInfoValues.values.email
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder="Enter email"
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors?.email
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.email?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors?.email
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Phone Number
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <CustomPhoneInput
                                    name={`phone_number`}
                                    defaultValue={
                                        singleDirectorInfoValues.values
                                            .phone_number
                                    }
                                    onChange={() => {}}
                                    handleChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.phone_number?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.phone_number?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.phone_number
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Date Of Birth
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <CustomDatepicker
                                    name={`date_of_birth`}
                                    value={
                                        singleDirectorInfoValues.values
                                            .date_of_birth
                                    }
                                    onChange={date => {
                                        if (date) {
                                            singleDirectorInfoValues.setFieldValue(
                                                `date_of_birth`,
                                                date.toISOString(),
                                            );
                                        } else {
                                            singleDirectorInfoValues.setFieldValue(
                                                `date_of_birth`,
                                                "",
                                            );
                                        }
                                    }}
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.date_of_birth?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.date_of_birth?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.date_of_birth
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Gender
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="gender"
                                    options={genderOptions}
                                    selected={
                                        singleDirectorInfoValues.values.gender
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors?.gender
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors?.gender
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.gender?.length > 0
                                            : false
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Shares
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <AmountInputField
                                    name={`shares`}
                                    value={
                                        singleDirectorInfoValues.values.shares
                                    }
                                    onValueChange={async value => {
                                        await singleDirectorInfoValues.setFieldValue(
                                            `shares`,
                                            value,
                                        );
                                    }}
                                    hint={
                                        singleDirectorInfoValues?.errors?.shares
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors?.shares
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.shares?.length > 0
                                            : false
                                    }
                                    suffix="%"
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Country Of Residence
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="country_of_residence"
                                    options={countries || []}
                                    selected={
                                        singleDirectorInfoValues.values
                                            .country_of_residence
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.country_of_residence
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.country_of_residence?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.country_of_residence
                                                  ?.length > 0
                                            : false
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Citizenship
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="citizenship"
                                    options={countries || []}
                                    selected={
                                        singleDirectorInfoValues.values
                                            .citizenship
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.citizenship
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.citizenship?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.citizenship?.length > 0
                                            : false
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
                                    selected={
                                        singleDirectorInfoValues.values.state
                                    }
                                    handleSelected={setSelectedState}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors?.state
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors?.state
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.state?.length > 0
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
                                    selected={
                                        singleDirectorInfoValues.values.city
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors?.city
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors?.city
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.city?.length > 0
                                            : false
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div
                                className={`flex w-full flex-col gap-[7px] ${singleDirectorInfoValues.values.citizenship === "Nigeria" && "lg:w-[50%]"}`}
                            >
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Politically Exposed Person
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="pep"
                                    options={options}
                                    selected={
                                        singleDirectorInfoValues.values.pep
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={singleDirectorInfoValues?.errors?.pep}
                                    error={
                                        singleDirectorInfoValues?.errors?.pep
                                            ?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.pep?.length > 0
                                            : false
                                    }
                                />
                            </div>

                            {singleDirectorInfoValues.values.citizenship ===
                                "Nigeria" && (
                                <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        BVN
                                    </Label>

                                    <Input
                                        name="bvn"
                                        value={
                                            singleDirectorInfoValues.values.bvn
                                        }
                                        onChange={
                                            singleDirectorInfoValues.handleChange
                                        }
                                        placeholder=""
                                        type="type"
                                        error={
                                            singleDirectorInfoValues?.errors
                                                ?.bvn?.length
                                                ? singleDirectorInfoValues
                                                      ?.errors?.bvn?.length > 0
                                                : false
                                        }
                                        hint={
                                            singleDirectorInfoValues?.errors
                                                ?.bvn
                                        }
                                    />
                                </div>
                            )}
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Address
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="address"
                                    value={
                                        singleDirectorInfoValues.values.address
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder=""
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.address?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.address?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.address
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Postal Code
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="postal_code"
                                    value={
                                        singleDirectorInfoValues.values
                                            .postal_code
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder=""
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.postal_code?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.postal_code?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.postal_code
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Government-Issued ID
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <SearchableSelect
                                    name="valid_id_type"
                                    options={identityTypeOptions}
                                    selected={
                                        singleDirectorInfoValues.values
                                            .valid_id_type
                                    }
                                    handleSelected={() => {}}
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_type
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_type?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.valid_id_type?.length > 0
                                            : false
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Government-Issued ID Number
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <Input
                                    name="valid_id_number"
                                    value={
                                        singleDirectorInfoValues.values
                                            .valid_id_number
                                    }
                                    onChange={
                                        singleDirectorInfoValues.handleChange
                                    }
                                    placeholder=""
                                    type="type"
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_number?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.valid_id_number?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_number
                                    }
                                />
                            </div>
                        </div>

                        <div className="flex flex-col items-center gap-5 lg:flex-row">
                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Govt ID Card
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <FileInput
                                    name={`valid_id_file`}
                                    setFieldValue={
                                        singleDirectorInfoValues.setFieldValue
                                    }
                                    file={
                                        singleDirectorInfoValues.values
                                            .valid_id_file
                                    }
                                    documentType={
                                        singleDirectorInfoValues.values
                                            .valid_id_file?.name
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_file?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.valid_id_file?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.valid_id_file
                                    }
                                />
                            </div>

                            <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                                <Label className="mb-[px] text-[13px] text-[#414651]">
                                    Proof Of Address
                                    <span className="text-red-500">*</span>{" "}
                                </Label>

                                <FileInput
                                    name={`proof_of_address_file`}
                                    setFieldValue={
                                        singleDirectorInfoValues.setFieldValue
                                    }
                                    file={
                                        singleDirectorInfoValues.values
                                            .proof_of_address_file
                                    }
                                    documentType={
                                        singleDirectorInfoValues.values
                                            .proof_of_address_file?.name
                                    }
                                    error={
                                        singleDirectorInfoValues?.errors
                                            ?.proof_of_address_file?.length
                                            ? singleDirectorInfoValues?.errors
                                                  ?.proof_of_address_file
                                                  ?.length > 0
                                            : false
                                    }
                                    hint={
                                        singleDirectorInfoValues?.errors
                                            ?.proof_of_address_file
                                    }
                                />
                            </div>
                        </div>
                    </div>

                    <div className="mx-auto mt-[52px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
                        <Button
                            variant="ghost"
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                            type="button"
                            onClick={() =>
                                dispatch(updateDirectorsInfoKybEditMode(false))
                            }
                        >
                            Cancel
                        </Button>
                        <Button
                            type="submit"
                            variant={"primary"}
                            className="flex h-[50px] w-full flex-1 items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                            disabled={
                                // !singleDirectorInfoValues.dirty ||
                                Object.values(singleDirectorInfoValues.errors)
                                    .length > 0 || loading
                            }
                        >
                            {loading ? <Spinner /> : "Submit"}
                        </Button>
                    </div>
                </form>
            </div>
        </TooltipProvider>
    );
};

export default EditDirector;
