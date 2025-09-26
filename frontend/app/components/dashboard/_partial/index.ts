export const NGNGraphData = [
    {
        day: "Mon",
        dayAbbrev: "Mon",
        amount: 1500,
    },
    {
        day: "Tue",
        dayAbbrev: "Tue",
        amount: 1510,
    },
    {
        day: "Wed",
        dayAbbrev: "Wed",
        amount: 1420,
    },
    {
        day: "Thur",
        dayAbbrev: "Thu",
        amount: 1520,
    },
    {
        day: "Fri",
        dayAbbrev: "Fri",
        amount: 1540,
    },
    {
        day: "Sat",
        dayAbbrev: "Sat",
        amount: 1550,
    },
    {
        day: "Sun",
        dayAbbrev: "Sun",
        amount: 1660,
    },
];

export const GBNGraphData = [
    {
        day: "Mon",
        dayAbbrev: "Mon",
        amount: 1200,
    },
    {
        day: "Tue",
        dayAbbrev: "Tue",
        amount: 1510,
    },
    {
        day: "Wed",
        dayAbbrev: "Wed",
        amount: 1320,
    },
    {
        day: "Thur",
        dayAbbrev: "Thu",
        amount: 1920,
    },
    {
        day: "Fri",
        dayAbbrev: "Fri",
        amount: 2540,
    },
    {
        day: "Sat",
        dayAbbrev: "Sat",
        amount: 3250,
    },
    {
        day: "Sun",
        dayAbbrev: "Sun",
        amount: 1760,
    },
];

export const USDGraphData = [
    {
        day: "Mon",
        dayAbbrev: "Mon",
        amount: 1,
    },
    {
        day: "Tue",
        dayAbbrev: "Tue",
        amount: 1,
    },
    {
        day: "Wed",
        dayAbbrev: "Wed",
        amount: 1,
    },
    {
        day: "Thur",
        dayAbbrev: "Thu",
        amount: 1,
    },
    {
        day: "Fri",
        dayAbbrev: "Fri",
        amount: 1,
    },
    {
        day: "Sat",
        dayAbbrev: "Sat",
        amount: 1,
    },
    {
        day: "Sun",
        dayAbbrev: "Sun",
        amount: 1,
    },
];

export const transactions = [
    {
        id: "1",
        category: "Inflow",
        transactionType: "Wire Transfer",
        amount: "+$3,500",
        status: "Success",
        reference: "XXXX-1234",
        fee: "$50",
        dateCreated: "5 Feb, 2025",
        dateCompleted: "5 Feb, 2025",
    },
    {
        id: "2",
        category: "Inflow",
        transactionType: "Wire Transfer",
        amount: "+$11,500",
        status: "Success",
        reference: "XXXX-1234",
        dateCreated: "5 Feb, 2025",
        fee: "$10",
        dateCompleted: "5 Feb, 2025",
    },
    {
        id: "3",
        category: "Outflow",
        transactionType: "Bulk Payout",
        amount: "-$122,500",
        status: "Failed",
        reference: "XXXX-1234",
        dateCreated: "5 Feb, 2025",
        fee: "$10",
        dateCompleted: "5 Feb, 2025",
    },
    {
        id: "4",
        category: "Inflow",
        transactionType: "Local Transfer",
        amount: "+₦500,000",
        status: "Completed",
        reference: "XXXX-1234",
        dateCreated: "5 Feb, 2025",
        fee: "$10",
        dateCompleted: "5 Feb, 2025",
    },
    {
        id: "5",
        category: "Inflow",
        transactionType: "Refund",
        amount: "+$1,700",
        reference: "XXXX-1234",
        status: "Failed",
        dateCreated: "5 Feb, 2025",
        fee: "$10",
        dateCompleted: "5 Feb, 2025",
    },
    {
        id: "6",
        category: "Outflow",
        transactionType: "Single Payout",
        amount: "-₦350,000",
        reference: "XXXX-1234",
        fee: "$10",
        status: "Completed",
        dateCreated: "5 Feb, 2025",
        dateCompleted: "5 Feb, 2025",
    },
];

export const transactionStatusClassMap: Record<string, string> = {
    success:
        "border-[#ABEFC6] bg-[#ECFDF3] dark:bg-[#053321] text-[#067647] dark:text-[#75E0A7] dark:border[#085D3A]",
    completed:
        "border-[#ABEFC6] bg-[#ECFDF3] dark:bg-[#053321] text-[#067647] dark:text-[#75E0A7] dark:border[#085D3A]",
    failed: "border-[#FECDCA] bg-[#FEF3F2] dark:bg-[#55160C] text-[#B42318] dark:text-[#FDA29B] dark:border-[#912018]",
    processing:
        "border-[#FEEE95] bg-[#FEFBE8] dark:bg-[#4E1D09] text-[#A15C07] dark:text-[#FEC84B] dark:border-[#93370D]",
    pending:
        "border-[#FEEE95] bg-[#FEFBE8] dark:bg-[#4E1D09] text-[#A15C07] dark:text-[#FEC84B] dark:border-[#93370D]",
    "pending-approval":
        "border-[#FEEE95] bg-[#FEFBE8] dark:bg-[#4E1D09] text-[#A15C07] dark:text-[#FEC84B] dark:border-[#93370D]",
    "awaiting-deposit":
        "border-[#FEEE95] bg-[#FEFBE8] dark:bg-[#4E1D09] text-[#A15C07] dark:text-[#FEC84B] dark:border-[#93370D]",
};

export const transactionDotClassMap: Record<string, string> = {
    success: "bg-[#17B26A]",
    completed: "bg-[#17B26A]",
    failed: "bg-[#F04438]",
    processing: "bg-[#EAAA08]",
    pending: "bg-[#EAAA08]",
    "pending-approval": "bg-[#EAAA08]",
    "awaiting-deposit": "bg-[#EAAA08]",
};
