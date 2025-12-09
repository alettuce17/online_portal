// File Location: src/app/api/submissions/route.ts

import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function POST(req: Request) {
  try {
    const body = await req.json();
    const { templateId, employeeId, formData } = body;

    if (!templateId || !employeeId || !formData) {
      return NextResponse.json({ error: 'Missing required data' }, { status: 400 });
    }

    const db = await pool.getConnection();
    try {
      await db.query(
        `INSERT INTO form_submissions (TemplateID, EmployeeID, FormData, DateSubmitted, CurrentStatus) 
         VALUES (?, ?, ?, NOW(), 'Pending')`,
        [templateId, employeeId, JSON.stringify(formData)]
      );

      return NextResponse.json({ success: true });
    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Submission Error:', error);
    return NextResponse.json({ error: 'Failed to save request' }, { status: 500 });
  }
}