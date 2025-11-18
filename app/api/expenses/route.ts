import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(request: NextRequest) {
  const userId = request.headers.get('x-user-id');
  const vehicleId = request.nextUrl.searchParams.get('vehicleId');

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  let expenses;
  if (vehicleId) {
    expenses = db.prepare(`
      SELECT e.* FROM expenses e
      JOIN vehicles v ON e.vehicle_id = v.id
      WHERE v.user_id = ? AND e.vehicle_id = ?
      ORDER BY e.date DESC, e.created_at DESC
    `).all(userId, vehicleId);
  } else {
    expenses = db.prepare(`
      SELECT e.* FROM expenses e
      JOIN vehicles v ON e.vehicle_id = v.id
      WHERE v.user_id = ?
      ORDER BY e.date DESC, e.created_at DESC
    `).all(userId);
  }

  return NextResponse.json({ expenses });
}

export async function POST(request: NextRequest) {
  const userId = request.headers.get('x-user-id');

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const { vehicleId, type, amount, date, odometerReading, fuelQuantity, notes } = await request.json();

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(vehicleId, userId);

  if (!vehicle) {
    return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
  }

  const result = db.prepare(
    'INSERT INTO expenses (vehicle_id, type, amount, date, odometer_reading, fuel_quantity, notes) VALUES (?, ?, ?, ?, ?, ?, ?)'
  ).run(vehicleId, type, amount, date, odometerReading || null, fuelQuantity || null, notes || null);

  const expense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(result.lastInsertRowid);

  return NextResponse.json({ expense }, { status: 201 });
}
