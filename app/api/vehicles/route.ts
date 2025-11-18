import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const vehicles = db.prepare('SELECT * FROM vehicles WHERE user_id = ? ORDER BY created_at DESC').all(userId);

  return NextResponse.json({ vehicles });
}

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id');

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { vehicleNumber, make, model, vehicleType } = await request.json();

  if (!make || !model || !vehicleType) {
    return NextResponse.json(
      { error: 'Make, model, and vehicle type are required' },
      { status: 400 }
    );
  }

  const result = db.prepare(
    'INSERT INTO vehicles (user_id, vehicle_number, make, model, vehicle_type) VALUES (?, ?, ?, ?, ?)'
  ).run(userId, vehicleNumber || null, make, model, vehicleType);

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ?').get(result.lastInsertRowid);

  return NextResponse.json({ vehicle }, { status: 201 });
}
