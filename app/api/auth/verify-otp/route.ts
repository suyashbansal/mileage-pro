import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function POST(request: NextRequest) {
  const { phone, otp } = await request.json();

  if (otp !== '1234') {
    return NextResponse.json(
      { error: 'Incorrect PIN. Please try again.' },
      { status: 401 }
    );
  }

  const user = db.prepare('SELECT * FROM users WHERE phone = ?').get(phone) as any;

  if (!user) {
    return NextResponse.json(
      { error: 'User not found' },
      { status: 404 }
    );
  }

  return NextResponse.json({
    success: true,
    user: { id: user.id, phone: user.phone, name: user.name }
  });
}
