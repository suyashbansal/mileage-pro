'use client';

import { useEffect, useState } from 'react';
import { useRouter } from 'next/navigation';
import Tooltip from '@/components/Tooltip';
import { indianVehicles, expenseTypes } from '@/lib/vehicles-data';

interface Vehicle {
  id: number;
  vehicle_number: string;
  make: string;
  model: string;
  vehicle_type: string;
}

interface Expense {
  id: number;
  vehicle_id: number;
  type: string;
  amount: number;
  date: string;
  odometer_reading: number | null;
  fuel_quantity: number | null;
  notes: string | null;
}

export default function Dashboard() {
  const router = useRouter();
  const [userId, setUserId] = useState<string | null>(null);
  const [vehicles, setVehicles] = useState<Vehicle[]>([]);
  const [selectedVehicle, setSelectedVehicle] = useState<Vehicle | null>(null);
  const [expenses, setExpenses] = useState<Expense[]>([]);
  const [mileageData, setMileageData] = useState<any>(null);
  const [showAddVehicle, setShowAddVehicle] = useState(false);
  const [showAddExpense, setShowAddExpense] = useState(false);

  useEffect(() => {
    const id = localStorage.getItem('userId');
    if (!id) {
      router.push('/');
    } else {
      setUserId(id);
      loadVehicles(id);
    }
  }, [router]);

  const loadVehicles = async (id: string) => {
    const res = await fetch('/api/vehicles', {
      headers: { 'x-user-id': id },
    });
    const data = await res.json();
    setVehicles(data.vehicles);
    if (data.vehicles.length > 0 && !selectedVehicle) {
      setSelectedVehicle(data.vehicles[0]);
    }
  };

  useEffect(() => {
    if (selectedVehicle && userId) {
      loadExpenses();
      loadMileage();
    }
  }, [selectedVehicle, userId]);

  const loadExpenses = async () => {
    if (!selectedVehicle || !userId) return;
    const res = await fetch(`/api/expenses?vehicleId=${selectedVehicle.id}`, {
      headers: { 'x-user-id': userId },
    });
    const data = await res.json();
    setExpenses(data.expenses);
  };

  const loadMileage = async () => {
    if (!selectedVehicle || !userId) return;
    const res = await fetch(`/api/mileage/${selectedVehicle.id}`, {
      headers: { 'x-user-id': userId },
    });
    const data = await res.json();
    setMileageData(data);
  };

  const handleLogout = () => {
    localStorage.removeItem('userId');
    localStorage.removeItem('userPhone');
    router.push('/');
  };

  if (!userId) return null;

  return (
    <div className="min-h-screen bg-gray-50">
      <header className="bg-white shadow-sm">
        <div className="max-w-7xl mx-auto px-4 py-4 flex justify-between items-center">
          <h1 className="text-2xl font-bold text-gray-800">🚗 Mileage Pro</h1>
          <button
            onClick={handleLogout}
            className="text-sm text-gray-600 hover:text-gray-800"
          >
            Logout
          </button>
        </div>
      </header>

      <main className="max-w-7xl mx-auto px-4 py-8">
        {vehicles.length === 0 ? (
          <div className="text-center py-12">
            <p className="text-gray-600 mb-4">You haven't added any vehicles yet</p>
            <button
              onClick={() => setShowAddVehicle(true)}
              className="bg-blue-600 hover:bg-blue-700 text-white px-6 py-3 rounded-lg font-medium"
            >
              Add Your First Vehicle
            </button>
          </div>
        ) : (
          <div className="grid md:grid-cols-3 gap-6">
            <div className="md:col-span-1 space-y-4">
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-lg flex items-center">
                    My Vehicles
                    <Tooltip text="All your registered vehicles. Click on any vehicle to view its details and expenses." />
                  </h2>
                  <button
                    onClick={() => setShowAddVehicle(true)}
                    className="text-blue-600 hover:text-blue-700 text-2xl"
                  >
                    +
                  </button>
                </div>
                <div className="space-y-2">
                  {vehicles.map((vehicle) => (
                    <button
                      key={vehicle.id}
                      onClick={() => setSelectedVehicle(vehicle)}
                      className={`w-full text-left p-3 rounded-lg transition ${
                        selectedVehicle?.id === vehicle.id
                          ? 'bg-blue-50 border-2 border-blue-500'
                          : 'bg-gray-50 hover:bg-gray-100'
                      }`}
                    >
                      <div className="font-medium">{vehicle.make} {vehicle.model}</div>
                      <div className="text-sm text-gray-600">
                        {vehicle.vehicle_number || 'No number added'}
                      </div>
                    </button>
                  ))}
                </div>
              </div>

              {selectedVehicle && mileageData && (
                <div className="bg-white rounded-lg shadow p-4">
                  <h2 className="font-semibold text-lg mb-4 flex items-center">
                    Average Mileage
                    <Tooltip text="This shows how many kilometers your vehicle runs per liter of fuel, calculated from your fuel entries." />
                  </h2>
                  {mileageData.averageMileage ? (
                    <div className="text-center">
                      <div className="text-4xl font-bold text-blue-600">
                        {mileageData.averageMileage}
                      </div>
                      <div className="text-gray-600 mt-1">km/liter</div>
                    </div>
                  ) : (
                    <p className="text-sm text-gray-600">
                      {mileageData.message}
                    </p>
                  )}
                </div>
              )}
            </div>

            <div className="md:col-span-2">
              <div className="bg-white rounded-lg shadow p-4">
                <div className="flex justify-between items-center mb-4">
                  <h2 className="font-semibold text-lg flex items-center">
                    Expenses
                    <Tooltip text="Track all money you spend on this vehicle - fuel, repairs, parking, tolls, etc." />
                  </h2>
                  <button
                    onClick={() => setShowAddExpense(true)}
                    className="bg-blue-600 hover:bg-blue-700 text-white px-4 py-2 rounded-lg text-sm font-medium"
                  >
                    Add Expense
                  </button>
                </div>

                {expenses.length === 0 ? (
                  <p className="text-center text-gray-600 py-8">
                    No expenses added yet for this vehicle
                  </p>
                ) : (
                  <div className="space-y-3">
                    {expenses.map((expense) => {
                      const expenseType = expenseTypes.find((t) => t.value === expense.type);
                      return (
                        <div key={expense.id} className="border rounded-lg p-4 hover:bg-gray-50">
                          <div className="flex justify-between items-start">
                            <div className="flex-1">
                              <div className="flex items-center gap-2">
                                <span className="text-2xl">{expenseType?.icon}</span>
                                <span className="font-medium">{expenseType?.label}</span>
                              </div>
                              <div className="text-sm text-gray-600 mt-1">
                                {new Date(expense.date).toLocaleDateString('en-IN')}
                              </div>
                              {expense.odometer_reading && (
                                <div className="text-sm text-gray-600">
                                  Reading: {expense.odometer_reading} km
                                </div>
                              )}
                              {expense.fuel_quantity && (
                                <div className="text-sm text-gray-600">
                                  Quantity: {expense.fuel_quantity} liters
                                </div>
                              )}
                              {expense.notes && (
                                <div className="text-sm text-gray-600 mt-1">
                                  {expense.notes}
                                </div>
                              )}
                            </div>
                            <div className="text-right">
                              <div className="font-semibold text-lg">₹{expense.amount}</div>
                            </div>
                          </div>
                        </div>
                      );
                    })}
                  </div>
                )}
              </div>
            </div>
          </div>
        )}
      </main>

      {showAddVehicle && (
        <AddVehicleModal
          userId={userId}
          onClose={() => setShowAddVehicle(false)}
          onSuccess={() => {
            setShowAddVehicle(false);
            loadVehicles(userId);
          }}
        />
      )}

      {showAddExpense && selectedVehicle && (
        <AddExpenseModal
          userId={userId}
          vehicleId={selectedVehicle.id}
          onClose={() => setShowAddExpense(false)}
          onSuccess={() => {
            setShowAddExpense(false);
            loadExpenses();
            loadMileage();
          }}
        />
      )}
    </div>
  );
}

function AddVehicleModal({ userId, onClose, onSuccess }: any) {
  const [vehicleType, setVehicleType] = useState('car');
  const [make, setMake] = useState('');
  const [model, setModel] = useState('');
  const [vehicleNumber, setVehicleNumber] = useState('');
  const [loading, setLoading] = useState(false);

  const makes = Object.keys(indianVehicles[vehicleType as keyof typeof indianVehicles]);
  const vehicleData = indianVehicles[vehicleType as keyof typeof indianVehicles] as Record<string, string[]>;
  const models = make ? vehicleData[make] || [] : [];

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/vehicles', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({ vehicleNumber, make, model, vehicleType }),
      });

      if (res.ok) {
        onSuccess();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          Add New Vehicle
          <Tooltip text="Add your vehicle details to start tracking expenses and mileage" />
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Vehicle Type
              <Tooltip text="Select whether it's a car, bike, or scooter" />
            </label>
            <select
              value={vehicleType}
              onChange={(e) => {
                setVehicleType(e.target.value);
                setMake('');
                setModel('');
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              <option value="car">Car</option>
              <option value="bike">Bike</option>
              <option value="scooter">Scooter</option>
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Company/Brand
              <Tooltip text="Select the manufacturer or brand of your vehicle" />
            </label>
            <select
              value={make}
              onChange={(e) => {
                setMake(e.target.value);
                setModel('');
              }}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            >
              <option value="">Select Brand</option>
              {makes.map((m) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Model
              <Tooltip text="Select the specific model of your vehicle" />
            </label>
            <select
              value={model}
              onChange={(e) => setModel(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
              disabled={!make}
            >
              <option value="">Select Model</option>
              {models.map((m: string) => (
                <option key={m} value={m}>{m}</option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Vehicle Number (Optional)
              <Tooltip text="Your vehicle's registration number like MH01AB1234. You can add this later if you want." />
            </label>
            <input
              type="text"
              value={vehicleNumber}
              onChange={(e) => setVehicleNumber(e.target.value.toUpperCase())}
              placeholder="MH01AB1234"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 rounded-lg"
            >
              {loading ? 'Adding...' : 'Add Vehicle'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}

function AddExpenseModal({ userId, vehicleId, onClose, onSuccess }: any) {
  const [type, setType] = useState('fuel');
  const [amount, setAmount] = useState('');
  const [date, setDate] = useState(new Date().toISOString().split('T')[0]);
  const [odometerReading, setOdometerReading] = useState('');
  const [fuelQuantity, setFuelQuantity] = useState('');
  const [notes, setNotes] = useState('');
  const [loading, setLoading] = useState(false);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setLoading(true);

    try {
      const res = await fetch('/api/expenses', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'x-user-id': userId,
        },
        body: JSON.stringify({
          vehicleId,
          type,
          amount: parseFloat(amount),
          date,
          odometerReading: odometerReading ? parseFloat(odometerReading) : null,
          fuelQuantity: fuelQuantity ? parseFloat(fuelQuantity) : null,
          notes: notes || null,
        }),
      });

      if (res.ok) {
        onSuccess();
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="fixed inset-0 bg-black bg-opacity-50 flex items-center justify-center p-4 z-50">
      <div className="bg-white rounded-lg max-w-md w-full p-6 max-h-[90vh] overflow-y-auto">
        <h2 className="text-xl font-bold mb-4 flex items-center">
          Add Expense
          <Tooltip text="Record any money you spent on this vehicle" />
        </h2>
        <form onSubmit={handleSubmit} className="space-y-4">
          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Expense Type
              <Tooltip text="What did you spend money on?" />
            </label>
            <select
              value={type}
              onChange={(e) => setType(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            >
              {expenseTypes.map((t) => (
                <option key={t.value} value={t.value}>
                  {t.icon} {t.label}
                </option>
              ))}
            </select>
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Amount (₹)
              <Tooltip text="How much money did you spend?" />
            </label>
            <input
              type="number"
              value={amount}
              onChange={(e) => setAmount(e.target.value)}
              placeholder="500"
              step="0.01"
              min="0"
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Date
              <Tooltip text="When did you make this expense?" />
            </label>
            <input
              type="date"
              value={date}
              onChange={(e) => setDate(e.target.value)}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
              required
            />
          </div>

          {type === 'fuel' && (
            <>
              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  Kilometer Reading (Optional)
                  <Tooltip text="The current kilometer/odometer reading shown on your vehicle's dashboard. This helps calculate mileage." />
                </label>
                <input
                  type="number"
                  value={odometerReading}
                  onChange={(e) => setOdometerReading(e.target.value)}
                  placeholder="12500"
                  step="0.1"
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>

              <div>
                <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
                  Fuel Quantity (Liters)
                  <Tooltip text="How many liters of fuel did you fill? This helps calculate mileage." />
                </label>
                <input
                  type="number"
                  value={fuelQuantity}
                  onChange={(e) => setFuelQuantity(e.target.value)}
                  placeholder="10"
                  step="0.01"
                  min="0"
                  className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
                />
              </div>
            </>
          )}

          <div>
            <label className="block text-sm font-medium text-gray-700 mb-2 flex items-center">
              Notes (Optional)
              <Tooltip text="Any additional details you want to remember about this expense" />
            </label>
            <textarea
              value={notes}
              onChange={(e) => setNotes(e.target.value)}
              placeholder="Any additional details..."
              rows={3}
              className="w-full px-4 py-2 border border-gray-300 rounded-lg focus:ring-2 focus:ring-blue-500"
            />
          </div>

          <div className="flex gap-3 pt-4">
            <button
              type="button"
              onClick={onClose}
              className="flex-1 bg-gray-200 hover:bg-gray-300 text-gray-700 font-medium py-2 rounded-lg"
            >
              Cancel
            </button>
            <button
              type="submit"
              disabled={loading}
              className="flex-1 bg-blue-600 hover:bg-blue-700 disabled:bg-gray-400 text-white font-medium py-2 rounded-lg"
            >
              {loading ? 'Adding...' : 'Add Expense'}
            </button>
          </div>
        </form>
      </div>
    </div>
  );
}
