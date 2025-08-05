import { ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { FormattedBeneficiary } from "@/apiSlices/beneficiary/beneficiaryAPI.types";
import { getNameInitials } from "@/lib/utils";
import Image from "next/image";
import { countryNameToFlagMap } from "@/constants/maps";
import PencilIcon from "@/components/svg_components/PencilIcon";
import TrashIcon from "@/components/svg_components/TrashIcon";

interface Params {
    setBeneficiaryId: (id: string) => void;
    setCurrencyCode: (id: string) => void;
    toggleDeleteModal: (
        key: "add" | "delete" | "details",
        val: boolean,
    ) => void;
}

export const getAccountBeneficiariesColumns = ({
    setBeneficiaryId,
    setCurrencyCode,
    toggleDeleteModal,
}: Params): ColumnDef<FormattedBeneficiary>[] => [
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
                        toggleDeleteModal("delete", true);
                    }}
                >
                    <TrashIcon />
                </div>
            </div>
        ),
    },
];
