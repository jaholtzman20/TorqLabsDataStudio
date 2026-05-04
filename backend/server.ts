import express from 'express';
import cors from 'cors';
import sqlite3 from 'sqlite3';
import bodyParser from 'body-parser';
import path from 'path';

const app = express();
const port = 3000;

app.use(cors());
app.use(bodyParser.json({ limit: '50mb' }));

// Setup SQLite DB
const dbPath = path.join(__dirname, 'database.sqlite');
const db = new sqlite3.Database(dbPath);

db.serialize(() => {
  db.run(`
    CREATE TABLE IF NOT EXISTS telemetry (
      id INTEGER PRIMARY KEY AUTOINCREMENT,
      timestamp INTEGER,
      sensor_id TEXT,
      accel_x REAL,
      accel_y REAL,
      accel_z REAL,
      gyro_x REAL,
      gyro_y REAL,
      gyro_z REAL,
      mag_x REAL,
      mag_y REAL,
      mag_z REAL
    )
  `);
});

// POST endpoint to ingest batches of telemetry data
app.post('/api/telemetry', (req, res) => {
  const batch = req.body; // Expecting an array of IMU records
  
  if (!Array.isArray(batch) || batch.length === 0) {
    return res.status(400).json({ error: 'Invalid batch array' });
  }

  const stmt = db.prepare(`
    INSERT INTO telemetry 
    (timestamp, sensor_id, accel_x, accel_y, accel_z, gyro_x, gyro_y, gyro_z, mag_x, mag_y, mag_z) 
    VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
  `);

  db.serialize(() => {
    db.run("BEGIN TRANSACTION");
    batch.forEach(record => {
      stmt.run(
        record.timestamp,
        record.sensor_id,
        record.accel?.x || 0, record.accel?.y || 0, record.accel?.z || 0,
        record.gyro?.x || 0, record.gyro?.y || 0, record.gyro?.z || 0,
        record.mag?.x || 0, record.mag?.y || 0, record.mag?.z || 0
      );
    });
    db.run("COMMIT", (err) => {
      if (err) {
        console.error("DB Commit error", err);
        return res.status(500).json({ error: 'Failed to commit batch' });
      }
      res.status(200).json({ success: true, count: batch.length });
    });
  });

  stmt.finalize();
});

// Helper endpoint to check db size/status
app.get('/api/status', (req, res) => {
  db.get("SELECT COUNT(*) AS count FROM telemetry", (err, row: any) => {
    if (err) return res.status(500).json({ error: err.message });
    res.json({ recordedRows: row?.count || 0 });
  });
});

app.listen(port, () => {
  console.log("Torq Labs Telemetry Backend running at http://localhost:" + port);
});
