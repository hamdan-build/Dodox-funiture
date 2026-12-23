import { NextResponse } from "next/server";
import { unsubscribeNewsletterByToken } from "@/lib/server/services/enquiry.service";

export async function GET(request: Request) {
  const url = new URL(request.url);
  const token = url.searchParams.get("token") ?? "";
  try {
    await unsubscribeNewsletterByToken(token);
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><body style="font-family:Georgia,serif;background:#f3efe5;color:#292820;padding:48px 20px;text-align:center;">
        <h1 style="font-weight:400;">You have been unsubscribed.</h1>
        <p style="font-family:sans-serif;font-size:13px;color:#6f6453;">Your email address has been removed from the Xirel Atelier mailing list.</p>
        <p><a href="/" style="color:#8a6540;font-family:sans-serif;font-size:12px;">Return to Xirel Furniture</a></p>
      </body></html>`,
      { headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  } catch {
    return new NextResponse(
      `<!DOCTYPE html><html lang="en"><body style="font-family:Georgia,serif;background:#f3efe5;color:#292820;padding:48px 20px;text-align:center;">
        <h1 style="font-weight:400;">Invalid or expired unsubscribe link.</h1>
        <p><a href="/" style="color:#8a6540;font-family:sans-serif;font-size:12px;">Return to Xirel Furniture</a></p>
      </body></html>`,
      { status: 400, headers: { "Content-Type": "text/html; charset=utf-8" } },
    );
  }
}
