interface RouteHeaderTexts {
    header: string;
    description: string;
}

export const routeHeaderTextsMap: Record<string, RouteHeaderTexts> = {
    dashboard: {
        header: "Hello",
        description: "Here’s what’s happening with your account today",
    },
    accounts: {
        header: "Accounts",
        description: "Manage your accounts here.",
    },
    transactions: {
        header: "Transactions",
        description: "Manage your transactions here.",
    },
    payouts: {
        header: "Payout",
        description: "Manage your payouts here.",
    },
    "payouts/initiate": {
        header: "Payout",
        description: "Manage your payouts here.",
    },
    "fx-transfers": {
        header: "Instant FX",
        description: "Manage your FX transfers here.",
    },
    "fx-transfers/beneficiary-details": {
        header: "Instant FX",
        description: "Manage your FX transfers here.",
    },
    "fx-transfers/beneficiary-details/review": {
        header: "Instant FX",
        description: "Manage your FX transfers here.",
    },
    beneficiaries: {
        header: "Beneficiaries",
        description: "Manage your beneficiaries here.",
    },
    settings: {
        header: "Settings",
        description: "Manage your settings here.",
    },
};
