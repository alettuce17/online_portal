import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

// Combine Announcements and Events into a single feed
export async function GET() {
  try {
    const db = await pool.getConnection();

    try {
      // 1. Fetch Announcements
      // FIX: Changed AttachmentPath to NULL because the DB has AttachmentContent (BLOB)
      // Serving BLOBs directly in a JSON feed is bad practice. 
      // If you need the attachment, you should create a separate download API.
      const [announcements] = await db.query<RowDataPacket[]>(`
        SELECT 
          AnnouncementID as id,
          Title as title,
          Body as description,
          DatePublished as date,
          'Announcement' as type,
          CASE 
            WHEN AttachmentContent IS NOT NULL THEN CONCAT('/api/announcements/', AnnouncementID, '/attachment')
            ELSE NULL 
          END as locationOrAttachment
        FROM announcements
        ORDER BY DatePublished DESC
      `);

      // 2. Fetch Events
      const [events] = await db.query<RowDataPacket[]>(`
        SELECT 
          EventID as id,
          EventName as title,
          Description as description,
          StartDate as date,
          'Event' as type,
          Location as locationOrAttachment,
          EndDate as endDate,
          EventType as eventCategory
        FROM events
        ORDER BY StartDate DESC
      `);

      // 3. Merge and Sort by Date (Newest first)
      const feed = [...announcements, ...events].sort((a, b) => 
        new Date(b.date).getTime() - new Date(a.date).getTime()
      );

      // Format dates for frontend
      const formattedFeed = feed.map(item => ({
        ...item,
        date: new Date(item.date).toLocaleDateString('en-US', { 
          year: 'numeric', month: 'long', day: 'numeric' 
        }),
        endDate: item.endDate ? new Date(item.endDate).toLocaleDateString('en-US', { 
            year: 'numeric', month: 'long', day: 'numeric' 
        }) : null
      }));

      return NextResponse.json({ feed: formattedFeed });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error("Announcements API Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}