import { PDFViewer } from "@react-pdf/renderer";
import React from "react";
import TransactionReceiptPDF from "../receipt/TransactionReceiptPDF";

const BulkPayout = () => {
    return (
        <div className="w-full border">
            <PDFViewer className="h-[600px] w-full">
                <TransactionReceiptPDF />
            </PDFViewer>
        </div>
    );
};

export default BulkPayout;
