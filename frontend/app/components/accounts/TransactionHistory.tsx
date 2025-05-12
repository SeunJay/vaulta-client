import React from "react";

const TransactionHistory = () => {
    return (
        <section className="mt-[24px]">
            <div className="flex w-full items-center justify-between">
                <h2 className="m-0 text-[16px] font-semibold text-[#181D27]">
                    Transaction History
                </h2>

                <p className="m-0 text-[12px] font-medium text-[#424242]">
                    1-10 of 100
                </p>
            </div>

            <div className="mt-[16px] flex items-center justify-between"></div>
        </section>
    );
};

export default TransactionHistory;
