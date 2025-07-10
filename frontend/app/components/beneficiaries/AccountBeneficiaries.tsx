"use client";
import React, { useState } from "react";
import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import Image from "next/image";
import FilterPopover from "../ui/filters/FilterPopover";
import SearchBar from "../form/input/SearchBar";
import useBeneficiariesFilters from "@/hooks/beneficiaries/useBeneficiariesFilters";
import AccountFilterSubsection from "../accounts/_partial/AccountFilterSubsection";
import {
    useDeleteBeneficiaryMutation,
    useFetchBeneficiariesQuery,
} from "@/apiSlices/beneficiary/beneficiaryAPISlice";
import CustomTable from "../tables/CustomTable";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { getNameInitials } from "@/lib/utils";
import { countryNameToFlagMap } from "@/constants/maps";
import PencilIcon from "../svg_components/PencilIcon";
import TrashIcon from "../svg_components/TrashIcon";
import AlertIcon from "../svg_components/AlertIcon";
import AlertModal from "../modals/confirmation/AlertModal";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import BeneficiaryModal from "../modals/beneficiaries/BeneficiaryModal";
import UpdateBeneficiaryModal from "../modals/beneficiaries/UpdateBeneficiaryModal";
import ViewBeneficiaryDetailsModal from "../modals/beneficiaries/ViewBeneficiaryDetailsModal";

const AccountBeneficiaries = () => {
    const [beneficiaryId, setBeneficiaryId] = useState("");
    const [beneficiary, setBeneficiary] = useState<FormattedBeneficiary | null>(
        null,
    );
    const [searchTerm, setSearchTerm] = useState("");
    const [cursor, setCursor] = useState("");
    const [currencyCode, setCurrencyCode] = useState("");
    const [detailsModal, setDetailsModal] = useState(false);
    const [addModal, setAddModal] = useState(false);
    const [updateModal, setUpdateModal] = useState(false);
    const [deleteModal, setDeleteModal] = useState(false);
    const [confirmDeleteModal, setConfirmDeleteModal] = useState(false);
    const [confirmAddModal, setConfirmAddModal] = useState(false);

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

    const paymentMethods = checkedPaymentMethods.map(method =>
        method.toLowerCase(),
    );

    const { data, isFetching } = useFetchBeneficiariesQuery({
        cursor,
        searchTerm,
        filter: {
            currency: checkedTypes.length > 0 ? checkedTypes : "",
            payment_method: paymentMethods,
        },
    });

    const [deleteBeneficiary, { isLoading, isSuccess }] =
        useDeleteBeneficiaryMutation();

    const handleCursorChange = (cursor: string) => {
        setCursor(cursor);
    };

    const handleAddModalVisibility = (status: boolean) => setAddModal(status);

    const handleUpdateModalVisibility = (status: boolean) =>
        setUpdateModal(status);

    const handleDeleteModalVisibility = (status: boolean) =>
        setDeleteModal(status);

    const handleConfirmDeleteModalVisibility = (status: boolean) =>
        setConfirmDeleteModal(status);

    const handleConfirmAddModalVisibility = (status: boolean) =>
        setConfirmAddModal(status);

    const handleDetailsModalVisibility = (status: boolean) => {
        setDetailsModal(status);
    };

    const handleSearch = (query: string) => {
        setSearchTerm(query);
    };

    const columns: ColumnDef<FormattedBeneficiary>[] = [
        {
            accessorKey: "account_name",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Account Name
                    </Button>
                );
            },
            cell: ({ row }) => {
                const data = row.getValue("account_name") as string;
                const accountName = data.split("*")[0];
                const currency = data.split("*")[1].trim();
                const backgroundColor = data.split("*")[2];
                const initials = getNameInitials(data.split("*")[0]);

                return (
                    <div className="flex items-center gap-[12px] text-[14px] text-[#fff] dark:text-[#fff]">
                        <span
                            className="relative flex h-[32px] w-[32px] items-center justify-center rounded-full border border-[#E9EAEB] text-[12px] font-semibold text-white"
                            style={{
                                backgroundColor,
                            }}
                        >
                            {initials}
                            {currency && (
                                <Image
                                    src={`data:image/png;base64,${countryNameToFlagMap[currency]}`}
                                    alt="country flag"
                                    width={10}
                                    height={10}
                                    className="absolute right-[-2] bottom-0 z-20 flex h-[10px] w-[10px] items-center justify-center rounded-full border border-[#fff]"
                                />
                            )}
                        </span>

                        <span className="font-medium text-[#181D27] dark:text-white">
                            {accountName}
                        </span>
                    </div>
                );
            },
        },

        {
            accessorKey: "account_number",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Account Number
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("account_number")}
                </div>
            ),
        },
        {
            accessorKey: "bank_name",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Bank
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[14px] text-[#535862] dark:text-[#fff]">
                    {row.getValue("bank_name")}
                </div>
            ),
        },
        {
            accessorKey: "payment_method",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Payment Method
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[14px] font-normal text-[#535862] uppercase dark:text-[#fff]">
                    {row.getValue("payment_method")}
                </div>
            ),
        },
        {
            accessorKey: "currency",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Currency
                    </Button>
                );
            },
            cell: ({ row }) => {
                const currency = row.getValue("currency") as string;
                return (
                    <div className="flex items-center gap-[12px] text-[14px] font-normal text-[#535862] uppercase dark:text-[#fff]">
                        <Image
                            src={`data:image/png;base64,${countryNameToFlagMap[currency]}`}
                            alt="country flag"
                            width={18}
                            height={18}
                            className="z-20 flex h-[18px] w-[18px] items-center justify-center rounded-full border border-[#fff]"
                        />
                        <span>{currency}</span>
                    </div>
                );
            },
        },
        {
            accessorKey: "created_at",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    >
                        Date Added
                    </Button>
                );
            },
            cell: ({ row }) => (
                <div className="text-[14px] font-normal text-[#535862] dark:text-[#fff]">
                    {row.getValue("created_at")}
                </div>
            ),
        },
        {
            accessorKey: "id",
            header: ({ column }) => {
                return (
                    <Button
                        variant="ghost"
                        className="p-0 text-[12px] font-semibold text-[#717680] dark:text-[#fff]"
                    ></Button>
                );
            },
            cell: ({ row }) => (
                <div
                    className={`flex items-center gap-[12px] text-[14px] font-normal text-[#535862] dark:text-[#fff]`}
                >
                    <div
                        className={`${row.original.payment_method.toLowerCase() === "nuban" ? "cursor-not-allowed opacity-30" : "cursor-pointer"}`}
                        role="button"
                        onClick={e => {
                            e.stopPropagation();
                            if (
                                row.original.payment_method.toLowerCase() ===
                                "nuban"
                            )
                                return;
                            setCurrencyCode(row.original.currency);
                            setBeneficiaryId(row.original.id);
                            setUpdateModal(true);
                        }}
                    >
                        <PencilIcon />
                    </div>

                    <div
                        className="cursor-pointer"
                        role="button"
                        onClick={e => {
                            e.stopPropagation();
                            setBeneficiaryId(row.original.id);
                            setDeleteModal(true);
                        }}
                    >
                        <TrashIcon />
                    </div>
                </div>
            ),
        },
    ];

    const renderDetailsModal = () => {
        const modal = (
            <ViewBeneficiaryDetailsModal
                isOpen={detailsModal}
                currencyCode={currencyCode}
                beneficiary={beneficiary}
                handleModalVisibility={handleDetailsModalVisibility}
            />
        );

        return modal;
    };

    return (
        <div className="w-full">
            {renderDetailsModal()}
            <BeneficiaryModal
                isOpen={addModal}
                currencyCode={""}
                handleModalVisibility={handleAddModalVisibility}
                handleConfirmModalVisibility={handleConfirmAddModalVisibility}
                isDisabled={false}
            />
            <UpdateBeneficiaryModal
                isOpen={updateModal}
                currencyCode={currencyCode}
                handleModalVisibility={handleUpdateModalVisibility}
                handleConfirmModalVisibility={handleConfirmAddModalVisibility}
                isDisabled={false}
                beneficiaryId={beneficiaryId}
            />
            <AlertModal
                isOpen={deleteModal}
                title={`Delete Beneficiary?`}
                description={`Are you sure you want to delete this beneficiary?`}
                iconBgColor="#FEE4E2"
                Icon={AlertIcon}
                handleModalVisibility={handleDeleteModalVisibility}
                loading={isLoading}
                isSuccessful={isSuccess}
                handler={async () => {
                    await deleteBeneficiary({ id: beneficiaryId });
                }}
                onSuccessCallback={() => {
                    handleConfirmDeleteModalVisibility(true);
                }}
            />
            <ConfirmationModal
                isOpen={confirmAddModal}
                title={`Beneficiary Added`}
                description={`New beneficiary successfully added`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmAddModalVisibility}
            />
            <ConfirmationModal
                isOpen={confirmDeleteModal}
                title={`Beneficiary Deleted`}
                description={`Beneficiary successfully deleted`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleConfirmDeleteModalVisibility}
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
                        options={["NGN", "USD"]}
                        checkedStatuses={checkedTypes}
                        onToggle={toggleType}
                    />
                    <AccountFilterSubsection
                        label="Payment Method"
                        open={isPaymentMethodOpen}
                        onOpen={togglePaymentMethodPopover}
                        options={["ACH", "SWIFT", "NUBAN"]}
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
                        onClick={() => setAddModal(true)}
                    >
                        Add Beneficiary
                    </Button>
                </div>
            </div>

            {data?.beneficiaries !== undefined &&
            data?.beneficiaries.length > 0 ? (
                <div className="mt-[24px] mb-[-10px] hidden h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5 md:flex dark:border-[#373A41]">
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
                    setDetailsModal(true);
                    setBeneficiary(item);
                }}
                resource="Beneficiaries"
                isShowControls={false}
            />
        </div>
    );
};

export default AccountBeneficiaries;
