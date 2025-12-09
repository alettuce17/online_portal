import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET(request: Request, { params }: { params: { submissionId: string } }) {
  try {
    const db = await pool.getConnection();
    const submissionId = params.submissionId;

    try {
      // 1. Fetch the Submission Data
      const [submissionRows] = await db.query<RowDataPacket[]>(
        'SELECT * FROM form_submissions WHERE SubmissionID = ?',
        [submissionId]
      );

      if (submissionRows.length === 0) {
        return NextResponse.json({ error: 'Submission not found' }, { status: 404 });
      }

      const submission = submissionRows[0];

      // 2. Fetch the HTML Template used for this submission
      const [templateRows] = await db.query<RowDataPacket[]>(
        'SELECT HtmlContent FROM form_templates WHERE TemplateID = ?',
        [submission.TemplateID]
      );

      if (templateRows.length === 0) {
         return NextResponse.json({ error: 'Original template not found' }, { status: 404 });
      }

      const template = templateRows[0];

      // 3. Return combined data
      return NextResponse.json({ 
        submission, 
        template 
      });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error("Submission Fetch Error:", error);
    return NextResponse.json({ error: 'Server Error' }, { status: 500 });
  }
}