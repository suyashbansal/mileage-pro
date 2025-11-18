import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function PUT(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = request.headers.get('x-user-id');
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { vehicleNumber, make, model, vehicleType } = await request.json();

  db.prepare(
    'UPDATE vehicles SET vehicle_number = ?, make = ?, model = ?, vehicle_type = ? WHERE id = ? AND user_id = ?'
  ).run(vehicleNumber || null, make, model, vehicleType, id, userId);

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(id, userId);

  return NextResponse.json({ vehicle });
}

export async function DELETE(
  request: NextRequest,
  { params }: { params: Promise<{ id: string }> }
) {
  const userId = request.headers.get('x-user-id');
  const { id } = await params;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  db.prepare('DELETE FROM vehicles WHERE id = ? AND user_id = ?').run(id, userId);

  return NextResponse.json({ success: true });
}
