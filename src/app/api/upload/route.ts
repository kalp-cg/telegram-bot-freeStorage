import { NextRequest, NextResponse } from "next/server";

export const runtime = 'nodejs';

export async function POST(req: NextRequest) {
    try {
        const formData = await req.formData();
        const file = formData.get("file") as File;

        if (!file) {
            return NextResponse.json({ error: "No file provided" }, { status: 400 });
        }

        const botToken = process.env.TELEGRAM_BOT_TOKEN;
        const chatId = process.env.TELEGRAM_CHAT_ID;

        if (!botToken || !chatId) {
            return NextResponse.json(
                { error: "Server configuration error" },
                { status: 500 }
            );
        }

        const buffer = Buffer.from(await file.arrayBuffer());

        // Construct the multipart body manually for maximum stability
        const boundary = "--------------------------" + Date.now().toString(16);

        // Header for the chat_id field
        const chatIdPart = [
            `--${boundary}`,
            'Content-Disposition: form-data; name="chat_id"',
            '',
            chatId,
        ].join('\r\n');

        // Header for the document field
        const fileHeader = [
            `--${boundary}`,
            `Content-Disposition: form-data; name="document"; filename="${file.name}"`,
            `Content-Type: ${file.type || 'application/octet-stream'}`,
            '',
            ''
        ].join('\r\n');

        // Footer
        const footer = `\r\n--${boundary}--`;

        // Combine all parts into a single Buffer
        const bodyBuffer = Buffer.concat([
            Buffer.from(chatIdPart + '\r\n'),
            Buffer.from(fileHeader),
            buffer,
            Buffer.from(footer),
        ]);

        const response = await fetch(
            `https://api.telegram.org/bot${botToken}/sendDocument`,
            {
                method: "POST",
                headers: {
                    "Content-Type": `multipart/form-data; boundary=${boundary}`,
                    "Content-Length": bodyBuffer.length.toString(),
                },
                body: bodyBuffer,
            }
        );

        const data = await response.json();

        if (!data.ok) {
            console.error("Telegram API Error:", data);
            return NextResponse.json(
                { error: data.description || "Failed to upload to Telegram" },
                { status: 500 }
            );
        }

        return NextResponse.json({ success: true, data });
    } catch (error: any) {
        console.error("Upload error:", error);
        return NextResponse.json(
            { error: "Internal server error" },
            { status: 500 }
        );
    }
}
