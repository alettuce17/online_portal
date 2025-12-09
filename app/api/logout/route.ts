import { NextResponse } from 'next/server';
import { cookies } from 'next/headers';

export async function POST() {
  // Clear the auth cookie
  cookies().delete('auth_token'); 
  
  // Also clear 'token' if you used that name in middleware previously
  cookies().delete('token');

  return NextResponse.json({ success: true });
}