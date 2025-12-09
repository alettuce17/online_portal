import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket, ResultSetHeader } from 'mysql2';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json({ error: 'Missing token' }, { status: 400 });
    }

    const db = await pool.getConnection();

    try {
      // 1. Find user with this token
      const [rows] = await db.query<RowDataPacket[]>(
        `SELECT EmployeeID, EmailTokenExpiry FROM employees WHERE EmailVerificationToken = ?`,
        [token]
      );

      if (rows.length === 0) {
        return NextResponse.json({ error: 'Invalid or expired verification token.' }, { status: 400 });
      }

      const user = rows[0];
      const expiry = new Date(user.EmailTokenExpiry);
      const now = new Date();

      // 2. Check if expired
      if (now > expiry) {
        return NextResponse.json({ error: 'Token has expired. Please request a new one.' }, { status: 400 });
      }

      // 3. Mark as verified and clear the token
      await db.query(
        `UPDATE employees 
         SET IsEmailVerified = 1, EmailVerificationToken = NULL, EmailTokenExpiry = NULL 
         WHERE EmployeeID = ?`,
        [user.EmployeeID]
      );

      return NextResponse.json({ success: true, message: 'Email verified successfully!' });

    } finally {
      db.release();
    }
  } catch (error: any) {
    console.error('Verification Error:', error);
    return NextResponse.json({ error: 'Server error during verification.' }, { status: 500 });
  }
}