import { NextRequest } from "next/server";
import axios from "axios";

export async function GET(req: NextRequest) {
    const { searchParams } = new URL(req.url);
    const fileUrl = searchParams.get("url");

    if (!fileUrl) {
        return new Response(JSON.stringify({ error: "Missing file URL" }), {
            status: 400,
        });
    }

    try {
        const response = await axios.get(fileUrl, {
            responseType: "arraybuffer",
        });
        const contentType =
            response.headers["content-type"] || "application/octet-stream";
        const fileName = decodeURIComponent(
            fileUrl.split("/").pop() || "downloaded-file",
        );

        return new Response(response.data, {
            headers: {
                "Content-Type": contentType,
                "Content-Disposition": `attachment; filename="${fileName}"`,
            },
        });
    } catch (error) {
        console.error(error);
        return new Response(
            JSON.stringify({ error: "Failed to download file" }),
            { status: 500 },
        );
    }
}
