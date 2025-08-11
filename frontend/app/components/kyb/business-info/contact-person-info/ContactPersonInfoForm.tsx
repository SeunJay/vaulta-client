import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import Input from "@/components/form/input/InputField";
import { Button } from "@/components/ui/button";
import { useAppDispatch } from "@/redux/hook";
import {
    updateBusinessInfoActiveTab,
    updateDirectorsInfoActiveTab,
    updateKybEditMode,
    updateKybTab,
} from "@/redux/kyb/kybSlice";
import CustomDatepicker from "@/components/form/custom-datepicker/CustomDatepicker";
import SearchableSelect from "@/components/form/input/SearchableSelect";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import useContactPersonInfoController from "./useContactPersonInfoController";
import { genderOptions, identityTypeOptions } from "@/constants";
import CustomPhoneInput from "@/components/form/CustomPhoneInput";

const ContactPersonInfoForm = () => {
    const [confirmModal, setConfirmModal] = useState(false);
    const [selectedID, setSelectedID] = useState("");

    const dispatch = useAppDispatch();

    const handleConfirmModalVisibility = (status: boolean) => {
        setConfirmModal(status);
    };
    const { loading, isSuccessful, contactPersonInfoValues } =
        useContactPersonInfoController();

    useEffect(() => {
        if (isSuccessful) {
            setConfirmModal(true);
            contactPersonInfoValues.resetForm();
        }
    }, [isSuccessful]);

    const renderConfirmModal = () => {
        const modal = (
            <ConfirmationModal
                isOpen={confirmModal}
                title={`Contact Person Information`}
                description={`Contact person info submitted successfully`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmModalVisibility}
                callback={() => {
                    dispatch(updateKybEditMode(false))
                    // dispatch(updateBusinessInfoActiveTab(""));
                    dispatch(updateDirectorsInfoActiveTab("director-info"));
                }}
            />
        );

        return modal;
    };

    return (
        <div className="mt-[-25px] w-full pt-0 pb-6 xl:max-w-[700px] 2xl:max-w-[900px]">
            {renderConfirmModal()}

            <form
                className="mt-4 h-auto w-full"
                onSubmit={contactPersonInfoValues.handleSubmit}
            >
                <div className="flex flex-col gap-6">
                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                First Name
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="first_name"
                                value={
                                    contactPersonInfoValues.values.first_name
                                }
                                onChange={contactPersonInfoValues.handleChange}
                                placeholder=""
                                type="type"
                                error={
                                    contactPersonInfoValues?.errors?.first_name
                                        ?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.first_name?.length > 0
                                        : false
                                }
                                hint={
                                    contactPersonInfoValues?.errors?.first_name
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Last Name
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="last_name"
                                value={contactPersonInfoValues.values.last_name}
                                onChange={contactPersonInfoValues.handleChange}
                                error={
                                    contactPersonInfoValues?.errors?.last_name
                                        ?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.last_name?.length > 0
                                        : false
                                }
                                hint={
                                    contactPersonInfoValues?.errors?.last_name
                                }
                                placeholder=""
                                type="type"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Email
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="email"
                                value={contactPersonInfoValues.values.email}
                                onChange={contactPersonInfoValues.handleChange}
                                error={
                                    contactPersonInfoValues?.errors?.email
                                        ?.length
                                        ? contactPersonInfoValues?.errors?.email
                                              ?.length > 0
                                        : false
                                }
                                hint={contactPersonInfoValues?.errors?.email}
                                placeholder=""
                                type="type"
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Gender
                                <span className="text-red-500">*</span>
                            </Label>

                            <SearchableSelect
                                name="gender"
                                options={genderOptions}
                                selected={contactPersonInfoValues.values.gender}
                                handleSelected={() => {}}
                                onChange={contactPersonInfoValues.handleChange}
                                hint={contactPersonInfoValues?.errors?.gender}
                                error={
                                    contactPersonInfoValues?.errors?.gender
                                        ?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.gender?.length > 0
                                        : false
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Phone Number
                                <span className="text-red-500">*</span>
                            </Label>

                            <CustomPhoneInput
                                name="phone_number"
                                defaultValue={
                                    contactPersonInfoValues.values.phone_number
                                }
                                onChange={value => {}}
                                handleChange={
                                    contactPersonInfoValues.handleChange
                                }
                                error={
                                    contactPersonInfoValues?.errors
                                        ?.phone_number?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.phone_number?.length > 0
                                        : false
                                }
                                hint={
                                    contactPersonInfoValues?.errors
                                        ?.phone_number
                                }
                            />
                        </div>
                    </div>

                    <div className="flex flex-col items-center gap-5 lg:flex-row">
                        <div className="flex w-full flex-col gap-[7px]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Date of Birth
                                <span className="text-red-500">*</span>
                            </Label>

                            <CustomDatepicker
                                name="date_of_birth"
                                value={
                                    contactPersonInfoValues.values.date_of_birth
                                }
                                onChange={date => {
                                    if (date) {
                                        contactPersonInfoValues.setFieldValue(
                                            "date_of_birth",
                                            date.toISOString(),
                                        );
                                    } else {
                                        contactPersonInfoValues.setFieldValue(
                                            "date_of_birth",
                                            "",
                                        );
                                    }
                                }}
                                error={
                                    contactPersonInfoValues?.errors
                                        ?.date_of_birth?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.date_of_birth?.length > 0
                                        : false
                                }
                                hint={
                                    contactPersonInfoValues?.errors
                                        ?.date_of_birth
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
                                name="government_issued_id_type"
                                options={identityTypeOptions}
                                selected={
                                    contactPersonInfoValues.values
                                        .government_issued_id_type
                                }
                                handleSelected={setSelectedID}
                                onChange={contactPersonInfoValues.handleChange}
                                hint={
                                    contactPersonInfoValues?.errors
                                        ?.government_issued_id_type
                                }
                                error={
                                    contactPersonInfoValues?.errors
                                        ?.government_issued_id_type?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.government_issued_id_type
                                              ?.length > 0
                                        : false
                                }
                            />
                        </div>

                        <div className="flex w-full flex-col gap-[7px] lg:w-[50%]">
                            <Label className="mb-[px] text-[13px] text-[#414651]">
                                Government-Issued ID Number
                                <span className="text-red-500">*</span>
                            </Label>

                            <Input
                                name="government_issued_id_number"
                                value={
                                    contactPersonInfoValues.values
                                        .government_issued_id_number
                                }
                                onChange={contactPersonInfoValues.handleChange}
                                placeholder=""
                                type="text"
                                error={
                                    contactPersonInfoValues?.errors
                                        ?.government_issued_id_number?.length
                                        ? contactPersonInfoValues?.errors
                                              ?.government_issued_id_number
                                              ?.length > 0
                                        : false
                                }
                                hint={
                                    contactPersonInfoValues?.errors
                                        ?.government_issued_id_number
                                }
                            />
                        </div>
                    </div>
                </div>

                <div className="mx-auto mt-[46px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5 lg:w-[90%] xl:w-[85%]">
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
                            !contactPersonInfoValues.dirty ||
                            Object.values(contactPersonInfoValues.errors)
                                .length > 0 ||
                            loading
                        }
                    >
                        {loading ? "loading..." : "Submit"}
                    </Button>
                </div>
            </form>
        </div>
    );
};

export default ContactPersonInfoForm;
