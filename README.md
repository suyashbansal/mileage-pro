# 🚗 Mileage Pro

A simple and user-friendly web application for tracking vehicle expenses and calculating mileage. Built specifically for Indian users with support for Indian vehicles and currency.

## Features

- 📱 **Phone Authentication** - Login using your mobile number with OTP (currently using hardcoded PIN: 1234)
- 🚙 **Vehicle Management** - Add, edit, and manage multiple vehicles (cars, bikes, scooters)
- 💰 **Expense Tracking** - Track all vehicle expenses:
  - Fuel
  - Toll
  - Parking
  - Service
  - Repairs
  - Fines/Challans
  - Insurance
  - Other
- ⛽ **Mileage Calculator** - Automatically calculates average mileage based on fuel entries with odometer readings
- 🇮🇳 **Indian Vehicle Database** - Pre-populated with popular Indian car, bike, and scooter models
- 💡 **User-Friendly Interface** - Simple design with helpful tooltips for non-tech-savvy users

## Getting Started

### Prerequisites

- Node.js 18+ installed
- npm or yarn

### Installation

1. Install dependencies:
```bash
npm install
```

2. Run the development server:
```bash
npm run dev
```

3. Open [http://localhost:3000](http://localhost:3000) in your browser

### Login

- Enter any 10-digit Indian mobile number (starting with 6-9)
- Use PIN: **1234** to login

## How to Use

### Adding a Vehicle

1. After login, click "Add Your First Vehicle" or the "+" button
2. Select vehicle type (car/bike/scooter)
3. Choose the brand and model from the dropdown
4. Optionally add your vehicle registration number
5. Click "Add Vehicle"

### Tracking Expenses

1. Select a vehicle from the left sidebar
2. Click "Add Expense"
3. Choose the expense type
4. Enter the amount and date
5. For **fuel expenses**, also add:
   - Current kilometer reading from your dashboard
   - Fuel quantity in liters
6. Click "Add Expense"

### Viewing Mileage

- The mileage is automatically calculated after you add at least 2 fuel entries with odometer readings
- The average mileage appears in the left sidebar
- Formula: Distance traveled ÷ Fuel used = Mileage (km/liter)

## Tech Stack

- **Frontend**: Next.js 15, React, TypeScript
- **Styling**: Tailwind CSS
- **Database**: SQLite (better-sqlite3)
- **Authentication**: Custom phone + OTP system

## Database Schema

- **users** - User accounts (phone, name)
- **vehicles** - User vehicles (make, model, type, number)
- **expenses** - All expenses with fuel tracking data

## Future Enhancements

- [ ] Real SMS OTP integration
- [ ] Edit/delete vehicle and expense functionality
- [ ] Export data to PDF/Excel
- [ ] Expense analytics and charts
- [ ] Reminders for service and insurance
- [ ] Multi-language support

## Commands

```bash
npm run dev      # Start development server
npm run build    # Build for production
npm run lint     # Run ESLint
npx tsc --noEmit # Type check
```

## License

MIT
