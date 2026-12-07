import { NextResponse } from "next/server";
import dns from "dns/promises";
import nodemailer from "nodemailer";

export async function POST(req: Request) {
  try {
    const { toEmail, subject, body, startupDomain } = await req.json();

    // 1. Live DNS MX check on startup domain
    let mxValid = false;
    let mxRecords: string[] = [];
    if (startupDomain) {
      try {
        const cleanDomain = startupDomain
          .replace(/^https?:\/\//i, "")
          .replace(/^www\./i, "")
          .split("/")[0]
          .trim();
        const records = await dns.resolveMx(cleanDomain);
        mxRecords = records
          .sort((a, b) => a.priority - b.priority)
          .map((r) => r.exchange);
        mxValid = mxRecords.length > 0;
      } catch {
        mxValid = false;
      }
    }

    // 2. Send safe sandbox test email via Ethereal SMTP
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: "smtp.ethereal.email",
      port: 587,
      secure: false,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const info = await transporter.sendMail({
      from: `"ScoutIndia AI Sandbox" <${testAccount.user}>`,
      to: toEmail || "candidate@example.com",
      subject: `[SANDBOX TEST] ${subject}`,
      text: body,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;

    return NextResponse.json({
      success: true,
      mxValid,
      mxRecords,
      previewUrl,
    });
  } catch (err: any) {
    return NextResponse.json(
      { success: false, error: err?.message || "Failed to send test email" },
      { status: 500 }
    );
  }
}