import { NextResponse } from 'next/server';
import nodemailer from 'nodemailer';

export async function POST(req: Request) {
  try {
    const { email, code } = await req.json();

    if (!email || !code) {
      return NextResponse.json({ error: 'Email and code are required' }, { status: 400 });
    }

    const transporter = nodemailer.createTransport({
      host: process.env.EMAIL_HOST,
      port: Number(process.env.EMAIL_PORT),
      secure: true, 
      auth: {
        user: process.env.EMAIL_USER,
        pass: process.env.EMAIL_PASS?.trim(), 
      },
    });

    const mailOptions = {
      from: `"HR Portal" <${process.env.EMAIL_USER}>`,
      to: email,
      subject: 'Verification Code - e-Lingkod Portal',
      html: `
        <div style="font-family: Arial, sans-serif; color: #333;">
          <h2 style="color: #009688;">Verification Code</h2>
          <p>You are registering for the HR Portal.</p>
          <div style="background: #f4f4f4; padding: 15px; text-align: center; border-radius: 8px; margin: 20px 0;">
            <h1 style="letter-spacing: 5px; margin: 0; color: #333;">${code}</h1>
          </div>
          <p><strong>This code expires in 5 minutes.</strong></p>
        </div>
      `,
    };

    await transporter.sendMail(mailOptions);

    return NextResponse.json({ success: true });

  } catch (error) {
    console.error('Email Error:', error);
    return NextResponse.json({ error: 'Failed to send email' }, { status: 500 });
  }
}