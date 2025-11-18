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

  const { type, amount, date, odometerReading, fuelQuantity, notes } = await request.json();

  const expense = db.prepare(`
    SELECT e.* FROM expenses e
    JOIN vehicles v ON e.vehicle_id = v.id
    WHERE e.id = ? AND v.user_id = ?
  `).get(id, userId);

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
  }

  db.prepare(
    'UPDATE expenses SET type = ?, amount = ?, date = ?, odometer_reading = ?, fuel_quantity = ?, notes = ? WHERE id = ?'
  ).run(type, amount, date, odometerReading || null, fuelQuantity || null, notes || null, id);

  const updatedExpense = db.prepare('SELECT * FROM expenses WHERE id = ?').get(id);

  return NextResponse.json({ expense: updatedExpense });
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

  const expense = db.prepare(`
    SELECT e.* FROM expenses e
    JOIN vehicles v ON e.vehicle_id = v.id
    WHERE e.id = ? AND v.user_id = ?
  `).get(id, userId);

  if (!expense) {
    return NextResponse.json({ error: 'Expense not found' }, { status: 404 });
  }

  db.prepare('DELETE FROM expenses WHERE id = ?').run(id);

  return NextResponse.json({ success: true });
}
