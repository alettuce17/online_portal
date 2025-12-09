// File Location: src/app/api/forms/route.ts

import { NextResponse } from 'next/server';
import pool from '@/lib/db';

export async function GET() {
  try {
    const db = await pool.getConnection();
    try {
      const [rows] = await db.query(
        'SELECT TemplateID, FormName, Description FROM form_templates WHERE IsActive = 1'
      );
      return NextResponse.json({ templates: rows });
    } finally {
      db.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}