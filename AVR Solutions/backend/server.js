const express = require('express');
const cors = require('cors');
const db = require('./db');
const fs = require('fs');
const path = require('path');

// Auto copy generated corporate assets
const assetsToCopy = [
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/avr_hero_banner_1783657076442.png', dest: 'avr_hero_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/web_dev_banner_1783657310356.png', dest: 'web_dev_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/python_banner_1783657326677.png', dest: 'python_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/java_banner_1783657344360.png', dest: 'java_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/ml_banner_1783657364362.png', dest: 'ml_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/dl_banner_1783657379651.png', dest: 'dl_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/ai_banner_1783657398327.png', dest: 'ai_banner.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/media__1783659875395.jpg', dest: 'avr_logo.jpg' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/media__1783660274220.jpg', dest: 'ranjith.jpg' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/media__1783660646796.jpg', dest: 'vinay.jpg' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/media__1783660971259.jpg', dest: 'akhil.jpg' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/why_choose_us_banner_1783661522947.png', dest: 'why_choose_us.png' },
  { src: 'C:/Users/kumar/.gemini/antigravity/brain/093170ae-be92-4735-bf0f-b245d645e4d9/why_partner_banner_1783661863318.png', dest: 'why_partner.png' }
];

assetsToCopy.forEach(asset => {
  try {
    const destPath = path.join(__dirname, '../frontend/public', asset.dest);
    if (fs.existsSync(asset.src)) {
      fs.copyFileSync(asset.src, destPath);
      console.log(`[ASSET] Successfully copied ${asset.dest} to frontend public folder`);
    } else {
      console.log(`[ASSET] Source file not found for: ${asset.dest} at ${asset.src}`);
    }
  } catch (err) {
    console.error(`[ASSET] Failed to copy ${asset.dest}:`, err.message);
  }
});

const app = express();
const PORT = process.env.PORT || 5000;

// Middleware
app.use(cors());
app.use(express.json());

// Log requests
app.use((req, res, next) => {
  console.log(`[${new Date().toISOString()}] ${req.method} ${req.url}`);
  next();
});

// Routes
// 1. Submit Internship Application
app.post('/api/internships', (req, res) => {
  const { name, email, phone, domain, resume_link, experience } = req.body;
  
  if (!name || !email || !phone || !domain) {
    return res.status(400).json({ error: 'Name, email, phone, and domain are required fields' });
  }

  try {
    const result = db.saveInternship(name, email, phone, domain, resume_link || '', experience || '');
    res.status(201).json({ 
      message: 'Internship application submitted successfully!', 
      id: result.lastInsertRowid 
    });
  } catch (error) {
    console.error('Error saving internship application:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 2. Submit Job Application
app.post('/api/jobs', (req, res) => {
  const { name, email, phone, domain, resume_link, experience } = req.body;

  if (!name || !email || !phone || !domain) {
    return res.status(400).json({ error: 'Name, email, phone, and domain/role are required fields' });
  }

  try {
    const result = db.saveJob(name, email, phone, domain, resume_link || '', experience || '');
    res.status(201).json({ 
      message: 'Job application submitted successfully!', 
      id: result.lastInsertRowid 
    });
  } catch (error) {
    console.error('Error saving job application:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3. Submit Contact Inquiry
app.post('/api/contacts', (req, res) => {
  const { name, email, message } = req.body;

  if (!name || !email || !message) {
    return res.status(400).json({ error: 'Name, email, and message are required fields' });
  }

  try {
    const result = db.saveContact(name, email, message);
    res.status(201).json({ 
      message: 'Inquiry submitted successfully!', 
      id: result.lastInsertRowid 
    });
  } catch (error) {
    console.error('Error saving contact inquiry:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3.5. Submit Callback Request
app.post('/api/callbacks', (req, res) => {
  const { phone } = req.body;

  if (!phone) {
    return res.status(400).json({ error: 'Phone number is required' });
  }

  try {
    const result = db.saveCallback(phone);
    res.status(201).json({ 
      message: 'Callback request submitted successfully!', 
      id: result.lastInsertRowid 
    });
  } catch (error) {
    console.error('Error saving callback request:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 3.8. Smart Chatbot Helper Endpoint
app.post('/api/chat', (req, res) => {
  const { message, sessionId } = req.body;
  if (!message || !sessionId) {
    return res.status(400).json({ error: 'Message and sessionId are required' });
  }

  // Save user message to database
  try {
    db.saveChatMessage(sessionId, 'user', message);
  } catch (err) {
    console.error('Failed to log user chat message:', err);
  }

  // Generate automated smart bot response
  const query = message.toLowerCase();
  let reply = "I'm here to help! Could you please clarify your question? You can ask about our internships, job openings, courses, corporate office, or executive founders.";

  if (query.includes('internship') || query.includes('training') || query.includes('apply')) {
    reply = "AVR Software Solutions offers a 3 to 6-month Technical Internship Program in Full Stack Development (Java/Python), ML, DL, and AI. High performers get direct placements! Go to the 'Internships' tab to apply.";
  } else if (query.includes('course') || query.includes('project') || query.includes('domain') || query.includes('learn')) {
    reply = "We guide students through enterprise projects in Web Dev, Python, Spring Boot, Deep Learning (CNNs, GANs), and LLM Agents. Click the 'Projects' tab to explore our detailed curriculum maps.";
  } else if (query.includes('job') || query.includes('career') || query.includes('opening') || query.includes('hire')) {
    reply = "We have open developer positions for Python Stack Leads, AI Researchers, and Java Architects. Visit the 'Jobs' tab to view benefits (remote setup, learning budgets) and submit your profile.";
  } else if (query.includes('contact') || query.includes('office') || query.includes('call') || query.includes('phone') || query.includes('address') || query.includes('email')) {
    reply = "You can contact our helpline at +91 (080) 4567 8900 or email careers@avrsolutions.com. You can also request a phone callback by submitting your number in the footer form!";
  } else if (query.includes('founder') || query.includes('ceo') || query.includes('md') || query.includes('director') || query.includes('ranjith') || query.includes('akhil') || query.includes('vinay')) {
    reply = "Our leadership crew consists of: M. Akhil Kumar (CEO & Founder), A. Vinay (CEO & Co-Founder), and M. Ranjith (Co-Founder & Managing Director). Meet them under our 'About Us' tab!";
  } else if (query.includes('hello') || query.includes('hi') || query.includes('hey') || query.includes('greetings')) {
    reply = "Hello! Welcome to AVR Software Solutions. How can I assist you with our services, courses, or careers today?";
  }

  // Save bot reply to database
  try {
    db.saveChatMessage(sessionId, 'bot', reply);
  } catch (err) {
    console.error('Failed to log bot chat message:', err);
  }

  res.json({ reply });
});

// 4. Retrieve All DB Records (Admin View)
app.get('/api/admin/data', (req, res) => {
  try {
    const internships = db.getAllInternships();
    const jobs = db.getAllJobs();
    const contacts = db.getAllContacts();
    const callbacks = db.getAllCallbacks();
    const chats = db.getAllChats();
    
    res.json({
      internships,
      jobs,
      contacts,
      callbacks,
      chats
    });
  } catch (error) {
    console.error('Error fetching admin data:', error);
    res.status(500).json({ error: 'Internal Server Error' });
  }
});

// 5. Delete a record (Admin functionality)
app.delete('/api/admin/data/:table/:id', (req, res) => {
  const { table, id } = req.params;

  try {
    db.deleteRecord(table, parseInt(id, 10));
    res.json({ message: `Record ${id} from table ${table} deleted successfully!` });
  } catch (error) {
    console.error(`Error deleting record from ${table}:`, error);
    res.status(500).json({ error: error.message || 'Internal Server Error' });
  }
});

// Start Server
app.listen(PORT, () => {
  console.log(`AVR Solutions Backend running on port ${PORT}`);
});
