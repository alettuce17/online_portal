import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { verifyPassword } from '@/lib/passwordUtils';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    // 1. Receive employeeId instead of email
    const { employeeId, password } = await req.json();

    if (!employeeId || !password) {
      return NextResponse.json({ error: 'Missing credentials' }, { status: 400 });
    }

    const db = await pool.getConnection();
    try {
      // 2. Find User strictly by EmployeeID
      const [rows] = await db.query<RowDataPacket[]>(
        `SELECT EmployeeID, PasswordHash, PasswordSalt, UserRole 
         FROM useraccounts 
         WHERE EmployeeID = ?`,
        [employeeId]
      );

      if (rows.length === 0) {
        return NextResponse.json({ error: 'User not found' }, { status: 401 });
      }

      const user = rows[0];

      // 3. Verify Password
      const isValid = await verifyPassword(password, user.PasswordHash, user.PasswordSalt);
      
      if (!isValid) {
        return NextResponse.json({ error: 'Invalid password' }, { status: 401 });
      }

      // 4. Create Session
      const response = NextResponse.json({ success: true, role: user.UserRole });
      
      // Set the auth_token cookie
      // This MUST match the name used in middleware.ts
      response.cookies.set('auth_token', user.EmployeeID, {
        httpOnly: true, // Prevents JavaScript access (XSS protection)
        secure: process.env.NODE_ENV === 'production', // Only send over HTTPS in production
        path: '/', // Available across the whole site
        maxAge: 60 * 60 * 24, // 1 day expiration
        sameSite: 'strict' // CSRF protection
      });

      return response;

    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Login Error:', error);
    return NextResponse.json({ error: 'Login failed' }, { status: 500 });
  }
}