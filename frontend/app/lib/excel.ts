import * as XLSX from "xlsx";

export const readExcelFile = (file: File) => {
    const reader = new FileReader();

    reader.onload = e => {
        const binaryData = e.target?.result;
        if (!binaryData) return;

        // Read the file into a workbook
        const workbook = XLSX.read(binaryData, { type: "binary" });

        // Get the first worksheet
        const sheetName = workbook.SheetNames[0];
        const sheet = workbook.Sheets[sheetName];

        // Convert sheet to JSON
        const parsedData = XLSX.utils.sheet_to_json(sheet);
        console.log(parsedData);
        return parsedData
    };

    return reader.readAsArrayBuffer(file);
};
