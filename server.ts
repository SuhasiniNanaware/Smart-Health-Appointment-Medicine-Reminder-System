import express from "express";
import { createServer as createViteServer } from "vite";
import jwt from "jsonwebtoken";
import bcrypt from "bcryptjs";
import db from "./db.js";
import dotenv from "dotenv";

import { google } from "googleapis";

dotenv.config();

const app = express();
const PORT = 3000;
const JWT_SECRET = process.env.JWT_SECRET || "health-app-secret-123";

const oauth2Client = new google.auth.OAuth2(
  process.env.GOOGLE_CLIENT_ID,
  process.env.GOOGLE_CLIENT_SECRET,
  `${process.env.APP_URL}/auth/callback`
);

app.use(express.json());

// --- GOOGLE OAUTH ROUTES ---
app.get("/api/auth/google/url", (req, res) => {
  const url = oauth2Client.generateAuthUrl({
    access_type: "offline",
    scope: [
      "https://www.googleapis.com/auth/userinfo.profile",
      "https://www.googleapis.com/auth/userinfo.email",
      "https://www.googleapis.com/auth/calendar.events",
    ],
  });
  res.json({ url });
});

app.get("/auth/callback", async (req, res) => {
  const { code } = req.query;
  try {
    const { tokens } = await oauth2Client.getToken(code as string);
    oauth2Client.setCredentials(tokens);

    const oauth2 = google.oauth2({ version: "v2", auth: oauth2Client });
    const { data: profile } = await oauth2.userinfo.get();

    // Upsert user
    let user = db.prepare("SELECT * FROM users WHERE email = ?").get(profile.email) as any;
    if (!user) {
      const info = db.prepare("INSERT INTO users (name, email, googleId, avatar) VALUES (?, ?, ?, ?)")
        .run(profile.name, profile.email, profile.id, profile.picture);
      user = { id: info.lastInsertRowid, name: profile.name, email: profile.email, role: 'patient' };
    }

    const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);

    res.send(`
      <html>
        <body>
          <script>
            window.opener.postMessage({ 
              type: 'OAUTH_AUTH_SUCCESS', 
              user: ${JSON.stringify(user)}, 
              token: '${token}' 
            }, '*');
            window.close();
          </script>
        </body>
      </html>
    `);
  } catch (e) {
    res.status(500).send("Authentication failed");
  }
});

// --- AUTH ROUTES ---
app.post("/api/auth/register", async (req, res) => {
  const { name, email, password } = req.body;
  try {
    const hashedPassword = await bcrypt.hash(password, 10);
    const info = db.prepare("INSERT INTO users (name, email, password) VALUES (?, ?, ?)").run(name, email, hashedPassword);
    const token = jwt.sign({ id: info.lastInsertRowid, email }, JWT_SECRET);
    res.json({ token, user: { id: info.lastInsertRowid, name, email, role: 'patient' } });
  } catch (e) {
    res.status(400).json({ error: "Email already exists" });
  }
});

app.post("/api/auth/login", async (req, res) => {
  const { email, password } = req.body;
  const user = db.prepare("SELECT * FROM users WHERE email = ?").get(email) as any;
  if (!user || !(await bcrypt.compare(password, user.password))) {
    return res.status(401).json({ error: "Invalid credentials" });
  }
  const token = jwt.sign({ id: user.id, email: user.email }, JWT_SECRET);
  res.json({ token, user: { id: user.id, name: user.name, email: user.email, role: user.role } });
});

// Middleware to verify JWT
const authenticate = (req: any, res: any, next: any) => {
  const token = req.headers.authorization?.split(" ")[1];
  if (!token) return res.status(401).json({ error: "Unauthorized" });
  try {
    req.user = jwt.verify(token, JWT_SECRET);
    next();
  } catch (e) {
    res.status(401).json({ error: "Invalid token" });
  }
};

// --- DOCTOR ROUTES ---
app.get("/api/doctors", (req, res) => {
  const doctors = db.prepare("SELECT * FROM doctors").all();
  res.json(doctors);
});

// --- APPOINTMENT ROUTES ---
app.get("/api/appointments", authenticate, (req: any, res) => {
  const appointments = db.prepare(`
    SELECT a.*, d.name as doctorName, d.specialty, d.address 
    FROM appointments a 
    JOIN doctors d ON a.doctorId = d.id 
    WHERE a.userId = ?
    ORDER BY a.date DESC
  `).all(req.user.id);
  res.json(appointments);
});

app.post("/api/appointments", authenticate, async (req: any, res) => {
  const { doctorId, date } = req.body;
  
  try {
    const info = db.prepare("INSERT INTO appointments (userId, doctorId, date) VALUES (?, ?, ?)").run(req.user.id, doctorId, date);
    const appointmentId = info.lastInsertRowid;

    // Google Calendar Sync (if user has googleId)
    const user = db.prepare("SELECT * FROM users WHERE id = ?").get(req.user.id) as any;
    const doctor = db.prepare("SELECT * FROM doctors WHERE id = ?").get(doctorId) as any;

    if (user.googleId && process.env.GOOGLE_CLIENT_ID) {
      const calendar = google.calendar({ version: "v3", auth: oauth2Client });
      const event = {
        summary: `Medical Appointment: ${doctor.name}`,
        location: doctor.address,
        description: `Consultation with ${doctor.specialty} specialist.`,
        start: { dateTime: new Date(date).toISOString() },
        end: { dateTime: new Date(new Date(date).getTime() + 30 * 60000).toISOString() }, // 30 mins
      };

      await calendar.events.insert({
        calendarId: "primary",
        requestBody: event,
      });
    }

    res.json({ id: appointmentId, status: 'pending' });
  } catch (e) {
    console.error("Appointment error:", e);
    res.status(500).json({ error: "Failed to book appointment" });
  }
});

// --- MEDICINE ROUTES ---
app.get("/api/medicines", authenticate, (req: any, res) => {
  const medicines = db.prepare("SELECT * FROM medicines WHERE userId = ?").all(req.user.id);
  res.json(medicines);
});

app.post("/api/medicines", authenticate, (req: any, res) => {
  const { name, dosage, frequency, start_date, end_date } = req.body;
  const info = db.prepare("INSERT INTO medicines (userId, name, dosage, frequency, start_date, end_date) VALUES (?, ?, ?, ?, ?, ?)")
    .run(req.user.id, name, dosage, frequency, start_date, end_date);
  res.json({ id: info.lastInsertRowid });
});

// --- VITE MIDDLEWARE ---
async function startServer() {
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
