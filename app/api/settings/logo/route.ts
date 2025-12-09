import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const db = await pool.getConnection();
    try {
      // Fetch specifically the AppWebLogo BLOB
      const [rows] = await db.query<RowDataPacket[]>(
        "SELECT BlobValue FROM settings WHERE SettingKey = 'AppWebLogo'"
      );

      if (rows.length === 0 || !rows[0].BlobValue) {
        return new NextResponse(null, { status: 404 });
      }

      // Serve the binary data as an image
      return new NextResponse(rows[0].BlobValue, {
        headers: {
          'Content-Type': 'image/png', 
          'Cache-Control': 'public, max-age=3600',
        },
      });
    } finally {
      db.release();
    }
  } catch (error) {
    return new NextResponse(null, { status: 500 });
  }
}