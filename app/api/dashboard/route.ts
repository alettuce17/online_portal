'dashboard/route.ts'
import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import jwt from 'jsonwebtoken';
import { RowDataPacket } from 'mysql2';

const JWT_SECRET = process.env.JWT_SECRET || 'secret';
export const dynamic = 'force-dynamic';

export async function GET() {
  try {
    const cookieStore = cookies();
    const token = cookieStore.get('token');

    if (!token) {
      return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    let employeeId: string;
    try {
      const decoded = jwt.verify(token.value, JWT_SECRET) as { employeeId: string };
      employeeId = decoded.employeeId;
    } catch (e) {
      return NextResponse.json({ error: 'Invalid Token' }, { status: 401 });
    }

    const db = await pool.getConnection();

    try {
      // Fetch Requests
      const [rows] = await db.query<RowDataPacket[]>(`
        SELECT 
          r.RequestID as id,
          rt.RequestTypeName as type,
          DATE_FORMAT(r.DateSubmitted, '%b %d, %Y') as date,
          r.CurrentStatus as status
        FROM requests r
        JOIN requesttypes rt ON r.RequestTypeID = rt.RequestTypeID
        WHERE r.EmployeeID = ?
        ORDER BY r.DateSubmitted DESC
      `, [employeeId]);

      return NextResponse.json({ requests: rows });

    } finally {
      db.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}