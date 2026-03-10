import express from "express";
import { createServer as createViteServer } from "vite";
import Database from "better-sqlite3";
import path from "path";
import fs from "fs";

const db = new Database("shift_manager.db");

// Initialize Database
db.exec(`
  CREATE TABLE IF NOT EXISTS staff (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    gender TEXT DEFAULT '不明', -- '男性', '女性', '不明'
    employment_type TEXT,
    qualifications TEXT,
    available_days TEXT,
    available_hours TEXT,
    max_days_per_month INTEGER,
    max_hours_per_week INTEGER,
    max_consecutive_days INTEGER,
    can_drive INTEGER DEFAULT 0,
    can_bath_assist INTEGER DEFAULT 0,
    can_training_assist INTEGER DEFAULT 0,
    is_leader INTEGER DEFAULT 0,
    can_floor INTEGER DEFAULT 0,
    can_record INTEGER DEFAULT 0,
    fixed_holidays TEXT,
    remarks TEXT
  );

  CREATE TABLE IF NOT EXISTS holiday_requests (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER,
    date TEXT,
    FOREIGN KEY(staff_id) REFERENCES staff(id)
  );

  CREATE TABLE IF NOT EXISTS shift_type_master (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    code TEXT NOT NULL UNIQUE,
    start_time TEXT,
    end_time TEXT,
    category TEXT, -- 'デイ', '相談員', 'ナイト', 'ヘルパー', '未分類', 'デイ+ナイト'
    is_weekly_target INTEGER DEFAULT 0
  );

  CREATE TABLE IF NOT EXISTS monthly_shifts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER,
    date TEXT,
    shift_code TEXT, -- References shift_type_master.code or 'OFF'
    FOREIGN KEY(staff_id) REFERENCES staff(id)
  );

  CREATE TABLE IF NOT EXISTS task_master (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    category TEXT NOT NULL,
    name TEXT NOT NULL,
    required_count INTEGER DEFAULT 1,
    capable_staff_ids TEXT, -- JSON array of staff IDs
    allowed_shift_codes TEXT, -- JSON array of shift codes
    mandatory_conditions TEXT,
    priority_conditions TEXT,
    remarks TEXT
  );

  CREATE TABLE IF NOT EXISTS weekly_tasks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    staff_id INTEGER,
    date TEXT,
    task_name TEXT,
    FOREIGN KEY(staff_id) REFERENCES staff(id)
  );
`);

// Seed Shift Type Master if empty
const shiftTypeCount = db.prepare("SELECT COUNT(*) as count FROM shift_type_master").get() as { count: number };
if (shiftTypeCount.count === 0) {
  const initialShiftTypes = [
    { code: "DD", start: "08:15", end: "17:15", cat: "相談員", target: 0 },
    { code: "DD2", start: "09:30", end: "18:30", cat: "相談員", target: 0 },
    { code: "Dt0", start: "09:15", end: "17:15", cat: "相談員", target: 0 },
    { code: "F", start: "08:30", end: "17:30", cat: "未分類", target: 0 },
    { code: "F2", start: "09:00", end: "18:00", cat: "未分類", target: 0 },
    { code: "cb", start: "08:30", end: "17:30", cat: "デイ", target: 1 },
    { code: "b", start: "08:30", end: "17:30", cat: "デイ", target: 1 },
    { code: "b1", start: "08:15", end: "17:15", cat: "デイ", target: 1 },
    { code: "b2", start: "09:30", end: "18:30", cat: "デイ", target: 1 },
    { code: "bn", start: "11:30", end: "20:30", cat: "デイ+ナイト", target: 1 },
    { code: "N", start: "13:00", end: "22:00", cat: "ナイト", target: 0 },
    { code: "tt", start: "09:15", end: "17:00", cat: "デイ", target: 1 },
    { code: "d10", start: "09:15", end: "15:00", cat: "デイ", target: 1 },
    { code: "d3", start: "10:00", max: "15:00", cat: "デイ", target: 1 },
    { code: "d4", start: "09:15", end: "13:15", cat: "デイ", target: 1 },
    { code: "d5", start: "09:15", end: "15:00", cat: "デイ", target: 1 },
    { code: "g1", start: "10:00", end: "12:00", cat: "デイ", target: 1 },
    { code: "s8", start: "09:15", end: "17:00", cat: "デイ", target: 1 },
    { code: "s9", start: "09:15", end: "16:00", cat: "デイ", target: 1 },
    { code: "s6", start: "10:00", end: "17:00", cat: "デイ", target: 1 },
    { code: "H", start: "08:30", end: "17:30", cat: "ヘルパー", target: 0 },
  ];
  const insertShiftType = db.prepare("INSERT INTO shift_type_master (code, start_time, end_time, category, is_weekly_target) VALUES (?, ?, ?, ?, ?)");
  initialShiftTypes.forEach(s => insertShiftType.run(s.code, s.start, s.end || s.max, s.cat, s.target));
}

// Seed Task Master if empty
const taskCount = db.prepare("SELECT COUNT(*) as count FROM task_master").get() as { count: number };
if (taskCount.count === 0) {
  const initialTasks = [
    { category: "リーダー系", name: "燦々リーダー", count: 1 },
    { category: "リーダー系", name: "フロアリーダー", count: 1 },
    { category: "リーダー系", name: "サブ", count: 1 },
    { category: "フリー・喫茶系", name: "温フリー", count: 1 },
    { category: "フリー・喫茶系", name: "喫茶", count: 1 },
    { category: "フリー・喫茶系", name: "喫茶補助", count: 1 },
    { category: "レク・カフェ・スクール系", name: "燦々レク", count: 1 },
    { category: "レク・カフェ・スクール系", name: "杣カフェ①", count: 1 },
    { category: "レク・カフェ・スクール系", name: "杣カフェ②", count: 1 },
    { category: "レク・カフェ・スクール系", name: "スクール①", count: 1 },
    { category: "レク・カフェ・スクール系", name: "スクール②", count: 1 },
    { category: "レク・カフェ・スクール系", name: "スクール③", count: 1 },
    { category: "燦々対応", name: "燦々誘導", count: 1 },
    { category: "燦々対応", name: "燦々外介", count: 1 },
    { category: "燦々対応", name: "燦々内介", count: 2 },
    { category: "男性対応", name: "男性誘導", count: 1 },
    { category: "男性対応", name: "男性外介", count: 1 },
    { category: "男性対応", name: "男性内介", count: 1 },
    { category: "女性対応", name: "女性誘導", count: 1 },
    { category: "女性対応", name: "女性外介", count: 1 },
    { category: "女性対応", name: "女性内介", count: 1 },
  ];

  const insertTask = db.prepare("INSERT INTO task_master (category, name, required_count) VALUES (?, ?, ?)");
  initialTasks.forEach(t => insertTask.run(t.category, t.name, t.count));
}

async function startServer() {
  const app = express();
  const PORT = 3000;

  app.use(express.json());

  // Staff API
  app.get("/api/staff", (req, res) => {
    const staff = db.prepare("SELECT * FROM staff").all();
    res.json(staff);
  });

  app.post("/api/staff", (req, res) => {
    const { name, gender, employment_type, qualifications, available_days, available_hours, max_days_per_month, max_hours_per_week, max_consecutive_days, can_drive, can_bath_assist, can_training_assist, is_leader, can_floor, can_record, fixed_holidays, remarks } = req.body;
    const info = db.prepare(`
      INSERT INTO staff (name, gender, employment_type, qualifications, available_days, available_hours, max_days_per_month, max_hours_per_week, max_consecutive_days, can_drive, can_bath_assist, can_training_assist, is_leader, can_floor, can_record, fixed_holidays, remarks)
      VALUES (?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?, ?)
    `).run(name, gender, employment_type, qualifications, available_days, available_hours, max_days_per_month, max_hours_per_week, max_consecutive_days, can_drive, can_bath_assist, can_training_assist, is_leader, can_floor, can_record, fixed_holidays, remarks);
    res.json({ id: info.lastInsertRowid });
  });

  app.put("/api/staff/:id", (req, res) => {
    const { id } = req.params;
    const { name, gender, employment_type, qualifications, available_days, available_hours, max_days_per_month, max_hours_per_week, max_consecutive_days, can_drive, can_bath_assist, can_training_assist, is_leader, can_floor, can_record, fixed_holidays, remarks } = req.body;
    db.prepare(`
      UPDATE staff SET name=?, gender=?, employment_type=?, qualifications=?, available_days=?, available_hours=?, max_days_per_month=?, max_hours_per_week=?, max_consecutive_days=?, can_drive=?, can_bath_assist=?, can_training_assist=?, is_leader=?, can_floor=?, can_record=?, fixed_holidays=?, remarks=?
      WHERE id=?
    `).run(name, gender, employment_type, qualifications, available_days, available_hours, max_days_per_month, max_hours_per_week, max_consecutive_days, can_drive, can_bath_assist, can_training_assist, is_leader, can_floor, can_record, fixed_holidays, remarks, id);
    res.json({ success: true });
  });

  app.delete("/api/staff/:id", (req, res) => {
    const { id } = req.params;
    db.prepare("DELETE FROM staff WHERE id=?").run(id);
    res.json({ success: true });
  });

  // Holiday Requests API
  app.get("/api/holiday-requests", (req, res) => {
    const requests = db.prepare("SELECT * FROM holiday_requests").all();
    res.json(requests);
  });

  app.post("/api/holiday-requests", (req, res) => {
    const { staff_id, date } = req.body;
    db.prepare("INSERT INTO holiday_requests (staff_id, date) VALUES (?, ?)").run(staff_id, date);
    res.json({ success: true });
  });

  app.delete("/api/holiday-requests", (req, res) => {
    const { staff_id, date } = req.body;
    db.prepare("DELETE FROM holiday_requests WHERE staff_id=? AND date=?").run(staff_id, date);
    res.json({ success: true });
  });

  // Monthly Shifts API
  app.get("/api/monthly-shifts", (req, res) => {
    const { month } = req.query; // YYYY-MM
    const shifts = db.prepare("SELECT * FROM monthly_shifts WHERE date LIKE ?").all(`${month}%`);
    res.json(shifts);
  });

  app.post("/api/monthly-shifts/save", (req, res) => {
    const { shifts } = req.body; // Array of {staff_id, date, shift_code}
    const deleteStmt = db.prepare("DELETE FROM monthly_shifts WHERE staff_id=? AND date=?");
    const insertStmt = db.prepare("INSERT INTO monthly_shifts (staff_id, date, shift_code) VALUES (?, ?, ?)");
    
    const transaction = db.transaction((shifts) => {
      for (const shift of shifts) {
        deleteStmt.run(shift.staff_id, shift.date);
        insertStmt.run(shift.staff_id, shift.date, shift.shift_code);
      }
    });
    transaction(shifts);
    res.json({ success: true });
  });

  // Shift Type Master API
  app.get("/api/shift-type-master", (req, res) => {
    const types = db.prepare("SELECT * FROM shift_type_master").all();
    res.json(types);
  });

  app.put("/api/shift-type-master/:id", (req, res) => {
    const { id } = req.params;
    const { start_time, end_time, category, is_weekly_target } = req.body;
    db.prepare(`
      UPDATE shift_type_master SET start_time=?, end_time=?, category=?, is_weekly_target=?
      WHERE id=?
    `).run(start_time, end_time, category, is_weekly_target, id);
    res.json({ success: true });
  });

  // Task Master API
  app.get("/api/task-master", (req, res) => {
    const tasks = db.prepare("SELECT * FROM task_master").all();
    res.json(tasks);
  });

  app.put("/api/task-master/:id", (req, res) => {
    const { id } = req.params;
    const { required_count, capable_staff_ids, allowed_shift_codes, mandatory_conditions, priority_conditions, remarks } = req.body;
    db.prepare(`
      UPDATE task_master SET required_count=?, capable_staff_ids=?, allowed_shift_codes=?, mandatory_conditions=?, priority_conditions=?, remarks=?
      WHERE id=?
    `).run(required_count, capable_staff_ids, allowed_shift_codes, mandatory_conditions, priority_conditions, remarks, id);
    res.json({ success: true });
  });

  // Weekly Tasks API
  app.get("/api/weekly-tasks", (req, res) => {
    const { start_date, end_date } = req.query;
    const tasks = db.prepare("SELECT * FROM weekly_tasks WHERE date BETWEEN ? AND ?").all(start_date, end_date);
    res.json(tasks);
  });

  app.post("/api/weekly-tasks/save", (req, res) => {
    const { tasks } = req.body;
    const deleteStmt = db.prepare("DELETE FROM weekly_tasks WHERE staff_id=? AND date=? AND task_name=?");
    const insertStmt = db.prepare("INSERT INTO weekly_tasks (staff_id, date, task_name) VALUES (?, ?, ?)");
    
    const transaction = db.transaction((tasks) => {
      for (const task of tasks) {
        deleteStmt.run(task.staff_id, task.date, task.task_name);
        insertStmt.run(task.staff_id, task.date, task.task_name);
      }
    });
    transaction(tasks);
    res.json({ success: true });
  });

  // Vite middleware for development
  if (process.env.NODE_ENV !== "production") {
    const vite = await createViteServer({
      server: { middlewareMode: true },
      appType: "spa",
    });
    app.use(vite.middlewares);
  } else {
    app.use(express.static("dist"));
    app.get("*", (req, res) => {
      res.sendFile(path.resolve("dist/index.html"));
    });
  }

  app.listen(PORT, "0.0.0.0", () => {
    console.log(`Server running on http://localhost:${PORT}`);
  });
}

startServer();
