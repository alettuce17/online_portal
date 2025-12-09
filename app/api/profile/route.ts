import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';
import { hashPassword, generateSalt, verifyPassword } from '@/lib/passwordUtils';

// GET: Load Profile with User Role
export async function GET() {
  const cookieStore = cookies();
  const employeeId = cookieStore.get('auth_token')?.value;

  if (!employeeId) return NextResponse.json({ error: 'Not authenticated' }, { status: 401 });

  const db = await pool.getConnection();
  try {
    // We LEFT JOIN 'useraccounts' to get the UserRole needed for permissions
    const [rows] = await db.query<RowDataPacket[]>(
      `SELECT 
          e.EmployeeID, e.FirstName, e.LastName, e.MiddleName, 
          e.EmailAddress, e.ContactNumber, e.HomeAddress, e.DateOfBirth, e.Gender, e.CivilStatus,
          e.IsEmailVerified,
          p.PositionTitle, 
          o.OfficeName,
          ua.UserRole 
        FROM employees e
        LEFT JOIN positions p ON e.PositionID = p.PositionID
        LEFT JOIN offices o ON e.OfficeID = o.OfficeID
        LEFT JOIN useraccounts ua ON e.EmployeeID = ua.EmployeeID
        WHERE e.EmployeeID = ?`,
      [employeeId]
    );

    if (rows.length === 0) return NextResponse.json({ error: 'User not found' }, { status: 404 });

    const dbUser = rows[0];

    // Format the response for the frontend
    const user = { 
        ...dbUser,
        // Ensure DateOfBirth is in YYYY-MM-DD format for input fields
        DateOfBirth: dbUser.DateOfBirth ? new Date(dbUser.DateOfBirth).toISOString().split('T')[0] : null,
        // Map 'UserRole' (DB column) to 'Role' (Frontend expects this)
        Role: dbUser.UserRole || 'USER' 
    };

    return NextResponse.json({ user });
  } catch (error) {
    console.error("Profile Fetch Error:", error);
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  } finally {
    db.release();
  }
}

// PUT: Update Profile or Change Password
export async function PUT(req: Request) {
    const cookieStore = cookies();
    const employeeId = cookieStore.get('auth_token')?.value;
    
    if (!employeeId) return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });

    const body = await req.json();
    const { action, data } = body;

    const db = await pool.getConnection();
    try {
        // ACTION 1: Update Personal Info
        if (action === 'update_info') {
            await db.query(
                `UPDATE employees SET 
                 FirstName=?, MiddleName=?, LastName=?, DateOfBirth=?, Gender=?, CivilStatus=?, ContactNumber=?, HomeAddress=?
                 WHERE EmployeeID=?`,
                [
                  data.firstName, 
                  data.middleName, 
                  data.lastName, 
                  data.dateOfBirth, 
                  data.gender, 
                  data.civilStatus, 
                  data.contact, 
                  data.address, 
                  employeeId
                ]
            );
            return NextResponse.json({ success: true });
        }
        
        // ACTION 2: Change Password
        if (action === 'change_password') {
            const { currentPassword, newPassword } = data;
            
            // Fetch current credentials
            const [rows] = await db.query<RowDataPacket[]>(
                'SELECT PasswordHash, PasswordSalt FROM useraccounts WHERE EmployeeID = ?', 
                [employeeId]
            );
            
            if (rows.length === 0) return NextResponse.json({ error: 'Account not found' }, { status: 404 });
            
            // Verify old password
            if (!verifyPassword(currentPassword, rows[0].PasswordHash, rows[0].PasswordSalt)) {
                return NextResponse.json({ error: 'Incorrect current password' }, { status: 400 });
            }

            // Generate new credentials
            const newSalt = generateSalt();
            const newHash = hashPassword(newPassword, newSalt);

            // Update database
            await db.query(
                'UPDATE useraccounts SET PasswordHash=?, PasswordSalt=? WHERE EmployeeID=?', 
                [newHash, newSalt, employeeId]
            );
            return NextResponse.json({ success: true });
        }
        
        return NextResponse.json({ error: 'Invalid action' }, { status: 400 });
    } catch (error) {
        console.error("Profile Update Error:", error);
        return NextResponse.json({ error: 'Update failed' }, { status: 500 });
    } finally {
        db.release();
    }
}