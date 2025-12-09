import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request, { params }: { params: { id: string } }) {
  try {
    const db = await pool.getConnection();
    try {
      const [rows] = await db.query<RowDataPacket[]>(
        'SELECT AttachmentContent, AttachmentMimeType, OriginalFileName FROM announcements WHERE AnnouncementID = ?',
        [params.id]
      );

      if (rows.length === 0) {
        return NextResponse.json({ error: 'Announcement not found' }, { status: 404 });
      }

      const file = rows[0];

      if (!file.AttachmentContent) {
        return NextResponse.json({ error: 'No attachment found' }, { status: 404 });
      }

      const buffer = Buffer.from(file.AttachmentContent);

      return new Response(buffer, {
        headers: {
          'Content-Type': file.AttachmentMimeType || 'application/octet-stream',
          'Content-Disposition': `attachment; filename="${file.OriginalFileName || 'file'}"`,
          'Content-Length': buffer.length.toString(),
        },
      });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error("Attachment API Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}
