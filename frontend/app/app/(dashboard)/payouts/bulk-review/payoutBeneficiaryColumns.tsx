import { Column, ColumnDef } from "@tanstack/react-table";
import { Button } from "@/components/ui/button";
import { BulkPayoutBeneficiary } from "@/redux/payout/payoutSlice";
import EditIcon from "@/components/svg_components/EditIcon";
import DeleteIcon from "@/components/svg_components/DeleteIcon";
import EyeIcon from "@/components/svg_components/EyeIcon";

interface Params {
    onRemoveBeneficiary: (id: string) => void;
    onEditBeneficiary: (id: string) => void;
    handleFilePreview: (file: File) => void;
}

const renderHeader = (
    label: string,
    column: Column<BulkPayoutBeneficiary, unknown>,
) => (
    <Button
        variant="ghost"
        onClick={() => column.toggleSorting(column.getIsSorted() === "asc")}
        className="text-[12px] text-[#717680]"
    >
        {label}
    </Button>
);

export const getPayoutBeneficiaryColumns = ({
    onRemoveBeneficiary,
    onEditBeneficiary,
    handleFilePreview,
}: Params): ColumnDef<BulkPayoutBeneficiary>[] => [
    {
        accessorKey: "name",
        header: "Beneficiary",
        cell: ({ row }) => {
            const details = row.getValue("name") as string;
            const fullName = details.split("*")[0].trim();
            const accountNumber = details.split("*")[1].trim();
            const bankName = details.split("*")[2].trim();

            return (
                <div className="flex items-center gap-4">
                    <div className="flex flex-col gap-1 text-[14px]">
                        <span className="font-medium text-[#181D27]">
                            {fullName}
                        </span>
                        <span className="text-[#535862] capitalize">
                            {accountNumber} | {bankName}
                        </span>
                    </div>
                </div>
            );
        },
    },
    {
        accessorKey: "routing_number",
        header: ({ column }) => renderHeader("Routing Number", column),
        cell: ({ row }) => {
            return (
                <div className="w-auto text-[14px] font-normal text-[#535862]">
                    {row.getValue("routing_number")}
                </div>
            );
        },
    },
    {
        accessorKey: "payment_method",
        header: ({ column }) => renderHeader("Payment Method", column),
        cell: ({ row }) => {
            return (
                <div className="w-auto text-[14px] font-normal text-[#535862] uppercase">
                    {row.getValue("payment_method")}
                </div>
            );
        },
    },
    {
        accessorKey: "formattedAmount",
        header: ({ column }) => renderHeader("Amount", column),
        cell: ({ row }) => {
            return (
                <div className="w-auto text-[14px] font-normal text-[#535862] uppercase">
                    {row.getValue("formattedAmount")}
                </div>
            );
        },
    },
    {
        accessorKey: "invoice",
        header: ({ column }) => renderHeader("Invoice", column),
        cell: ({ row }) => {
            const invoice = row.getValue("invoice") as File | null;
            return (
                <div className="w-auto text-[14px] font-medium text-[#A15C07]">
                    {invoice ? (
                        <button
                            className="flex cursor-pointer items-center gap-2"
                            onClick={() => handleFilePreview(invoice)}
                        >
                            Preview <EyeIcon strokeColor="#EAAA08" />
                        </button>
                    ) : (
                        "-"
                    )}
                </div>
            );
        },
    },
    {
        id: "actions",
        header: ({ column }) => renderHeader("Actions", column),
        cell: ({ row }) => {
            const isFromFile = row.original.isFromFile;
            return (
                <div
                    className="flex cursor-pointer items-center gap-[10px] text-[14px] font-normal text-[#535862] dark:text-[#fff]"
                    onClick={e => {
                        e.stopPropagation();
                    }}
                >
                    <button
                        className={`cursor-pointer ${isFromFile && "opacity-5"}`}
                        onClick={() => {
                            if (isFromFile) return;
                            onEditBeneficiary(row.original.customId);
                        }}
                    >
                        <EditIcon />
                    </button>

                    <button
                        className={`cursor-pointer ${isFromFile && "opacity-5"}`}
                        onClick={() => {
                            if (isFromFile) return;
                            onRemoveBeneficiary(row.original.customId);
                        }}
                    >
                        <DeleteIcon strokeColor="#A4A7AE" />
                    </button>
                </div>
            );
        },
    },
];
