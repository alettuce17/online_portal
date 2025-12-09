import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function POST(req: Request) {
  try {
    const { email, employeeId } = await req.json();

    const db = await pool.getConnection();
    try {
      // Check if email exists for ANYONE ELSE
      const [rows] = await db.query<RowDataPacket[]>(
        'SELECT EmployeeID FROM employees WHERE EmailAddress = ? AND EmployeeID != ?',
        [email, employeeId]
      );

      // If rows found, email is taken
      if (rows.length > 0) {
        return NextResponse.json({ isAvailable: false });
      }

      return NextResponse.json({ isAvailable: true });
    } finally {
      db.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Check failed' }, { status: 500 });
  }
}