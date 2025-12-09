import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';
import { cookies } from 'next/headers';

export async function GET(request: Request) {
  try {
    // Get logged-in user from cookie
    const cookieStore = cookies();
    const employeeId = cookieStore.get('auth_token')?.value;

    if (!employeeId) {
        return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
    }

    const db = await pool.getConnection();
    
    try {
      // JOIN submissions with form_templates to get the Form Name
      const [rows] = await db.query<RowDataPacket[]>(`
        SELECT 
          s.SubmissionID,
          s.DateSubmitted,
          s.CurrentStatus,
          t.FormName
        FROM form_submissions s
        LEFT JOIN form_templates t ON s.TemplateID = t.TemplateID
        WHERE s.EmployeeID = ?
        ORDER BY s.DateSubmitted DESC
      `, [employeeId]);

      // Fetch user name for the dashboard greeting
      const [userRows] = await db.query<RowDataPacket[]>(`
          SELECT FirstName, LastName FROM employees WHERE EmployeeID = ?
      `, [employeeId]);
      
      const userName = userRows.length > 0 ? `${userRows[0].FirstName} ${userRows[0].LastName}` : 'Employee';

      // Format data for frontend
      const requests = rows.map(row => ({
        SubmissionID: row.SubmissionID,
        FormName: row.FormName || 'Unknown Form', // Fallback if join fails
        // Convert date to readable string
        DateSubmitted: row.DateSubmitted ? new Date(row.DateSubmitted).toLocaleDateString() : 'N/A', 
        CurrentStatus: row.CurrentStatus || 'Pending'
      }));

      return NextResponse.json({ 
        requests,
        name: userName
      });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Dashboard API Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}