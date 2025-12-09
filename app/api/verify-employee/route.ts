import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

interface EmployeeRow extends RowDataPacket {
  EmployeeID: string;
  EmailAddress: string | null;
  FirstName: string;
  LastName: string;
}

export async function POST(req: Request) {
  try {
    const { employeeId, email } = await req.json();

    if (!employeeId) return NextResponse.json({ error: 'ID required' }, { status: 400 });

    const db = await pool.getConnection();

    try {
      // 1. Find Employee
      const [empRows] = await db.query<EmployeeRow[]>(
        'SELECT EmployeeID, EmailAddress, FirstName, LastName FROM employees WHERE EmployeeID = ?',
        [employeeId]
      );

      if (empRows.length === 0) {
        return NextResponse.json({ status: 'NOT_FOUND', message: 'Employee ID not found.' });
      }
      
      const employee = empRows[0];

      // 2. Check if Account Exists
      const [accRows] = await db.query<RowDataPacket[]>(
        'SELECT UserID FROM useraccounts WHERE EmployeeID = ?',
        [employeeId]
      );

      if (accRows.length > 0) {
        return NextResponse.json({ status: 'ALREADY_REGISTERED', message: 'Account already exists.' });
      }

      // 3. Email Logic (Step 2)
      if (email) {
          if (employee.EmailAddress && employee.EmailAddress.length > 5) {
              if (email.toLowerCase() !== employee.EmailAddress.toLowerCase()) {
                   return NextResponse.json({ 
                       status: 'EMAIL_MISMATCH',
                       message: 'The email provided does not match our records.'
                   });
              }
              // Email matches
              return NextResponse.json({ status: 'VERIFIED_EMAIL_MATCH' });
          } else {
              // No email in DB, user can use this one
              return NextResponse.json({ status: 'VERIFIED_NEW_EMAIL' });
          }
      }

      // 4. Step 1 Success (ID Valid)
      // Note: We do NOT send First/Last name here as requested ("dont load the fist and last name yet")
      return NextResponse.json({
        status: 'VERIFIED_ID_ONLY',
        hasRegisteredEmail: !!(employee.EmailAddress && employee.EmailAddress.length > 5)
      });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Verification Error:', error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}