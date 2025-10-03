import React, { useEffect, useState } from "react";
import * as XLSX from "xlsx";
import { v4 as uuidv4 } from "uuid";
import AccountSwitcher from "./_partial/AccountSwitcher";
import { useAppDispatch, useAppSelector } from "@/redux/hook";
import { getDashboardData } from "@/redux/dashboard/dashboardSlice";
import { Button } from "@/components/ui/button";
import PlusIcon from "../svg_components/PlusIcon";
import CloudIcon from "../svg_components/CloudIcon";
import BulkPayoutPrompt from "./_partial/BulkPayoutPrompt";
import FileIcon from "../svg_components/FileIcon";
import AddPayoutModal from "../modals/payouts/AddPayoutModal";
import { getNameInitials, parseCurrencyString } from "@/lib/utils";
import BeneficiaryModal from "../modals/beneficiaries/BeneficiaryModal";
import {
    getBulkPayoutBeneficiaries,
    resetPayoutFields,
    updateAccountId,
    updateBeneficiariesFile,
    updateBulkBeneficiaries,
} from "@/redux/payout/payoutSlice";
import ConfirmationModal from "../modals/confirmation/ConfirmationModal";
import SuccessIcon from "../svg_components/SuccessIcon";
import { useRouter } from "next/navigation";
import usePrevious from "@/hooks/previous/usePrevious";
import { currencyNameToSymbol } from "@/constants/currencyMaps";
import formatCash from "@/lib/formatCash";

interface CsvRow {
    "Recipient Name": string;
    "Account Number": string;
    Amount: number;
    "Recipient Bank": string;
    "Bank Code": string;
    Description: string;
    Narration: string;
}

const BulkPayout = () => {
    const { activeAccount } = useAppSelector(getDashboardData);
    const { currencyCode, balance, id, network, wallet_address } =
        activeAccount;
    const router = useRouter();
    const dispatch = useAppDispatch();
    const beneficiaries = useAppSelector(getBulkPayoutBeneficiaries);
    const isMoreThanFive = beneficiaries.length > 5;
    const remainingBeneficiaries = isMoreThanFive
        ? beneficiaries.length - 5
        : 0;
    const [openAddPayoutModal, setOpenAddPayoutModal] = useState(false);
    const [addBeneficiaryModalOpen, setAddBeneficiaryModalOpen] =
        useState(false);
    const [beneficiaryConfirmModal, setBeneficiaryConfirmModal] =
        useState(false);
    const [file, setFile] = useState<File>();
    const [fileError, setFileError] = useState("");

    const prevId = usePrevious(id);

    useEffect(() => {
        if (prevId && prevId !== id) {
            dispatch(resetPayoutFields());
        }
    }, [id, prevId, dispatch]);

    const handleModalVisibility = (status: boolean) => {
        setOpenAddPayoutModal(status);
    };

    const handleBeneficiaryModalVisibility = (status: boolean) => {
        setOpenAddPayoutModal(false);
        setAddBeneficiaryModalOpen(status);
    };

    const handleBeneficiaryConfirmModalVisibility = (status: boolean) =>
        setBeneficiaryConfirmModal(status);

    const accountBalance = parseCurrencyString(balance);

    const checkFileSize = (e: React.ChangeEvent<HTMLInputElement>): boolean => {
        const size = 5000000;
        const selectedFile = e.target.files !== null ? e.target.files[0] : null;

        if (selectedFile !== null && selectedFile.size > size) {
            setFileError("File too large!");
            return false;
        }
        return true;
    };

    const handleFileChange = (e: React.ChangeEvent<HTMLInputElement>) => {
        setFileError("");
        if (!checkFileSize(e)) return;
        const file = e.target.files?.[0];
        if (file) {
            setFile(file);

            const reader = new FileReader();

            reader.onload = e => {
                const binaryData = e.target?.result;
                if (!binaryData) return;

                // Read the file into a workbook
                const workbook = XLSX.read(binaryData, { type: "binary" });

                // Get the first worksheet
                const sheetName = workbook.SheetNames[0];
                const sheet = workbook.Sheets[sheetName];

                // Convert sheet to JSON
                const parsedData: CsvRow[] = XLSX.utils.sheet_to_json(sheet);
                const filteredData = parsedData.filter(
                    row => Object.keys(row).length > 4, // keep only non-empty rows
                );

                const currencySign = currencyNameToSymbol[currencyCode];

                const bulkPayoutBeneficiaries = filteredData.map(
                    beneficiaryInfo => {
                        return {
                            id: "",
                            customId: uuidv4(),
                            name: `${beneficiaryInfo["Recipient Name"]}*${beneficiaryInfo["Account Number"]}*${beneficiaryInfo["Recipient Bank"]}`,
                            payment_method: "-",
                            routing_number: "-",
                            amount: beneficiaryInfo.Amount,
                            formattedAmount: `${formatCash(currencySign, beneficiaryInfo.Amount)}`,
                            currency: currencyCode,
                            remarks: beneficiaryInfo.Narration,
                            backgroundColor: "",
                            network: "",
                            account_number: beneficiaryInfo["Account Number"],
                            isFromFile: true
                        };
                    },
                );

                dispatch(updateBeneficiariesFile(file));
                dispatch(updateBulkBeneficiaries(bulkPayoutBeneficiaries));
            };

            reader.readAsArrayBuffer(file);
        }
    };

    const handleContinue = () => {
        dispatch(updateAccountId(id));
        router.push(`/payouts/bulk-review`);
    };

    return (
        <section className="flex w-full flex-col gap-[24px]">
            <ConfirmationModal
                isOpen={beneficiaryConfirmModal}
                title={`Beneficiary Added`}
                description={`Beneficiary successfully added.`}
                iconBgColor="#DCFAE6"
                Icon={SuccessIcon}
                handleModalVisibility={handleBeneficiaryConfirmModalVisibility}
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
            <BeneficiaryModal
                isOpen={addBeneficiaryModalOpen}
                currencyCode={currencyCode}
                handleModalVisibility={handleBeneficiaryModalVisibility}
                handleConfirmModalVisibility={
                    handleBeneficiaryConfirmModalVisibility
                }
            />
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

            <div className="flex w-full items-center justify-between">
                <div className="flex flex-col gap-[6px]">
                    <h1 className="text-[14px] leading-[20px] font-medium text-[#414651]">
                        Beneficiaries
                        <span className="ml-1 text-[14px] text-[#CA8504]">
                            *
                        </span>
                    </h1>

                    <div className="flex h-auto w-auto items-center">
                        {beneficiaries.length > 0 &&
                            beneficiaries
                                .slice(0, 5)
                                .map((beneficiary, index) => {
                                    const name = beneficiary.name.split("*")[0];
                                    return (
                                        <span
                                            key={index}
                                            className={`flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 border-white text-[12px] font-semibold text-white ${index !== 0 ? "-ml-1.5" : ""}`}
                                            style={{
                                                backgroundColor:
                                                    beneficiary.backgroundColor,
                                            }}
                                        >
                                            {getNameInitials(name)}
                                        </span>
                                    );
                                })}
                        {isMoreThanFive && (
                            <span
                                className={`-ml-1.5 flex h-[32px] w-[32px] items-center justify-center rounded-full border-2 border-white bg-[#F5F5F5] text-[12px] font-semibold text-[#535862]`}
                            >
                                +{remainingBeneficiaries}
                            </span>
                        )}
                    </div>
                </div>

                <Button
                    type="button"
                    className="h-[40px] w-[140px] cursor-pointer items-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[18px] py-[5px] text-right font-normal text-[#414651] hover:bg-[#fff] md:flex dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]"
                    onClick={() => handleModalVisibility(true)}
                >
                    <PlusIcon strokeColor="#A4A7AE" />
                    Add Payout
                </Button>
            </div>

            <section className="mt-4 flex flex-col items-center justify-center gap-[12px] rounded-[12px] border border-dashed border-[#E9EAEB] p-[16px]">
                <div className="w-auto">
                    {file ? (
                        <div className="relative w-auto">
                            <FileIcon />

                            <span className="absolute top-4 left-[-5] flex h-[16px] items-center justify-center rounded-[2.5px] bg-[#079455] p-[3px] text-center text-[10px] text-white">
                                CSV
                            </span>
                        </div>
                    ) : (
                        <div className="flex h-[40px] w-[40px] items-center justify-center rounded-[8px] border border-[#D5D7DA] p-[10px]">
                            <CloudIcon />
                        </div>
                    )}
                </div>

                <div className="flex flex-col gap-[4px]">
                    {file ? (
                        <p className="m-0 text-center text-[14px] font-semibold text-[#535862]">
                            {file.name}
                        </p>
                    ) : (
                        <>
                            <p className="m-0 text-center text-[14px] text-[#535862]">
                                Upload a csv file with a list of your
                                recipients.
                            </p>
                            <span className="m-0 text-center text-[12px] text-[#535862]">
                                (Max. 5mb)
                            </span>
                        </>
                    )}
                </div>
                <label className="flex h-[36px] w-auto cursor-pointer items-center justify-center gap-[7px] rounded-[7px] border border-[#D5D7DA] bg-[#fff] p-0 px-[9px] py-[5px] text-[14px] font-normal text-[#414651] hover:bg-[#fff] md:flex dark:border-[#373A41] dark:bg-[#000] dark:text-[#fff]">
                    <input
                        type="file"
                        className="h-0 w-0"
                        onChange={e => handleFileChange(e)}
                        accept=".csv,text/csv,.xlsx"
                    />
                    {file ? "Replace File" : "Browse File"}
                </label>
                <small className="text-center text-[10px] text-red-400">
                    {fileError}
                </small>
            </section>

            <BulkPayoutPrompt currency={currencyCode} />

            <div className="mx-auto mt-[40px] flex h-auto w-full flex-col-reverse items-center justify-between gap-4 md:flex-row md:gap-5">
                <Button
                    variant="ghost"
                    className="flex h-[50px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] border border-[#D5D7DA] p-0 px-[10px] py-[5px] text-right font-medium text-[#414651] md:h-[42px] dark:text-[#fff]"
                    type="button"
                >
                    Cancel
                </Button>

                <Button
                    type="button"
                    variant="primary"
                    className="flex h-[55px] w-full flex-1 cursor-pointer items-center gap-2 rounded-[7px] bg-[#EAAA08] p-0 px-[10px] py-[5px] text-right font-medium text-[#fff] md:h-[42px]"
                    disabled={beneficiaries.length === 0 && !file}
                    onClick={handleContinue}
                >
                    Continue
                </Button>
            </div>
        </section>
    );
};

export default BulkPayout;
