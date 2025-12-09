import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';
import crypto from 'crypto';

function generateSalt() {
  return crypto.randomBytes(32).toString('base64');
}

function hashPassword(password: string, salt: string) {
  const hash = crypto.createHash('sha256');
  hash.update(password + salt);
  return hash.digest('hex');
}

export async function POST(req: Request) {
  try {
    const { 
        employeeId, email, password, 
        firstName, middleName, lastName, 
        dateOfBirth, gender, civilStatus, contactNumber, address 
    } = await req.json();

    if (!employeeId || !email || !password || !firstName || !lastName) {
      return NextResponse.json({ error: 'Missing required fields' }, { status: 400 });
    }

    const db = await pool.getConnection();

    try {
      // 1. Verify Employee one last time
      const [empRows] = await db.query<RowDataPacket[]>(
        'SELECT EmployeeID FROM employees WHERE EmployeeID = ?',
        [employeeId]
      );

      if (empRows.length === 0) return NextResponse.json({ error: 'Invalid Employee ID' }, { status: 400 });

      // 2. Hash Password
      const salt = generateSalt();
      const hash = hashPassword(password, salt);

      // 3. Create User Account
      // FIX: Removed Username, DateCreated, and IsActive as they don't exist in your table
      await db.query(
        'INSERT INTO useraccounts (EmployeeID, PasswordHash, PasswordSalt, UserRole) VALUES (?, ?, ?, ?)',
        [employeeId, hash, salt, 'USER']
      );

      // 4. Update Employee Record (Profile Completion & Verification)
      // This saves the email and personal details
      await db.query(
          `UPDATE employees 
           SET 
             EmailAddress = ?, 
             IsEmailVerified = 1,
             FirstName = ?,
             MiddleName = ?,
             LastName = ?,
             DateOfBirth = ?,
             Gender = ?,
             CivilStatus = ?,
             ContactNumber = ?,
             HomeAddress = ?
           WHERE EmployeeID = ?`, 
           [
             email, 
             firstName, middleName, lastName, 
             dateOfBirth || null, gender || null, civilStatus || null, contactNumber || null, address || null,
             employeeId
           ]
      );

      return NextResponse.json({ success: true });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Registration Error:', error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}