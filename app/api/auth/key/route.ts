import { cookies } from 'next/headers';
import { NextResponse } from 'next/server';

export async function POST(request: Request) {
  try {
    const { apiKey } = await request.json();
    const cookieStore = await cookies();
    
    if (apiKey) {
      cookieStore.set('gemini_api_key', apiKey, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        path: '/',
        maxAge: 60 * 60 * 24 * 30, // 30 days
      });
    } else {
      cookieStore.delete('gemini_api_key');
    }

    return NextResponse.json({ success: true });
  } catch (error) {
    return NextResponse.json({ success: false }, { status: 500 });
  }
}

export async function GET() {
  const cookieStore = await cookies();
  const envKey = process.env.NEXT_PUBLIC_GEMINI_API_KEY || process.env.GEMINI_API_KEY || process.env.API_KEY;
  const hasKey = cookieStore.has('gemini_api_key') || (typeof envKey === 'string' && envKey.trim().length > 0);
  return NextResponse.json({ hasKey });
}
