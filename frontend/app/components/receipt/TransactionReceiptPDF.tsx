import React from "react";
import {
    Document,
    Page,
    Text,
    View,
    StyleSheet,
    Font,
} from "@react-pdf/renderer";

// Define styles for the PDF
const styles = StyleSheet.create({
    page: {
        padding: 24,
        fontSize: 12,
        fontFamily: "Helvetica",
        color: "#181D27",
    },
    section: {
        marginBottom: 16,
        // borderBottom: "1px solid #E9EAEB",
        paddingBottom: 10,
        display: "flex",
        gap: "10px",
        flexDirection: "column",
    },
    header: {
        fontSize: 18,
        fontWeight: "bold",
        marginBottom: 10,
    },
    subHeader: {
        fontSize: 14,
        fontWeight: "bold",
        marginBottom: 4,
        backgroundColor: "#FAFAFA",
        padding: 10,
    },
    labelValue: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
        marginBottom: 4,
    },
    label: {
        color: "#535862",
        paddingLeft: 10,
        fontSize: 14,
    },
    value: {
        fontWeight: "medium",
        paddingRight: 10,
        fontSize: 14,
    },

    amountSection: {
        marginBottom: 16,
        padding: 10,
        border: "1px solid #E9EAEB",
        borderRadius: 8,
    },

    completedDot: {
        width: "8px",
        height: "8px",
        backgroundColor: "#17B26A",
        borderRadius: "9999px",
    },

    completedBadge: {
        height: "25px",
        width: "90px",
        borderRadius: "20px",
        border: "1px solid #ABEFC6",
        backgroundColor: "#ECFDF3",
        display: "flex",
        gap: "5px",
        justifyContent: "center",
        alignItems: "center",
        flexDirection: "row",
    },

    completedText: {
        fontSize: 12,
        color: "#067647",
        fontWeight: "500",
    },

    flexWrapper: {
        display: "flex",
        flexDirection: "row",
        justifyContent: "space-between",
    },
    amountTitle: {
        fontSize: 14,
        fontWeight: "normal",
        marginBottom: 6,
    },
    mainAmount: {
        fontSize: 20,
        fontWeight: "bold",
    },
    secondaryAmount: {
        fontSize: 14,
        color: "#414651",
    },
});

const InfoSummaryRow = ({
    heading,
    value,
}: {
    heading: string;
    value: string;
}) => (
    <View style={styles.labelValue}>
        <Text style={styles.label}>{heading}</Text>
        <Text style={styles.value}>{value}</Text>
    </View>
);

const InfoSummarySection = ({
    heading,
    rows,
}: {
    heading: string;
    rows: { heading: string; value: string }[];
}) => (
    <View style={styles.section}>
        <Text style={styles.subHeader}>{heading}</Text>
        {rows.map((row, index) => (
            <InfoSummaryRow
                key={index}
                heading={row.heading}
                value={row.value}
            />
        ))}
    </View>
);

const TransactionReceiptPDF = () => (
    <Document>
        <Page size="A4" style={styles.page}>
            {/* Amount summary */}
            <View style={styles.amountSection}>
                <View style={styles.flexWrapper}>
                    <Text style={styles.amountTitle}>
                        FX Transfer to Tunde Dada
                    </Text>

                    <View style={styles.completedBadge}>
                        <View style={styles.completedDot}></View>
                        <Text style={styles.completedText}>Completed</Text>
                    </View>
                </View>
                <Text style={styles.mainAmount}>$3,500.00</Text>
                <Text style={styles.secondaryAmount}>$2,712,000</Text>
            </View>

            {/* Transaction Information */}
            <InfoSummarySection
                heading="Transaction Information"
                rows={[
                    { heading: "Transaction ID", value: "TXN123456789" },
                    { heading: "Created at", value: "10 May 2025, 14:22" },
                    { heading: "Remarks", value: "May Salary" },
                ]}
            />

            {/* Currency Information */}
            <InfoSummarySection
                heading="Currency Information"
                rows={[
                    { heading: "Fees", value: "$15" },
                    { heading: "Total Debited", value: "$2,015" },
                    { heading: "Currency Pair", value: "USD → NGN" },
                    { heading: "Exchange Rate", value: "1 USD = ₦1,356" },
                ]}
            />

            {/* Sender Information */}
            <InfoSummarySection
                heading="Sender Information"
                rows={[
                    { heading: "Account Used", value: "USD" },
                    { heading: "Initiated by", value: "Oluwaseun Jayeoba" },
                ]}
            />

            {/* Beneficiary Information */}
            <InfoSummarySection
                heading="Beneficiary Information"
                rows={[
                    { heading: "Name", value: "Tunde Dada" },
                    { heading: "Bank Name", value: "GTBank Nigeria" },
                    { heading: "Account Number", value: "******423" },
                    { heading: "Account Type", value: "Savings" },
                    { heading: "Country", value: "Nigeria" },
                ]}
            />
        </Page>
    </Document>
);

export default TransactionReceiptPDF;
