// db.js — sql.js (pure JavaScript SQLite, no build tools needed on Windows)
const fs   = require('fs');
const path = require('path');

const DB_PATH     = path.join(__dirname, '..', 'database', 'lms.db');
const SCHEMA_PATH = path.join(__dirname, '..', 'database', 'schema.sql');
const SEED_PATH   = path.join(__dirname, '..', 'database', 'seed.sql');

let db = null;

function getDb() {
  if (!db) {
    const initSqlJs = require('sql.js');
    throw new Error('getDb() must be called after initDb()');
  }
  return db;
}

async function initDb() {
  const initSqlJs = require('sql.js');
  const SQL = await initSqlJs();

  // Load existing DB file or create new
  if (fs.existsSync(DB_PATH)) {
    const fileBuffer = fs.readFileSync(DB_PATH);
    db = new SQL.Database(fileBuffer);
  } else {
    db = new SQL.Database();
  }

  // Helper to save DB back to file after writes
  db.save = function() {
    const data = db.export();
    const buffer = Buffer.from(data);
    fs.writeFileSync(DB_PATH, buffer);
  };

  // Helper: run a statement
  db.execute = function(sql, params) {
    db.run(sql, params || []);
    db.save();
  };

  // Helper: get one row
  db.getRow = function(sql, params) {
    const stmt = db.prepare(sql);
    stmt.bind(params || []);
    if (stmt.step()) {
      const row = stmt.getAsObject();
      stmt.free();
      return row;
    }
    stmt.free();
    return null;
  };

  // Helper: get all rows
  db.getAll = function(sql, params) {
    const results = [];
    const stmt = db.prepare(sql);
    stmt.bind(params || []);
    while (stmt.step()) {
      results.push(stmt.getAsObject());
    }
    stmt.free();
    return results;
  };

  // Run schema
  const schema = fs.readFileSync(SCHEMA_PATH, 'utf8');
  const stmts = schema.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--') && !s.startsWith('/*'));
  for (const stmt of stmts) {
    try { db.run(stmt + ';'); } catch(e) { if (!e.message.includes('already exists')) console.error('Schema:', e.message.slice(0,80)); }
  }
  db.save();

  // Seed if empty
  const row = db.getRow('SELECT COUNT(*) as cnt FROM users');
  if (!row || row.cnt === 0) {
    console.log('Seeding database...');
    const seed = fs.readFileSync(SEED_PATH, 'utf8');
    const seedStmts = seed.split(';').map(s => s.trim()).filter(s => s.length > 0 && !s.startsWith('--'));
    for (const stmt of seedStmts) {
      try { db.run(stmt + ';'); } catch(e) { if (!e.message.includes('UNIQUE')) console.error('Seed:', e.message.slice(0,80)); }
    }
    db.save();
    console.log('Database seeded!');
  }

  console.log('SQL Database ready:', DB_PATH);
  return db;
}

module.exports = { getDb: () => db, initDb };
