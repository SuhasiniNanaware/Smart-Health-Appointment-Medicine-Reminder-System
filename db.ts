import Database from 'better-sqlite3';
import path from 'path';

const db = new Database('health.db');

// Initialize Schema
db.exec(`
  CREATE TABLE IF NOT EXISTS users (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT UNIQUE NOT NULL,
    password TEXT,
    googleId TEXT,
    avatar TEXT,
    role TEXT DEFAULT 'patient'
  );

  CREATE TABLE IF NOT EXISTS doctors (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    specialty TEXT NOT NULL,
    address TEXT NOT NULL,
    lat REAL,
    lng REAL
  );

  CREATE TABLE IF NOT EXISTS appointments (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    doctorId INTEGER NOT NULL,
    date TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    googleEventId TEXT,
    FOREIGN KEY (userId) REFERENCES users(id),
    FOREIGN KEY (doctorId) REFERENCES doctors(id)
  );

  CREATE TABLE IF NOT EXISTS medicines (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    userId INTEGER NOT NULL,
    name TEXT NOT NULL,
    dosage TEXT NOT NULL,
    frequency TEXT NOT NULL,
    start_date TEXT NOT NULL,
    end_date TEXT NOT NULL,
    FOREIGN KEY (userId) REFERENCES users(id)
  );

  CREATE TABLE IF NOT EXISTS reminders (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    medicineId INTEGER NOT NULL,
    time TEXT NOT NULL,
    status TEXT DEFAULT 'pending',
    FOREIGN KEY (medicineId) REFERENCES medicines(id)
  );
`);

// Seed initial doctors if empty
const doctorCount = db.prepare('SELECT COUNT(*) as count FROM doctors').get() as { count: number };
if (doctorCount.count === 0) {
  const insertDoctor = db.prepare('INSERT INTO doctors (name, specialty, address, lat, lng) VALUES (?, ?, ?, ?, ?)');
  insertDoctor.run('Dr. Sarah Smith', 'Cardiologist', '123 Heart St, Medical District', 34.0522, -118.2437);
  insertDoctor.run('Dr. James Wilson', 'General Physician', '456 Health Ave, Downtown', 34.0407, -118.2468);
  insertDoctor.run('Dr. Elena Rodriguez', 'Pediatrician', '789 Care Blvd, Westside', 34.0450, -118.2600);
}

export default db;
