const { DatabaseSync } = require('node:sqlite');
const path = require('path');

// Initialize database
const dbPath = path.join(__dirname, 'avr_database.sqlite');
const db = new DatabaseSync(dbPath);

console.log(`Database connected successfully at: ${dbPath}`);

// Create tables if they do not exist
db.exec(`
  CREATE TABLE IF NOT EXISTS internships (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    domain TEXT NOT NULL,
    resume_link TEXT,
    experience TEXT,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS jobs (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    phone TEXT NOT NULL,
    domain TEXT NOT NULL,
    resume_link TEXT,
    experience TEXT,
    applied_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS contacts (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    name TEXT NOT NULL,
    email TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS callbacks (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    phone TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

db.exec(`
  CREATE TABLE IF NOT EXISTS chats (
    id INTEGER PRIMARY KEY AUTOINCREMENT,
    session_id TEXT NOT NULL,
    sender TEXT NOT NULL,
    message TEXT NOT NULL,
    created_at DATETIME DEFAULT CURRENT_TIMESTAMP
  );
`);

// Prepared statements for operations
const insertInternship = db.prepare(`
  INSERT INTO internships (name, email, phone, domain, resume_link, experience)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const insertJob = db.prepare(`
  INSERT INTO jobs (name, email, phone, domain, resume_link, experience)
  VALUES (?, ?, ?, ?, ?, ?)
`);

const insertContact = db.prepare(`
  INSERT INTO contacts (name, email, message)
  VALUES (?, ?, ?)
`);

const insertCallback = db.prepare(`
  INSERT INTO callbacks (phone)
  VALUES (?)
`);

const insertChatMessage = db.prepare(`
  INSERT INTO chats (session_id, sender, message)
  VALUES (?, ?, ?)
`);

const selectAllInternships = db.prepare('SELECT * FROM internships ORDER BY applied_at DESC');
const selectAllJobs = db.prepare('SELECT * FROM jobs ORDER BY applied_at DESC');
const selectAllContacts = db.prepare('SELECT * FROM contacts ORDER BY created_at DESC');
const selectAllCallbacks = db.prepare('SELECT * FROM callbacks ORDER BY created_at DESC');
const selectAllChats = db.prepare('SELECT * FROM chats ORDER BY created_at DESC');

module.exports = {
  db,
  saveInternship: (name, email, phone, domain, resume_link, experience) => {
    return insertInternship.run(name, email, phone, domain, resume_link, experience);
  },
  saveJob: (name, email, phone, domain, resume_link, experience) => {
    return insertJob.run(name, email, phone, domain, resume_link, experience);
  },
  saveContact: (name, email, message) => {
    return insertContact.run(name, email, message);
  },
  saveCallback: (phone) => {
    return insertCallback.run(phone);
  },
  saveChatMessage: (sessionId, sender, message) => {
    return insertChatMessage.run(sessionId, sender, message);
  },
  getAllInternships: () => {
    return selectAllInternships.all();
  },
  getAllJobs: () => {
    return selectAllJobs.all();
  },
  getAllContacts: () => {
    return selectAllContacts.all();
  },
  getAllCallbacks: () => {
    return selectAllCallbacks.all();
  },
  getAllChats: () => {
    return selectAllChats.all();
  },
  deleteRecord: (tableName, id) => {
    if (!['internships', 'jobs', 'contacts', 'callbacks', 'chats'].includes(tableName)) {
      throw new Error('Invalid table name');
    }
    const stmt = db.prepare(`DELETE FROM ${tableName} WHERE id = ?`);
    return stmt.run(id);
  }
};
