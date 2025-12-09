// File Location: src/app/api/forms/[id]/route.ts

import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(req: Request, { params }: { params: { id: string } }) {
  try {
    const db = await pool.getConnection();
    try {
      const [rows] = await db.query<RowDataPacket[]>(
        'SELECT * FROM form_templates WHERE TemplateID = ?',
        [params.id]
      );

      if (rows.length === 0) {
        return NextResponse.json({ error: 'Template not found' }, { status: 404 });
      }

      return NextResponse.json({ template: rows[0] });
    } finally {
      db.release();
    }
  } catch (error) {
    return NextResponse.json({ error: 'Database error' }, { status: 500 });
  }
}