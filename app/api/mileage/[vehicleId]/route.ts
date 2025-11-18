import { NextRequest, NextResponse } from 'next/server';
import db from '@/lib/db';

export async function GET(
  request: NextRequest,
  { params }: { params: Promise<{ vehicleId: string }> }
) {
  const userId = request.headers.get('x-user-id');
  const { vehicleId } = await params;

  if (!userId) {
    return NextResponse.json({ error: 'Unauthorized' }, { status: 401 });
  }

  const vehicle = db.prepare('SELECT * FROM vehicles WHERE id = ? AND user_id = ?').get(vehicleId, userId);

  if (!vehicle) {
    return NextResponse.json({ error: 'Vehicle not found' }, { status: 404 });
  }

  const fuelExpenses = db.prepare(`
    SELECT * FROM expenses
    WHERE vehicle_id = ? AND type = 'fuel' AND odometer_reading IS NOT NULL AND fuel_quantity IS NOT NULL
    ORDER BY odometer_reading DESC
    LIMIT 10
  `).all(vehicleId) as any[];

  if (fuelExpenses.length < 2) {
    return NextResponse.json({
      message: 'Add at least 2 fuel entries with odometer readings to calculate mileage',
      mileage: null,
      lastFuelExpenses: fuelExpenses
    });
  }

  const mileageCalculations = [];
  for (let i = 0; i < fuelExpenses.length - 1; i++) {
    const current = fuelExpenses[i];
    const previous = fuelExpenses[i + 1];

    const distanceTraveled = current.odometer_reading - previous.odometer_reading;
    const mileage = distanceTraveled / previous.fuel_quantity;

    mileageCalculations.push({
      from: previous.odometer_reading,
      to: current.odometer_reading,
      distance: distanceTraveled,
      fuelUsed: previous.fuel_quantity,
      mileage: parseFloat(mileage.toFixed(2)),
      date: current.date
    });
  }

  const averageMileage = mileageCalculations.reduce((sum, calc) => sum + calc.mileage, 0) / mileageCalculations.length;

  return NextResponse.json({
    averageMileage: parseFloat(averageMileage.toFixed(2)),
    calculations: mileageCalculations,
    lastFuelExpenses: fuelExpenses
  });
}
