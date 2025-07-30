"use client";
import React, { useMemo } from "react";
import Link from "next/link";
import useFetchKybProgress from "@/components/welcome/useFetchKybProgress";

const KybButton = () => {
    const { businessInfo } = useFetchKybProgress();

    const status = useMemo(() => {
        if (!businessInfo) return false;

        return businessInfo.data.status;
    }, [businessInfo]);

    if (status === "active") return null;

    return (
        <Link
            href="/kyb"
            className="flex h-[40px] w-[120px] items-center justify-center rounded-[8px] bg-[#EAAA08] px-[14px] py-[10px] text-[14px] leading-[20px] text-white hover:bg-[#A15C07] lg:w-auto"
        >
            {status === "new" ? "Start" : "Continue"} KYB
        </Link>
    );
};

export default KybButton;
