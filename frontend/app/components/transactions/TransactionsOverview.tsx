"use client";
import { useFetchTransactionsQuery } from "@/apiSlices/transactions/transactionsAPISlice";
import React from "react";

const TransactionsOverview = () => {
    const { data, isFetching } = useFetchTransactionsQuery(null);
    return <div></div>;
};

export default TransactionsOverview;
