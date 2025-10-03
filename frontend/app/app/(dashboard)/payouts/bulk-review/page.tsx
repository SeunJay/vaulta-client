"use client";
import React, { useEffect, useState } from "react";
import { Label } from "@/components/ui/label";
import { Button } from "@/components/ui/button";
import Input from "@/components/form/input/InputField";
import AccountSwitcher from "@/components/payouts/_partial/AccountSwitcher";
import { ProtectedRoute } from "@/components/protected/ProtectedRoute";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import CustomTable from "../../../../components/tables/CustomTable";
import { getPayoutBeneficiaryColumns } from "./payoutBeneficiaryColumns";
import {
    getBulkPayoutBeneficiaries,
    removePayoutBeneficiary,
} from "@/redux/payout/payoutSlice";
import PlusIcon from "@/components/svg_components/PlusIcon";
import AddPayoutModal from "@/components/modals/payouts/AddPayoutModal";
import { parseCurrencyString } from "@/lib/utils";
import { useRouter } from "next/navigation";
import AlertModal from "@/components/modals/confirmation/AlertModal";
import AlertIcon from "@/components/svg_components/AlertIcon";
import ConfirmationModal from "@/components/modals/confirmation/ConfirmationModal";
import SuccessIcon from "@/components/svg_components/SuccessIcon";
import UpdatePayoutModal from "@/components/modals/payouts/UpdatePayoutModal";
import BulkPayoutConfirmation from "@/components/payouts/_partial/BulkPayoutConfirmation";
import BeneficiaryModal from "@/components/modals/beneficiaries/BeneficiaryModal";
import DocumentPreviewModal from "@/components/modals/kyb/bio-verification/DocumentPreviewModal";

const ITEMS_PER_PAGE = 10;

const BulkPayoutReview = () => {
    const router = useRouter();
    const dispatch = useAppDispatch();
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);
    const [cursor, setCursor] = useState(0);
    const [beneficiaryId, setBeneficiaryId] = useState("");
    const [groupName, setGroupName] = useState("");
    const [isConfirmation, setIsPayoutConfirmation] = useState(false);
    const [isPreviewModalOpen, setIsPreviewModalOpen] = useState(false);
    const [fileExtension, setFileExtension] = useState("");
    const [fileUrl, setFileUrl] = useState("");
    const [openAddPayoutModal, setOpenAddPayoutModal] = useState(false);
    const [confirmRemovalModal, setConfirmRemovalModal] = useState(false);
    const [removeBeneficiaryModal, setRemoveBeneficiaryModal] = useState(false);
    const [updateBeneficiaryModal, setUpdateBeneficiaryModal] = useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);

    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id, network, wallet_address } =
        activeAccount;

    const accountBalance = parseCurrencyString(balance);

    // Slice beneficiaries based on cursor
    const currentItems = beneficiaries.slice(cursor, cursor + ITEMS_PER_PAGE);

    // Define cursors
    const hasPrevious = cursor > 0;
    const hasNext = cursor + ITEMS_PER_PAGE < beneficiaries.length;

    const previousCursor = hasPrevious ? String(cursor - ITEMS_PER_PAGE) : "";
    const nextCursor = hasNext ? String(cursor + ITEMS_PER_PAGE) : "";

    const handleCursorChange = (cursor: string) => {
        const parsed = parseInt(cursor, 10);
        if (!isNaN(parsed)) {
            setCursor(parsed);
        }
    };

    useEffect(() => {
        if (beneficiaries.length === 0) {
            router.push("/payouts");
        }
    }, [beneficiaries]);

    const handlePreviewModalVisibility = (status: boolean) => {
        setIsPreviewModalOpen(status);
    };

    const handleRemoveBeneficiaryModal = (status: boolean) => {
        setRemoveBeneficiaryModal(status);
    };

    const onRemoveBeneficiary = (id: string) => {
        setBeneficiaryId(id);
        setRemoveBeneficiaryModal(true);
    };

    const onEditBeneficiary = (id: string) => {
        setBeneficiaryId(id);
        setUpdateBeneficiaryModal(true);
    };

    const handleBeneficiaryModalVisibility = (status: boolean) => {
        setOpenAddPayoutModal(false);
        setAddBeneficiaryModalOpen(status);
    };

    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const handleUpdateModalVisibility = (status: boolean) => {
        setUpdateBeneficiaryModal(status);
    };
    const handleModalVisibility = (status: boolean) => {
        setOpenAddPayoutModal(status);
    };

    const handleConfirmRemovalModalVisibility = (status: boolean) => {
        setConfirmRemovalModal(status);
    };

    const handleGroupNameChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setGroupName(e.target.value);
    };

    const handlePayoutConfirmation = (status: boolean) => {
        setIsPayoutConfirmation(status);
    };

    const handleFilePreview = (file: File) => {
        const fileUrl = URL.createObjectURL(file);
        const extension = file.name.split(".").pop();
        setFileExtension(extension || "");
        setFileUrl(fileUrl);
        setIsPreviewModalOpen(true);
    };

    const columns = getPayoutBeneficiaryColumns({
        onRemoveBeneficiary,
        onEditBeneficiary,
        handleFilePreview,
    });

    return (
        <div className="no-scrollbar mx-auto mt-[100px] mb-[32px] h-[calc(100vh-150px)] w-[90%] overflow-auto md:w-[95%] lg:h-[calc(100vh-150px)] lg:w-full xl:mt-[0px]">
            <ProtectedRoute>
                <DocumentPreviewModal
                    name={"Invoice"}
                    isOpen={isPreviewModalOpen}
                    fileExtension={fileExtension}
                    url={fileUrl}
                    handleModalVisibility={handlePreviewModalVisibility}
                />
                <BeneficiaryModal
                    isOpen={addBeneficiaryModalOpen}
                    currencyCode={currencyCode}
                    handleModalVisibility={handleBeneficiaryModalVisibility}
                    handleConfirmModalVisibility={
                        handleBeneficiaryConfirmModalVisibility
                    }
                />
                <AddPayoutModal
                    isOpen={openAddPayoutModal}
                    currencyCode={currencyCode}
                    network={network ?? ""}
                    handleModalVisibility={handleModalVisibility}
                    balance={accountBalance}
                    handleBeneficiaryModalVisibility={
                        handleBeneficiaryModalVisibility
                    }
                />
                <UpdatePayoutModal
                    id={beneficiaryId}
                    isOpen={updateBeneficiaryModal}
                    currencyCode={currencyCode}
                    handleModalVisibility={handleUpdateModalVisibility}
                    balance={accountBalance}
                    handleBeneficiaryModalVisibility={
                        handleBeneficiaryModalVisibility
                    }
                />
                <AlertModal
                    isOpen={removeBeneficiaryModal}
                    title={`Remove Beneficiary`}
                    description={`Are you sure you want to this beneficiary?`}
                    iconBgColor={`#FEE4E2`}
                    Icon={AlertIcon}
                    handleModalVisibility={handleRemoveBeneficiaryModal}
                    loading={false}
                    isSuccessful={false}
                    handler={() => {
                        dispatch(removePayoutBeneficiary(beneficiaryId));
                        handleRemoveBeneficiaryModal(false);
                        handleConfirmRemovalModalVisibility(true);
                    }}
                />
                <ConfirmationModal
                    isOpen={confirmRemovalModal}
                    title="Beneficiary Removed"
                    description="Beneficiary removed successfully"
                    iconBgColor="#DCFAE6"
                    Icon={SuccessIcon}
                    handleModalVisibility={handleConfirmRemovalModalVisibility}
                />
                {!isConfirmation ? (
                    <>
                        <section className="w-full">
                            <div className="flex flex-col gap-[13px]">
                                <div className="flex h-auto flex-col gap-[6px]">
                                    <p className="m-0 text-[14px] font-medium text-[#414651] dark:text-[#fff]">
                                        Paying with
                                    </p>
                                    <AccountSwitcher
                                        id={id}
                                        currencyCode={currencyCode}
                                        balance={balance}
                                        network={network ?? ""}
                                    />
                                </div>

                                {/*  */}
                                <div className="flex w-full flex-col gap-[7px] md:w-[50%]">
                                    <Label className="mb-[px] text-[13px] text-[#414651]">
                                        Group Name
                                        <span className="text-red-500">*</span>
                                    </Label>

                                    <Input
                                        name="groupName"
                                        value={groupName}
                                        onChange={handleGroupNameChange}
                                        placeholder=""
                                        type="type"
                                    />
                                </div>
                            </div>

                            <div className="mt-[40px]">
                                <div className="no-scrollbar h-full w-full overflow-auto">
                                    <section className="mb-[-10px] flex h-[69px] w-full items-center rounded-t-lg border border-b-0 border-[#E9EAEB] px-5.5">
                                        <div className="flex w-full justify-between gap-2">
                                            <h2 className="font-semibold">
                                                Payout
                                            </h2>
                                        </div>

                                        <Button
                                            type="button"
                                            className="h-[40px] w-[140px] cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                                            onClick={() =>
                                                handleModalVisibility(true)
                                            }
                                        >
                                            <PlusIcon strokeColor="#A4A7AE" />
                                            Add Payout
                                        </Button>
                                    </section>

                                    <CustomTable
                                        isLoading={false}
                                        data={currentItems || []}
                                        columns={columns}
                                        page={
                                            Math.floor(
                                                cursor / ITEMS_PER_PAGE,
                                            ) + 1
                                        }
                                        previousCursor={previousCursor}
                                        nextCursor={nextCursor}
                                        handleCursorChange={handleCursorChange}
                                        hasNextPage={false}
                                        onSelectItem={item => {}}
                                        resource="Payout Beneficiaries"
                                        headerPadding=""
                                        hideOnMobile={false}
                                    />
                                </div>

                                <div className="mx-auto mt-[25px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:w-[50%] md:flex-row md:gap-5">
                                    <Button
                                        variant="ghost"
                                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                                        type="button"
                                        onClick={() => router.push("/payouts")}
                                    >
                                        Cancel
                                    </Button>
                                    <Button
                                        onClick={() =>
                                            setIsPayoutConfirmation(true)
                                        }
                                        type="submit"
                                        variant={"primary"}
                                        className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                                    >
                                        Continue
                                    </Button>
                                </div>
                            </div>
                        </section>
                    </>
                ) : (
                    <BulkPayoutConfirmation
                        handlePayoutConfirmation={handlePayoutConfirmation}
                        currencyCode={currencyCode}
                        balance={balance}
                    />
                )}
            </ProtectedRoute>
        </div>
    );
};

export default BulkPayoutReview;
