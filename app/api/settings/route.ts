import { NextResponse } from 'next/server';
import pool from '@/lib/db';
import { RowDataPacket } from 'mysql2';

export async function GET() {
  try {
    const db = await pool.getConnection();
    try {
      // Fetch all settings
      const [rows] = await db.query<RowDataPacket[]>("SELECT SettingKey, StringValue FROM settings");
      
      // Convert array of rows to a simple object
      const settings: Record<string, string> = {};
      
      rows.forEach(row => {
        settings[row.SettingKey] = row.StringValue;
      });

      // MANUALLY ADD THE LOGO URL
      // We don't fetch the BLOB here. We just tell the frontend where to find it.
      // This URL points to the dedicated image endpoint we created in the previous step.
      settings['portal_logo'] = '/api/settings/logo'; 

      return NextResponse.json({
        primary_color_hex: settings['AppThemeColor'] || '#1D4ED8',
        primary_text_color_hex: settings['AppTextColor'] || '#DBEAFE',
        portal_title: settings['portal_title'] || 'e-Lingkod Portal',
        portal_subtext: settings['AppNameSubtitle'] || 'Simplify your entry into the system.',
        portal_logo: settings['portal_logo'], // This now contains '/api/settings/logo'
        portal_logo_width: '128'
      });

    } finally {
      db.release();
    }
  } catch (error) {
    console.error('Settings API Error:', error);
    return NextResponse.json({ error: 'Failed to fetch settings' }, { status: 500 });
  }
}