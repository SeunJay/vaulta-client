"use client";
import React, { useState } from "react";
import { Button } from "@/components/ui/button";
import FilterPopover from "../ui/filters/FilterPopover";
import SearchBar from "../form/input/SearchBar";
import useBeneficiariesFilters from "@/hooks/beneficiaries/useBeneficiariesFilters";
import AccountFilterSubsection from "../accounts/_partial/AccountFilterSubsection";
import { useDeleteBeneficiaryMutation } from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import CustomTable from "../tables/CustomTable";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import AlertIcon from "../svg_components/AlertIcon";
import AlertModal from "../modals/confirmation/AlertModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import BeneficiaryModal from "../modals/beneficiaries/BeneficiaryModal";
import UpdateBeneficiaryModal from "../modals/beneficiaries/UpdateBeneficiaryModal";
import ViewBeneficiaryDetailsModal from "../modals/beneficiaries/ViewBeneficiaryDetailsModal";
import { useFetchCryptoBeneficiariesQuery } from "@/apiSlices/external-wallet/externalWalletAPISlice";
import { getCryptoBeneficiariesColumns } from "./_partials/CryptoBeneficiariesColumns";
import { useAppSelector } from "@/redux/hook";
import { getCurrencyDetails } from "@/redux/settings/settingsSlice";

const CryptoBeneficiaries = () => {
    const currencyDetails = useAppSelector(getCurrencyDetails);
    const supportedCurrencies = Object.entries(currencyDetails ?? {})
        .filter(([key, value]) => !value.has_minor && key)
        .map(([key]) => key);
    const [beneficiaryId, setBeneficiaryId] = useState("");
    const [beneficiary, setBeneficiary] = useState<FormattedBeneficiary | null>(
        null,
    );
    const [currencyCode, setCurrencyCode] = useState("");
    const [searchTerm, setSearchTerm] = useState("");
    const [cursor, setCursor] = useState("");

    const [modals, setModals] = useState({
        add: false,
        details: false,
        update: false,
        delete: false,
        confirmAdd: false,
        confirmUpdate: false,
        confirmDelete: false,
    });

    const toggleModal = (key: keyof typeof modals, value: boolean) =>
        setModals(prev => ({ ...prev, [key]: value }));

    const {
        isTypeOpen,
        toggleTypePopover,
        checkedTypes,
        toggleFilterPopover,
        isFilterOpen,
        toggleType,
        togglePaymentMethod,
        togglePaymentMethodPopover,
        isPaymentMethodOpen,
        checkedPaymentMethods,
    } = useBeneficiariesFilters();

    const [deleteBeneficiary, { isLoading, isSuccess }] =
        useDeleteBeneficiaryMutation();

    const handleCursorChange = (cursor: string) => {
        setCursor(cursor);
    };

    const { data, isFetching } = useFetchCryptoBeneficiariesQuery({
        cursor,
        searchTerm,
        filter: {
            currency: checkedTypes.length > 0 ? checkedTypes : "",
            network:
                checkedPaymentMethods.length > 0 ? checkedPaymentMethods : "",
        },
    });

    const handleSearch = (query: string) => {
        setSearchTerm(query);
    };

    const columns = getCryptoBeneficiariesColumns({
        setBeneficiaryId,
        toggleDeleteModal: toggleModal,
    });

    const renderDetailsModal = () => {
        const modal = (
            <ViewBeneficiaryDetailsModal
                isOpen={modals.details}
                beneficiary={beneficiary}
                currencyCode={currencyCode}
                handleModalVisibility={val => toggleModal("details", val)}
            />
        );

        return modal;
    };

    return (
        <div className="w-full">
            {renderDetailsModal()}
            <BeneficiaryModal
                isOpen={modals.add}
                currencyCode={"USDT"}
                handleModalVisibility={val => toggleModal("add", val)}
                handleConfirmModalVisibility={val =>
                    toggleModal("confirmAdd", val)
                }
                isDisabled={false}
            />
            <UpdateBeneficiaryModal
                isOpen={modals.update}
                currencyCode={currencyCode}
                handleModalVisibility={val => toggleModal("update", val)}
                handleConfirmModalVisibility={val =>
                    toggleModal("confirmUpdate", val)
                }
                isDisabled={false}
                beneficiaryId={beneficiaryId}
            />
            <AlertModal
                isOpen={modals.delete}
                title={`Delete Beneficiary?`}
                description={`Are you sure you want to delete this beneficiary?`}
                iconBgColor="#FEE4E2"
                Icon={AlertIcon}
                handleModalVisibility={val => toggleModal("delete", val)}
                loading={isLoading}
                isSuccessful={isSuccess}
                handler={async () => {
                    await deleteBeneficiary({ id: beneficiaryId });
                }}
                onSuccessCallback={() => {
                    toggleModal("confirmDelete", true);
                }}
            />
            <ConfirmationModal
                isOpen={modals.confirmAdd}
                title={`Beneficiary Added`}
                description={`New beneficiary successfully added`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={val => toggleModal("confirmAdd", val)}
            />
            <ConfirmationModal
                isOpen={modals.confirmDelete}
                title={`Beneficiary Deleted`}
                description={`Beneficiary successfully deleted`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={val => toggleModal("confirmDelete", val)}
            />
            <div className="flex flex-col justify-start gap-[16px] md:flex-row md:items-center md:justify-between">
                <FilterPopover
                    isOpen={isFilterOpen}
                    toggleFilterPopover={toggleFilterPopover}
                >
                    <AccountFilterSubsection
                        label="Currency"
                        open={isTypeOpen}
                        onOpen={toggleTypePopover}
                        options={supportedCurrencies}
                        checkedStatuses={checkedTypes}
                        onToggle={toggleType}
                    />
                    <AccountFilterSubsection
                        label="Network"
                        open={isPaymentMethodOpen}
                        onOpen={togglePaymentMethodPopover}
                        options={["TRC20", "ERC20"]}
                        checkedStatuses={checkedPaymentMethods}
                        onToggle={togglePaymentMethod}
                    />
                </FilterPopover>

                <div className="flex flex-col gap-[10px] md:flex-row md:items-center">
                    <SearchBar
                        onSearch={handleSearch}
                        placeholder="Search account name"
                        className="h-[42px] w-full md:w-[320px]"
                    />

                    <Button
                        type="button"
                        variant={"primary"}
                        className="flex h-[34px] flex-1 cursor-pointer items-center gap-[7px] rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-normal text-[#fff] md:h-[42px] md:w-[160px]"
                        onClick={() => toggleModal("add", true)}
                    >
                        Add Beneficiary
                    </Button>
                </div>
            </div>

            {data?.beneficiaries !== undefined &&
            data?.beneficiaries.length > 0 ? (
                <div className="mt-[24px] mb-[-19px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41] dark:bg-[#0C0E12]">
                    <div className="flex w-full justify-between gap-2">
                        <h2 className="font-semibold">Beneficiaries</h2>
                    </div>
                </div>
            ) : null}

            <CustomTable
                isLoading={isFetching}
                data={data?.beneficiaries || []}
                columns={columns}
                page={data?.pageInfo.page || 1}
                previousCursor={data?.pageInfo.previous_cursor || ""}
                nextCursor={data?.pageInfo.next_cursor || ""}
                handleCursorChange={handleCursorChange}
                hasNextPage={data?.pageInfo?.hasNextPage}
                onSelectItem={item => {
                    setBeneficiaryId(item.id);
                    setCurrencyCode(item.currency);
                    toggleModal("details", true);
                    setBeneficiary(item);
                }}
                resource="Beneficiaries"
                isShowControls={false}
                hideOnMobile={false}
            />
        </div>
    );
};

export default CryptoBeneficiaries;
