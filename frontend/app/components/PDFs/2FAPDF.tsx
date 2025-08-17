import React from "react";
import { Page, Text, View, Document, StyleSheet } from "@react-pdf/renderer";

// Define styles
const styles = StyleSheet.create({
    page: {
        padding: 20,
        backgroundColor: "#f9f9f9",
    },
    container: {
        flexDirection: "row",
        justifyContent: "space-between",
        flexWrap: "wrap",
    },
    item: {
        width: "48%", // two items per row
        marginBottom: 20,
        textAlign: "center",
    },
    code: {
        fontSize: 18,
        fontWeight: "bold",
        color: "#1a1a1a",
    },
});

interface Props {
    codes: string[];
}

// PDF Document Component
const QRCodeListDocument = ({ codes }: Props) => (
    <Document>
        <Page size="A4" style={styles.page}>
            <View style={styles.container}>
                {codes.map((code, index) => (
                    <View key={index} style={styles.item}>
                        <Text style={styles.code}>{code}</Text>
                    </View>
                ))}
            </View>
        </Page>
    </Document>
);

export default QRCodeListDocument;
