import { NextResponse } from "next/server";
import nodemailer from "nodemailer";
import dns from "dns/promises";

export async function POST(req: Request) {
  try {
    const { toEmail, subject, body, startupDomain } = await req.json();

    if (!subject || !body) {
      return NextResponse.json(
        { error: "Subject and body are required." },
        { status: 400 }
      );
    }

    // 1. Live DNS MX check on the target startup domain
    let mxValid = false;
    let mxRecords: string[] = [];
    if (startupDomain && typeof startupDomain === "string") {
      try {
        const cleanDomain = startupDomain
          .replace(/^https?:\/\//, "")
          .replace(/\/.*$/, "")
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

    // 2. Zero-config Ethereal SMTP test account & sandbox delivery
    const testAccount = await nodemailer.createTestAccount();
    const transporter = nodemailer.createTransport({
      host: testAccount.smtp.host,
      port: testAccount.smtp.port,
      secure: testAccount.smtp.secure,
      auth: {
        user: testAccount.user,
        pass: testAccount.pass,
      },
    });

    const recipient =
      toEmail && typeof toEmail === "string" && toEmail.includes("@")
        ? toEmail.trim()
        : testAccount.user;

    const info = await transporter.sendMail({
      from: `"ScoutIndia AI Sandbox" <${testAccount.user}>`,
      to: recipient,
      subject: `[TEST] ${subject}`,
      text: body,
    });

    const previewUrl = nodemailer.getTestMessageUrl(info) || null;

    return NextResponse.json({
      success: true,
      previewUrl,
      mxValid,
      mxRecords: mxRecords.slice(0, 2),
    });
  } catch (err: any) {
    return NextResponse.json(
      { error: err?.message || "Failed to send test email." },
      { status: 500 }
    );
  }
}