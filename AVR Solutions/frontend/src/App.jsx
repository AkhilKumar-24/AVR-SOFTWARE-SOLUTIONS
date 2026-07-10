import React, { useState, useEffect, useRef } from 'react';

// Custom API Host
const API_URL = 'http://localhost:5000/api';

// Canvas Particle Background
function ParticleBackground() {
  const canvasRef = useRef(null);

  useEffect(() => {
    const canvas = canvasRef.current;
    if (!canvas) return;
    const ctx = canvas.getContext('2d');
    
    let animationFrameId;
    let particles = [];
    
    const handleResize = () => {
      canvas.width = canvas.parentElement.offsetWidth || window.innerWidth;
      canvas.height = canvas.parentElement.offsetHeight || window.innerHeight;
    };
    
    window.addEventListener('resize', handleResize);
    handleResize();
    
    // Create particles
    const particleCount = Math.min(70, Math.floor((canvas.width * canvas.height) / 18000));
    for (let i = 0; i < particleCount; i++) {
      particles.push({
        x: Math.random() * canvas.width,
        y: Math.random() * canvas.height,
        vx: (Math.random() - 0.5) * 0.45,
        vy: (Math.random() - 0.5) * 0.45,
        radius: Math.random() * 2 + 1,
        color: Math.random() > 0.5 ? 'rgba(139, 92, 246, 0.25)' : 'rgba(59, 130, 246, 0.25)'
      });
    }
    
    const animate = () => {
      ctx.clearRect(0, 0, canvas.width, canvas.height);
      
      particles.forEach((p, idx) => {
        // Move
        p.x += p.vx;
        p.y += p.vy;
        
        // Boundaries
        if (p.x < 0 || p.x > canvas.width) p.vx = -p.vx;
        if (p.y < 0 || p.y > canvas.height) p.vy = -p.vy;
        
        // Draw particle
        ctx.beginPath();
        ctx.arc(p.x, p.y, p.radius, 0, Math.PI * 2);
        ctx.fillStyle = p.color;
        ctx.fill();
        
        // Connect nearby particles
        for (let j = idx + 1; j < particles.length; j++) {
          const p2 = particles[j];
          const dist = Math.hypot(p.x - p2.x, p.y - p2.y);
          if (dist < 100) {
            ctx.beginPath();
            ctx.moveTo(p.x, p.y);
            ctx.lineTo(p2.x, p2.y);
            ctx.strokeStyle = `rgba(139, 92, 246, ${0.12 * (1 - dist / 100)})`;
            ctx.lineWidth = 0.5;
            ctx.stroke();
          }
        }
      });
      
      animationFrameId = requestAnimationFrame(animate);
    };
    
    animate();
    
    return () => {
      window.removeEventListener('resize', handleResize);
      cancelAnimationFrame(animationFrameId);
    };
  }, []);

  return (
    <canvas 
      ref={canvasRef} 
      style={{ 
        position: 'absolute', 
        top: 0, 
        left: 0, 
        width: '100%', 
        height: '100%', 
        zIndex: 0, 
        pointerEvents: 'none',
        opacity: 0.75
      }} 
    />
  );
}

function App() {
  const [activeTab, setActiveTab] = useState('home');
  const [toast, setToast] = useState(null);
  const [openFaqIndex, setOpenFaqIndex] = useState(null);
  const [theme, setTheme] = useState('dark');

  useEffect(() => {
    document.documentElement.setAttribute('data-theme', theme);
  }, [theme]);

  // Form states
  const [internshipForm, setInternshipForm] = useState({
    name: '', email: '', phone: '', domain: 'Web Development', resume_link: '', experience: ''
  });
  const [jobForm, setJobForm] = useState({
    name: '', email: '', phone: '', domain: 'Python Full Stack Developer', resume_link: '', experience: ''
  });
  const [contactForm, setContactForm] = useState({
    name: '', email: '', message: ''
  });
  const [callbackPhone, setCallbackPhone] = useState('');

  // Admin DB Monitor states
  const [adminData, setAdminData] = useState({ internships: [], jobs: [], contacts: [], callbacks: [], chats: [] });
  const [adminTab, setAdminTab] = useState('internships');
  const [searchQuery, setSearchQuery] = useState('');
  const [isAdminUnlocked, setIsAdminUnlocked] = useState(false);
  const [adminPassword, setAdminPassword] = useState('');

  // Chatbot states
  const [isChatOpen, setIsChatOpen] = useState(false);
  const [chatMessages, setChatMessages] = useState([
    { sender: 'bot', message: "Hi! Welcome to AVR Software Solutions. How can I help you today?" }
  ]);
  const [chatInput, setChatInput] = useState('');
  const [isChatTyping, setIsChatTyping] = useState(false);
  const [chatSessionId] = useState(() => `session-${Math.random().toString(36).substr(2, 9)}`);
  const chatEndRef = useRef(null);

  useEffect(() => {
    if (chatEndRef.current) {
      chatEndRef.current.scrollIntoView({ behavior: 'smooth' });
    }
  }, [chatMessages, isChatTyping]);

  // Auto-clear toast helper
  const showToast = (message, type = 'success') => {
    setToast({ message, type });
    setTimeout(() => {
      setToast(null);
    }, 4000);
  };

  // Fetch admin database data
  const fetchAdminData = async () => {
    try {
      const response = await fetch(`${API_URL}/admin/data`);
      if (response.ok) {
        const data = await response.json();
        setAdminData(data);
      } else {
        showToast('Failed to fetch backend data. Make sure backend is running.', 'error');
      }
    } catch (error) {
      console.error('Error fetching admin data:', error);
      showToast('Backend connection failed. Start Express server.', 'error');
    }
  };

  useEffect(() => {
    if (activeTab === 'admin' && isAdminUnlocked) {
      fetchAdminData();
    }
  }, [activeTab, isAdminUnlocked]);

  // Handle Form Submissions
  const handleInternshipSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/internships`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(internshipForm)
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Success! Internship Application ID: ${data.id} saved to SQLite.`);
        setInternshipForm({ name: '', email: '', phone: '', domain: 'Web Development', resume_link: '', experience: '' });
      } else {
        showToast(data.error || 'Submission failed.', 'error');
      }
    } catch (error) {
      showToast('Cannot connect to backend database server.', 'error');
    }
  };

  const handleJobSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/jobs`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(jobForm)
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Success! Job Application ID: ${data.id} saved to SQLite.`);
        setJobForm({ name: '', email: '', phone: '', domain: 'Python Full Stack Developer', resume_link: '', experience: '' });
      } else {
        showToast(data.error || 'Submission failed.', 'error');
      }
    } catch (error) {
      showToast('Cannot connect to backend database server.', 'error');
    }
  };

  const handleContactSubmit = async (e) => {
    e.preventDefault();
    try {
      const response = await fetch(`${API_URL}/contacts`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify(contactForm)
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Inquiry ID: ${data.id} saved! We'll reply soon.`);
        setContactForm({ name: '', email: '', message: '' });
      } else {
        showToast(data.error || 'Submission failed.', 'error');
      }
    } catch (error) {
      showToast('Cannot connect to backend database server.', 'error');
    }
  };

  const handleCallbackSubmit = async (e) => {
    e.preventDefault();
    if (!callbackPhone) return;
    try {
      const response = await fetch(`${API_URL}/callbacks`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ phone: callbackPhone })
      });
      const data = await response.json();
      if (response.ok) {
        showToast(`Callback request submitted! ID: ${data.id}`);
        setCallbackPhone('');
        if (isAdminUnlocked) fetchAdminData();
      } else {
        showToast(data.error || 'Failed to submit request.', 'error');
      }
    } catch (error) {
      showToast('Network error, please try again.', 'error');
    }
  };

  const handleSendChatMessage = async (msgText) => {
    const textToSend = msgText || chatInput;
    if (!textToSend.trim()) return;

    // Append user message
    setChatMessages(prev => [...prev, { sender: 'user', message: textToSend }]);
    if (!msgText) setChatInput('');
    setIsChatTyping(true);

    try {
      const response = await fetch(`${API_URL}/chat`, {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ message: textToSend, sessionId: chatSessionId })
      });
      const data = await response.json();
      
      // Simulate typing delay
      setTimeout(() => {
        setIsChatTyping(false);
        if (response.ok) {
          setChatMessages(prev => [...prev, { sender: 'bot', message: data.reply }]);
          if (isAdminUnlocked) fetchAdminData();
        } else {
          setChatMessages(prev => [...prev, { sender: 'bot', message: "Sorry, I ran into an error connecting to my server. Please try again." }]);
        }
      }, 1000);
    } catch (err) {
      setTimeout(() => {
        setIsChatTyping(false);
        setChatMessages(prev => [...prev, { sender: 'bot', message: "Network connection error. Please make sure the backend server is running." }]);
      }, 1000);
    }
  };

  // Admin delete record
  const handleDeleteRecord = async (table, id) => {
    if (!window.confirm(`Are you sure you want to delete record ${id} from table ${table}?`)) return;
    try {
      const response = await fetch(`${API_URL}/admin/data/${table}/${id}`, {
        method: 'DELETE'
      });
      if (response.ok) {
        showToast(`Deleted record ${id} from ${table}`);
        fetchAdminData();
      } else {
        showToast('Failed to delete.', 'error');
      }
    } catch (error) {
      showToast('Database delete request failed.', 'error');
    }
  };

  // SVGs for visual icons
  const icons = {
    web: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="16 18 22 12 16 6"></polyline><polyline points="8 6 2 12 8 18"></polyline><line x1="14" y1="4" x2="10" y2="20"></line></svg>
    ),
    python: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 2v20M17 5H9.5a3.5 3.5 0 0 0 0 7h5a3.5 3.5 0 0 1 0 7H6"></path></svg>
    ),
    java: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M18 8h1a4 4 0 0 1 0 8h-1"></path><path d="M2 8h16v9a4 4 0 0 1-4 4H6a4 4 0 0 1-4-4V8z"></path><path d="M6 1v3"></path><path d="M10 1v3"></path><path d="M14 1v3"></path></svg>
    ),
    ml: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="18" cy="18" r="3"></circle><circle cx="6" cy="6" r="3"></circle><circle cx="18" cy="6" r="3"></circle><circle cx="6" cy="18" r="3"></circle><line x1="9" y1="6" x2="15" y2="6"></line><line x1="9" y1="18" x2="15" y2="18"></line><line x1="6" y1="9" x2="6" y2="15"></line><line x1="18" y1="9" x2="18" y2="15"></line></svg>
    ),
    dl: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 16V8a2 2 0 0 0-1-1.73l-7-4a2 2 0 0 0-2 0l-7 4A2 2 0 0 0 3 8v8a2 2 0 0 0 1 1.73l7 4a2 2 0 0 0 2 0l7-4A2 2 0 0 0 21 16z"></path><polyline points="3.27 6.96 12 12.01 20.73 6.96"></polyline><line x1="12" y1="22.08" x2="12" y2="12"></line></svg>
    ),
    ai: (
      <svg xmlns="http://www.w3.org/2000/svg" width="24" height="24" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M12 22c5.523 0 10-4.477 10-10S17.523 2 12 2 2 6.477 2 12s4.477 10 10 10z"></path><path d="M12 6v12M6 12h12M7.75 7.75l8.5 8.5M7.75 16.25l8.5-8.5"></path></svg>
    ),
    phone: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M22 16.92v3a2 2 0 0 1-2.18 2 19.79 19.79 0 0 1-8.63-3.07 19.5 19.5 0 0 1-6-6 19.79 19.79 0 0 1-3.07-8.67A2 2 0 0 1 4.11 2h3a2 2 0 0 1 2 1.72 12.84 12.84 0 0 0 .7 2.81 2 2 0 0 1-.45 2.11L8.09 9.91a16 16 0 0 0 6 6l1.27-1.27a2 2 0 0 1 2.11-.45 12.84 12.84 0 0 0 2.81.7A2 2 0 0 1 22 16.92z"></path></svg>
    ),
    email: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M4 4h16c1.1 0 2 .9 2 2v12c0 1.1-.9 2-2 2H4c-1.1 0-2-.9-2-2V6c0-1.1.9-2 2-2z"></path><polyline points="22,6 12,13 2,6"></polyline></svg>
    ),
    location: (
      <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 10c0 7-9 13-9 13s-9-6-9-13a9 9 0 0 1 18 0z"></path><circle cx="12" cy="10" r="3"></circle></svg>
    ),
    refresh: (
      <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21.5 2v6h-6M21.34 15.57a10 10 0 1 1-.57-8.38l5.67-5.67"></path></svg>
    ),
    trash: (
      <svg xmlns="http://www.w3.org/2000/svg" width="14" height="14" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><polyline points="3 6 5 6 21 6"></polyline><path d="M19 6v14a2 2 0 0 1-2 2H7a2 2 0 0 1-2-2V6m3 0V4a2 2 0 0 1 2-2h4a2 2 0 0 1 2 2v2"></path><line x1="10" y1="11" x2="10" y2="17"></line><line x1="14" y1="11" x2="14" y2="17"></line></svg>
    ),
    avatar: (
      <svg xmlns="http://www.w3.org/2000/svg" width="48" height="48" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round"><path d="M20 21v-2a4 4 0 0 0-4-4H8a4 4 0 0 0-4 4v2"></path><circle cx="12" cy="7" r="4"></circle></svg>
    )
  };

  // Filtered rows for DB monitor search
  const getFilteredData = () => {
    const list = adminData[adminTab] || [];
    if (!searchQuery) return list;
    return list.filter(row => {
      const q = searchQuery.toLowerCase();
      return (
        (row.name && row.name.toLowerCase().includes(q)) ||
        (row.email && row.email.toLowerCase().includes(q)) ||
        (row.domain && row.domain.toLowerCase().includes(q)) ||
        (row.message && row.message.toLowerCase().includes(q)) ||
        (row.phone && row.phone.toLowerCase().includes(q)) ||
        (row.experience && row.experience.toLowerCase().includes(q))
      );
    });
  };

  return (
    <>
      {/* Dynamic Background Glow */}
      <div className="bg-glow-container">
        <div className="glow-1"></div>
        <div className="glow-2"></div>
      </div>

      {/* Header / Navbar */}
      <header>
        <div className="nav-container">
          <a href="#" className="logo-link" onClick={() => setActiveTab('home')}>
            <img 
              src="/avr_logo.jpg" 
              alt="AVR Logo" 
              style={{
                width: '32px',
                height: '32px',
                borderRadius: '50%',
                border: '1px solid var(--border-color)',
                objectFit: 'cover'
              }} 
            />
            <div className="logo-text">
              AVR<span className="logo-highlight">SOLUTIONS</span>
            </div>
          </a>
          <nav style={{ display: 'flex', alignItems: 'center' }}>
            <button className={`nav-btn ${activeTab === 'home' ? 'active' : ''}`} onClick={() => setActiveTab('home')}>Home</button>
            <button className={`nav-btn ${activeTab === 'about' ? 'active' : ''}`} onClick={() => setActiveTab('about')}>About Us</button>
            <button className={`nav-btn ${activeTab === 'team' ? 'active' : ''}`} onClick={() => setActiveTab('team')}>Our Team</button>
            <button className={`nav-btn ${activeTab === 'projects' ? 'active' : ''}`} onClick={() => setActiveTab('projects')}>Projects</button>
            <button className={`nav-btn ${activeTab === 'internships' ? 'active' : ''}`} onClick={() => setActiveTab('internships')}>Internships</button>
            <button className={`nav-btn ${activeTab === 'jobs' ? 'active' : ''}`} onClick={() => setActiveTab('jobs')}>Jobs</button>
            <button className={`nav-btn ${activeTab === 'contact' ? 'active' : ''}`} onClick={() => setActiveTab('contact')}>Contact</button>
            <button className={`nav-btn ${activeTab === 'admin' ? 'active' : ''}`} onClick={() => setActiveTab('admin')}>Database Monitor</button>
            
            <button 
              className="theme-toggle-btn" 
              onClick={() => setTheme(theme === 'dark' ? 'light' : 'dark')}
              title="Toggle light/dark mode"
              style={{
                background: 'transparent',
                border: 'none',
                cursor: 'pointer',
                color: 'var(--text-primary)',
                display: 'flex',
                alignItems: 'center',
                justifyContent: 'center',
                padding: '0.5rem',
                borderRadius: '50%',
                marginLeft: '1.25rem',
                transition: 'var(--transition-smooth)',
                background: 'rgba(255, 255, 255, 0.05)',
                border: '1px solid var(--border-color)',
                width: '36px',
                height: '36px'
              }}
            >
              {theme === 'dark' ? (
                // Sun Icon
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><circle cx="12" cy="12" r="5"></circle><line x1="12" y1="1" x2="12" y2="3"></line><line x1="12" y1="21" x2="12" y2="23"></line><line x1="4.22" y1="4.22" x2="5.64" y2="5.64"></line><line x1="18.36" y1="18.36" x2="19.78" y2="19.78"></line><line x1="1" y1="12" x2="3" y2="12"></line><line x1="21" y1="12" x2="23" y2="12"></line><line x1="4.22" y1="19.78" x2="5.64" y2="18.36"></line><line x1="18.36" y1="5.64" x2="19.78" y2="4.22"></line></svg>
              ) : (
                // Moon Icon
                <svg xmlns="http://www.w3.org/2000/svg" width="18" height="18" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round"><path d="M21 12.79A9 9 0 1 1 11.21 3 7 7 0 0 0 21 12.79z"></path></svg>
              )}
            </button>
          </nav>
        </div>
      </header>

      {/* Main Body Content */}
      <main className="fade-in-up">
        {/* Toast Alert */}
        {toast && (
          <div className={`toast ${toast.type === 'error' ? 'toast-error' : 'toast-success'}`}>
            <span>{toast.message}</span>
          </div>
        )}

        {/* Tab 1: HOME */}
        {activeTab === 'home' && (
          <div style={{ position: 'relative', zIndex: 1 }}>
            <ParticleBackground />
            <section className="hero">
              <div className="hero-content fade-in-left">
                <h1>Your Trusted Partner in Software Development and IT Solutions</h1>
                <p className="hero-description">
                  AVR Solutions is a premier software development and technical incubation agency. We bridge the gap between academic theory and industry engineering through advanced projects, mentorship, structured internships, and direct employment paths.
                </p>
                <div className="cta-group">
                  <button className="btn-primary" onClick={() => setActiveTab('internships')}>Apply for Internship</button>
                  <button className="btn-secondary" onClick={() => setActiveTab('projects')}>Explore Domains</button>
                </div>
              </div>
              <div className="hero-visual fade-in-right" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                <img 
                  src="/avr_logo.jpg" 
                  alt="AVR Solutions Circular Emblem" 
                  style={{
                    width: '100%',
                    maxWidth: '380px',
                    aspectRatio: '1/1',
                    borderRadius: '50%',
                    boxShadow: '0 0 40px rgba(0, 82, 204, 0.25), 0 10px 30px rgba(0, 0, 0, 0.3)',
                    border: '4px solid var(--color-blue)',
                    animation: 'float 6s ease-in-out infinite',
                    objectFit: 'cover'
                  }} 
                />
              </div>
            </section>

            <section style={{ marginTop: '4rem' }}>
              <h2 style={{ marginBottom: '2.5rem' }} className="fade-in-up">Our Training Ecosystem</h2>
              <div className="grid-layout" style={{ marginTop: '1.5rem' }}>
                <div className="card fade-in-up" style={{ animationDelay: '100ms' }}>
                  <div className="card-icon">{icons.web}</div>
                  <h3>Full Stack Development</h3>
                  <p>Master modern responsive frontends and backend microservices using state-of-the-art runtimes and frameworks.</p>
                </div>
                <div className="card blue fade-in-up" style={{ animationDelay: '200ms' }}>
                  <div className="card-icon">{icons.ml}</div>
                  <h3>Machine & Deep Learning</h3>
                  <p>Implement predictive models, training pipelines, convolutional neural networks, and computer vision systems.</p>
                </div>
                <div className="card teal fade-in-up" style={{ animationDelay: '300ms' }}>
                  <div className="card-icon">{icons.ai}</div>
                  <h3>Artificial Intelligence</h3>
                  <p>Architect LLM agents, NLP pipelines, and generative models to solve production-grade complex tasks.</p>
                </div>
              </div>
            </section>

            {/* Why Choose Us Section */}
            <section style={{ marginTop: '6rem' }}>
              <div className="split-layout" style={{ alignItems: 'center', gap: '4rem' }}>
                {/* Left Side: Related Image */}
                <div className="hero-visual fade-in-left" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img 
                    src="/why_choose_us.png" 
                    alt="Why Choose AVR S/W Solutions" 
                    style={{
                      width: '100%',
                      maxWidth: '440px',
                      borderRadius: '16px',
                      boxShadow: 'var(--shadow-glow-purple), 0 10px 30px rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.08)'
                    }} 
                  />
                </div>

                {/* Right Side: Text Content */}
                <div className="hero-content fade-in-right" style={{ textAlign: 'left' }}>
                  <h2 style={{ fontSize: '2.2rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #fff 0%, var(--text-secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Why Choose AVR Software Solutions
                  </h2>
                  <p style={{ fontSize: '1.1rem', lineHeight: '1.7', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                    We empower students, professionals, and clients to build production-ready solutions across key technology domains through expert guidance and innovative software services.
                  </p>
                  
                  {/* Detailed points */}
                  <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(139, 92, 246, 0.1)', border: '1px solid var(--color-purple)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-purple)', flexShrink: 0 }}>✓</div>
                      <div>
                        <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Expert-Led Guidance</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Learn directly from senior enterprise architects and research leads through real-world programming sessions.</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(59, 130, 246, 0.1)', border: '1px solid var(--color-blue)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-blue)', flexShrink: 0 }}>✓</div>
                      <div>
                        <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Production-Ready Frameworks</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>We implement robust architectures with structured SQLite/PostgreSQL setups, Docker packaging, and unit tests.</p>
                      </div>
                    </div>
                    <div style={{ display: 'flex', gap: '1rem', alignItems: 'flex-start' }}>
                      <div style={{ width: '32px', height: '32px', borderRadius: '50%', background: 'rgba(20, 184, 166, 0.1)', border: '1px solid var(--color-teal)', display: 'flex', alignItems: 'center', justifyContent: 'center', color: 'var(--color-teal)', flexShrink: 0 }}>✓</div>
                      <div>
                        <h4 style={{ color: 'var(--text-primary)', marginBottom: '0.25rem' }}>Innovative Services</h4>
                        <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)' }}>Providing custom machine learning incubation structures and scalable cloud product engineering for corporate clients.</p>
                      </div>
                    </div>
                  </div>
                </div>
              </div>
            </section>

            {/* Why Partner Section */}
            <section style={{ marginTop: '6rem' }}>
              <div className="split-layout" style={{ alignItems: 'center', gap: '4rem' }}>
                {/* Left Side: Text Content */}
                <div className="hero-content fade-in-left" style={{ textAlign: 'left' }}>
                  <h2 style={{ fontSize: '2.2rem', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', background: 'linear-gradient(135deg, #fff 0%, var(--text-secondary) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent' }}>
                    Why Partner With AVR Software Solutions
                  </h2>
                  <p style={{ fontSize: '1.05rem', lineHeight: '1.75', color: 'var(--text-secondary)', marginBottom: '1.5rem' }}>
                    At AVR Software Solutions, we are committed to delivering innovative, reliable, and practical technology solutions tailored to the needs of students, professionals, and businesses.
                  </p>
                  <p style={{ fontSize: '1.05rem', lineHeight: '1.75', color: 'var(--text-secondary)' }}>
                    From academic and training support to custom software development and digital solutions, we combine technical expertise, real-world implementation, and client-focused service to create meaningful results.
                  </p>
                </div>

                {/* Right Side: Related Image */}
                <div className="hero-visual fade-in-right" style={{ display: 'flex', justifyContent: 'center', alignItems: 'center' }}>
                  <img 
                    src="/why_partner.png" 
                    alt="Why Partner With AVR Software Solutions" 
                    style={{
                      width: '100%',
                      maxWidth: '440px',
                      borderRadius: '16px',
                      boxShadow: 'var(--shadow-glow-blue), 0 10px 30px rgba(0, 0, 0, 0.4)',
                      border: '1px solid rgba(255, 255, 255, 0.08)'
                    }} 
                  />
                </div>
              </div>
            </section>

            {/* Testimonials Section */}
            <section style={{ marginTop: '5rem' }}>
              <h2 style={{ marginBottom: '2.5rem' }} className="fade-in-up">What Our Students & Partners Say</h2>
              <div className="grid-layout" style={{ marginTop: '1.5rem' }}>
                <div className="card fade-in-up" style={{ animationDelay: '100ms' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '1.5rem', opacity: 0.85 }}>⭐⭐⭐⭐⭐</div>
                  </div>
                  <p style={{ fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                    "AVR Solutions gave me the practical programming skills that my college classes couldn't. I built a Django microservices dashboard and was placed directly into a developer role!"
                  </p>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>S. Ananya</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-purple)', fontWeight: '600' }}>Python Full Stack Intern</p>
                  </div>
                </div>

                <div className="card blue fade-in-up" style={{ animationDelay: '200ms' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '1.5rem', opacity: 0.85 }}>⭐⭐⭐⭐⭐</div>
                  </div>
                  <p style={{ fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                    "Working on real deep learning diagnostic sets and packaging them in Docker containers gave me the exact portfolio I needed to land my Machine Learning Engineer position."
                  </p>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>T. Akhil</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-blue)', fontWeight: '600' }}>AI Research Intern</p>
                  </div>
                </div>

                <div className="card teal fade-in-up" style={{ animationDelay: '300ms' }}>
                  <div style={{ display: 'flex', alignItems: 'center', gap: '1rem', marginBottom: '1.25rem' }}>
                    <div style={{ fontSize: '1.5rem', opacity: 0.85 }}>⭐⭐⭐⭐⭐</div>
                  </div>
                  <p style={{ fontStyle: 'italic', marginBottom: '1.5rem', color: 'var(--text-secondary)' }}>
                    "AVR Solutions has been a key internship partner for our computer science department. The feedback loop, 1-on-1 mentorship, and SQLite backend projects are excellent."
                  </p>
                  <div>
                    <h4 style={{ fontSize: '1.1rem' }}>Prof. Rajesh Nair</h4>
                    <p style={{ fontSize: '0.85rem', color: 'var(--color-teal)', fontWeight: '600' }}>Corporate Placement Head</p>
                  </div>
                </div>
              </div>
            </section>

            {/* FAQ Accordions */}
            <section style={{ marginTop: '5rem', marginBottom: '2rem' }}>
              <h2 style={{ marginBottom: '2.5rem' }} className="fade-in-up">Frequently Asked Questions</h2>
              <div style={{ display: 'flex', flexDirection: 'column', gap: '1rem', marginTop: '1.5rem' }}>
                {[
                  {
                    q: "Who is eligible to apply for the internships?",
                    a: "All computer science, engineering, and technology students pursuing their B.Tech, MCA, or related degrees are eligible. Prior coding familiarity in HTML/CSS, Python, Java, or ML fundamentals is recommended."
                  },
                  {
                    q: "What kind of projects will I work on during the internship?",
                    a: "You will collaborate on production-ready systems including full-stack web applications, REST APIs, predictive machine learning classifiers, or cognitive AI agents, storing database entries locally in SQLite or PostgreSQL."
                  },
                  {
                    q: "Does AVR Solutions provide direct job placement assistance?",
                    a: "Yes, we evaluate all interns throughout the program. High-performing students who build clean, verified project architectures are directly interviewed for developer positions at AVR Solutions and our corporate partner network."
                  },
                  {
                    q: "Will I receive a certification upon completion?",
                    a: "Absolutely. All interns receive an official Certificate of Completion detailing their specific project domain, system stack, and mentorship performance score."
                  }
                ].map((faq, index) => (
                  <div key={index} className="card fade-in-up" style={{ padding: '1.5rem 2rem', cursor: 'pointer', animationDelay: `${(index + 1) * 80}ms` }} onClick={() => setOpenFaqIndex(openFaqIndex === index ? null : index)}>
                    <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
                      <h4 style={{ fontSize: '1.05rem', fontWeight: '600' }}>{faq.q}</h4>
                      <span style={{ fontSize: '1.25rem', color: 'var(--color-purple)', transition: 'transform 0.25s', transform: openFaqIndex === index ? 'rotate(45deg)' : 'rotate(0)' }}>＋</span>
                    </div>
                    {openFaqIndex === index && (
                      <p style={{ marginTop: '1rem', fontSize: '0.92rem', color: 'var(--text-secondary)', lineHeight: '1.6', animation: 'fadeInUp 0.35s ease-out' }}>
                        {faq.a}
                      </p>
                    )}
                  </div>
                ))}
              </div>
            </section>

            {/* Edugene/AVR CTA Section */}
            <section className="fade-in-up" style={{ 
              marginTop: '5rem', 
              marginBottom: '3rem',
              background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.12) 0%, rgba(59, 130, 246, 0.04) 100%)',
              border: '1px solid rgba(255, 255, 255, 0.08)',
              borderRadius: '20px',
              padding: '4rem 2rem',
              textAlign: 'center',
              backdropFilter: 'blur(12px)',
              boxShadow: 'var(--shadow-glow), 0 10px 40px rgba(0, 0, 0, 0.4)',
              animationDelay: '150ms'
            }}>
              <h2 className="clean-title" style={{ fontSize: '2.5rem', marginBottom: '1.25rem', display: 'block' }}>
                Start Your Journey with <span style={{ background: 'linear-gradient(135deg, var(--color-blue) 0%, var(--color-purple) 100%)', WebkitBackgroundClip: 'text', WebkitTextFillColor: 'transparent', fontWeight: '800' }}>AVR Software Solutions</span>
              </h2>
              <p style={{ maxWidth: '750px', margin: '0 auto 2.5rem auto', fontSize: '1.15rem', color: 'var(--text-secondary)', lineHeight: '1.7' }}>
                Whether you want to enroll in a course in Hyderabad or seek industrial systems consultancy for your business, our experts are ready to guide you.
              </p>
              <div className="cta-group" style={{ justifyContent: 'center', gap: '1.5rem' }}>
                <button className="btn-primary" onClick={() => setActiveTab('internships')} style={{ padding: '1rem 2.2rem', fontSize: '1.05rem' }}>Course Admissions</button>
                <button className="btn-secondary" onClick={() => setActiveTab('contact')} style={{ padding: '1rem 2.2rem', fontSize: '1.05rem', background: 'rgba(255, 255, 255, 0.02)' }}>Enterprise Solutions</button>
              </div>
            </section>
          </div>
        )}

        {/* Tab 1.5: ABOUT */}
        {activeTab === 'about' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>About AVR Solutions</h2>
              <p style={{ maxWidth: '600px', margin: '1rem auto 0 auto' }}>
                A modern technical advisory, research incubation, and software engineering solutions provider.
              </p>
            </div>

            <div className="split-layout" style={{ marginBottom: '4rem' }}>
              <div className="card" style={{ padding: '2.5rem', background: 'var(--bg-card)' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--color-purple)' }}>Our Corporate Vision</h3>
                <p style={{ marginBottom: '1.25rem', fontSize: '1rem', lineHeight: '1.7' }}>
                  AVR Solutions was established in **2026** with a singular mission: to deliver premium software products to global businesses while incubating high-tier engineering talent locally. We specialize in building cloud systems, deploying deep learning infrastructure, and providing tailored consulting across critical technology domains.
                </p>
                <p style={{ fontSize: '1rem', lineHeight: '1.7' }}>
                  By integrating live commercial projects directly into our student incubation and internship frameworks, we empower academic engineers with genuine developer skillsets, paving pathways to direct job placements inside AVR and our client network.
                </p>
              </div>

              <div className="info-panel" style={{ paddingLeft: '1rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>Corporate Milestones</h3>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--color-teal)', marginBottom: '0.25rem' }}>Established in 2026</h4>
                  <p style={{ fontSize: '0.9rem' }}>Founded with a modern vision to provide advanced technical training and build next-generation tech products.</p>
                </div>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--color-blue)', marginBottom: '0.25rem' }}>Industry Integration</h4>
                  <p style={{ fontSize: '0.9rem' }}>Connecting academia with corporate environments through internships, project works, and career placements.</p>
                </div>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)' }}>
                  <h4 style={{ color: 'var(--color-purple)', marginBottom: '0.25rem' }}>Production-Ready Outputs</h4>
                  <p style={{ fontSize: '0.9rem' }}>Deploy systems with structured logging, Docker containers, SQLite/PostgreSQL schemas, and unit tests.</p>
                </div>
              </div>
            </div>

            <section style={{ marginTop: '4rem' }}>
              <h2 style={{ marginBottom: '2.5rem' }}>Executive Leadership</h2>
              <p style={{ color: 'var(--text-secondary)', marginBottom: '2rem', maxWidth: '600px' }}>
                Meet the visionary leaders shaping the strategic, technical, and operational direction of AVR Solutions.
              </p>
              
              <div className="grid-layout" style={{ marginTop: '1.5rem' }}>
                {/* Executive 1: CEO */}
                <div className="card team-card">
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <div className="team-avatar-wrapper" style={{ 
                      width: '120px', 
                      height: '120px', 
                      borderRadius: '50%', 
                      background: 'rgba(139, 92, 246, 0.1)', 
                      border: '2px solid var(--color-purple)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: 'var(--color-purple)',
                      overflow: 'hidden'
                    }}>
                      <img 
                        src="/akhil.jpg" 
                        alt="M. Akhil Kumar" 
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center 15%'
                        }} 
                      />
                    </div>
                  </div>
                  <h3 style={{ textAlign: 'center', fontSize: '1.4rem', marginBottom: '0.25rem' }}>M. Akhil Kumar</h3>
                  <p style={{ textAlign: 'center', color: 'var(--color-purple)', fontWeight: '600', fontSize: '0.9rem', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    CEO & Founder
                  </p>
                  <p style={{ fontSize: '0.9rem', textAlign: 'center', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    M. Akhil Kumar founded AVR Solutions in 2026. He oversees corporate partnerships, strategic advisory, and consulting operations, linking industrial clients with technical innovations.
                  </p>
                </div>

                {/* Executive 2: CEO & Co-founder */}
                <div className="card team-card blue">
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <div className="team-avatar-wrapper" style={{ 
                      width: '120px', 
                      height: '120px', 
                      borderRadius: '50%', 
                      background: 'rgba(59, 130, 246, 0.1)', 
                      border: '2px solid var(--color-blue)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: 'var(--color-blue)',
                      overflow: 'hidden'
                    }}>
                      <img 
                        src="/vinay.jpg" 
                        alt="A. Vinay" 
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center top'
                        }} 
                      />
                    </div>
                  </div>
                  <h3 style={{ textAlign: 'center', fontSize: '1.4rem', marginBottom: '0.25rem' }}>A. Vinay</h3>
                  <p style={{ textAlign: 'center', color: 'var(--color-blue)', fontWeight: '600', fontSize: '0.9rem', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    CEO & Co-Founder
                  </p>
                  <p style={{ fontSize: '0.9rem', textAlign: 'center', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    A. Vinay co-founded the firm to automate software delivery frameworks. He guides the core technical strategies, DevOps integrations, and cloud systems engineering divisions.
                  </p>
                </div>

                {/* Executive 3: Managing Director */}
                <div className="card team-card teal">
                  <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                    <div className="team-avatar-wrapper" style={{ 
                      width: '120px', 
                      height: '120px', 
                      borderRadius: '50%', 
                      background: 'rgba(20, 184, 166, 0.1)', 
                      border: '2px solid var(--color-teal)', 
                      display: 'flex', 
                      alignItems: 'center', 
                      justifyContent: 'center',
                      color: 'var(--color-teal)',
                      overflow: 'hidden'
                    }}>
                      <img 
                        src="/ranjith.jpg" 
                        alt="M. Ranjith" 
                        style={{
                          width: '100%',
                          height: '100%',
                          objectFit: 'cover',
                          objectPosition: 'center top'
                        }} 
                      />
                    </div>
                  </div>
                  <h3 style={{ textAlign: 'center', fontSize: '1.4rem', marginBottom: '0.25rem' }}>M. Ranjith</h3>
                  <p style={{ textAlign: 'center', color: 'var(--color-teal)', fontWeight: '600', fontSize: '0.9rem', marginBottom: '1.25rem', textTransform: 'uppercase', letterSpacing: '0.05em' }}>
                    CO - FOUNDER AND MANAGING DIRECTOR
                  </p>
                  <p style={{ fontSize: '0.9rem', textAlign: 'center', color: 'var(--text-secondary)', lineHeight: '1.6' }}>
                    M. Ranjith leads the student training schedules, internship coordination, and career development initiatives, building direct relations with partner companies to ensure job opportunities.
                  </p>
                </div>
              </div>
            </section>
          </div>
        )}

        {/* Tab 1.7: TEAM */}
        {activeTab === 'team' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>Our Engineering & Mentorship Team</h2>
              <p style={{ maxWidth: '600px', margin: '1rem auto 0 auto' }}>
                Meet the senior developers, research engineers, and program mentors who build our product catalog and guide our student projects.
              </p>
            </div>
            <div className="split-layout" style={{ marginBottom: '4rem' }}>
              <div className="card" style={{ padding: '2.5rem', background: 'var(--bg-card)' }}>
                <h3 style={{ marginBottom: '1rem', color: 'var(--color-purple)' }}>Our Team Philosophy</h3>
                <p style={{ marginBottom: '1.25rem', fontSize: '1rem', lineHeight: '1.7' }}>
                  At AVR Solutions, we believe software engineering is best learned by building. Our team members don't just instruct—they pair program, audit SQL schemas, review Git commits, and deploy code alongside our interns. We emphasize writing clean, testable, and documented code using professional workflows.
                </p>
                <p style={{ fontSize: '1rem', lineHeight: '1.7' }}>
                  By keeping our engineers active in commercial development and research projects, we ensure that the technologies we teach (React, FastAPI, Spring Boot, PyTorch, Kubernetes) are always aligned with the latest industry standards and engineering best practices.
                </p>
              </div>

              <div className="info-panel" style={{ paddingLeft: '1rem' }}>
                <h3 style={{ marginBottom: '1rem' }}>How We Mentor</h3>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--color-teal)', marginBottom: '0.25rem' }}>1-on-1 Code Reviews</h4>
                  <p style={{ fontSize: '0.9rem' }}>Receive feedback on code styling, performance optimizations, and backend security protocols.</p>
                </div>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)', marginBottom: '1rem' }}>
                  <h4 style={{ color: 'var(--color-blue)', marginBottom: '0.25rem' }}>Industry Best Practices</h4>
                  <p style={{ fontSize: '0.9rem' }}>Learn CI/CD deployment, semantic logging, relational database designs, and Docker packaging.</p>
                </div>
                <div className="card" style={{ padding: '1.25rem', background: 'rgba(255,255,255,0.01)' }}>
                  <h4 style={{ color: 'var(--color-purple)', marginBottom: '0.25rem' }}>Resume & Interview Workshops</h4>
                  <p style={{ fontSize: '0.9rem' }}>Collaborate with our mentors to structure developer portfolios, clean up GitHub profiles, and pass technical interviews.</p>
                </div>
              </div>
            </div>

            <div className="grid-layout">
              {/* Member 1: Web & Python Lead */}
              <div className="card team-card">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  <div className="team-avatar-wrapper" style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '50%', 
                    background: 'rgba(139, 92, 246, 0.1)', 
                    border: '2px solid var(--color-purple)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'var(--color-purple)'
                  }}>
                    {icons.avatar}
                  </div>
                </div>
                <h3 style={{ textAlign: 'center', fontSize: '1.25rem', marginBottom: '0.25rem' }}>Rohan Sharma</h3>
                <p style={{ textAlign: 'center', color: 'var(--color-purple)', fontWeight: '600', fontSize: '0.82rem', marginBottom: '1rem', textTransform: 'uppercase' }}>
                  Full Stack Tech Lead
                </p>
                <p style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Rohan directs Web Development and Python Full Stack engineering. He has 6+ years of coding experience in React, Node.js, and Django gateways.
                </p>
              </div>

              {/* Member 2: ML/DL Researcher */}
              <div className="card team-card blue">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  <div className="team-avatar-wrapper" style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '50%', 
                    background: 'rgba(59, 130, 246, 0.1)', 
                    border: '2px solid var(--color-blue)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'var(--color-blue)'
                  }}>
                    {icons.avatar}
                  </div>
                </div>
                <h3 style={{ textAlign: 'center', fontSize: '1.25rem', marginBottom: '0.25rem' }}>Dr. Kavitha Nair</h3>
                <p style={{ textAlign: 'center', color: 'var(--color-blue)', fontWeight: '600', fontSize: '0.82rem', marginBottom: '1rem', textTransform: 'uppercase' }}>
                  AI Research Lead
                </p>
                <p style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Dr. Kavitha Nair oversees Deep Learning and Artificial Intelligence projects. She specializes in Computer Vision models and NLP semantic agent workflows.
                </p>
              </div>

              {/* Member 3: Java Architect */}
              <div className="card team-card teal">
                <div style={{ display: 'flex', justifyContent: 'center', marginBottom: '1.5rem' }}>
                  <div className="team-avatar-wrapper" style={{ 
                    width: '80px', 
                    height: '80px', 
                    borderRadius: '50%', 
                    background: 'rgba(20, 184, 166, 0.1)', 
                    border: '2px solid var(--color-teal)', 
                    display: 'flex', 
                    alignItems: 'center', 
                    justifyContent: 'center',
                    color: 'var(--color-teal)'
                  }}>
                    {icons.avatar}
                  </div>
                </div>
                <h3 style={{ textAlign: 'center', fontSize: '1.25rem', marginBottom: '0.25rem' }}>Amit Patel</h3>
                <p style={{ textAlign: 'center', color: 'var(--color-teal)', fontWeight: '600', fontSize: '0.82rem', marginBottom: '1rem', textTransform: 'uppercase' }}>
                  Java Enterprise Architect
                </p>
                <p style={{ fontSize: '0.85rem', textAlign: 'center', color: 'var(--text-secondary)' }}>
                  Amit manages our Java Full Stack curriculums. He specializes in enterprise Spring Boot frameworks, Hibernate systems, and database optimization.
                </p>
              </div>
            </div>
          </div>
        )}

        {/* Tab 2: PROJECTS */}
        {activeTab === 'projects' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>Specialized Project Domains</h2>
              <p style={{ maxWidth: '700px', margin: '1rem auto 0 auto' }}>
                We empower students, professionals, and clients to build production-ready solutions across key technology domains through expert guidance and innovative software services.
              </p>
            </div>

            <div className="grid-layout">
              {/* Card 1: Web Development */}
              <div className="card" style={{ padding: '0 0 2rem 0' }}>
                <img src="/web_dev_banner.png" alt="Web Development" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.web}</div>
                  <h3>Web Development</h3>
                  <p>Modern frontend engineering focused on rich experiences, optimized assets, and client side rendering frameworks.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> E-Commerce Real-time Platform</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Collaborative Virtual Kanban Workspace</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> High-performance Analytics Dashboard</li>
                  </ul>
                </div>
              </div>

              {/* Card 2: Python Full Stack */}
              <div className="card blue" style={{ padding: '0 0 2rem 0' }}>
                <img src="/python_banner.png" alt="Python Full Stack" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.python}</div>
                  <h3>Python Full Stack</h3>
                  <p>Robust and scalable server configurations utilizing Django, FastAPI, Celery tasks, and relational databases.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> Django Microservices REST Gateway</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> AI-assisted Blog Content CMS Engine</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Financial Portfolio Analysis App</li>
                  </ul>
                </div>
              </div>

              {/* Card 3: Java Full Stack */}
              <div className="card teal" style={{ padding: '0 0 2rem 0' }}>
                <img src="/java_banner.png" alt="Java Full Stack" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.java}</div>
                  <h3>Java Full Stack</h3>
                  <p>Enterprise architectures leveraging Spring Boot, Spring Security, Hibernate ORM, and high-concurrency patterns.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> Cloud Inventory & ERP Microservices</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Core Banking Transaction Processor</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Distributed Logging & Audit Service</li>
                  </ul>
                </div>
              </div>

              {/* Card 4: Machine Learning */}
              <div className="card pink" style={{ padding: '0 0 2rem 0' }}>
                <img src="/ml_banner.png" alt="Machine Learning" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.ml}</div>
                  <h3>Machine Learning</h3>
                  <p>Data science workflows, model optimization, feature engineering, and real-time inference systems.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> IoT Sensor Predictive Maintenance</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Customer Churn Forecasting Model</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Recommender Matrix Factorization Engine</li>
                  </ul>
                </div>
              </div>

              {/* Card 5: Deep Learning */}
              <div className="card" style={{ padding: '0 0 2rem 0' }}>
                <img src="/dl_banner.png" alt="Deep Learning" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.dl}</div>
                  <h3>Deep Learning</h3>
                  <p>Neural networks training with PyTorch and TensorFlow for image processing, computer vision, and generators.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> Chest X-Ray Multi-class Diagnosis</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Real-time Traffic Object Segmentation</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Generative Adversarial Artwork Maker</li>
                  </ul>
                </div>
              </div>

              {/* Card 6: Artificial Intelligence */}
              <div className="card blue" style={{ padding: '0 0 2rem 0' }}>
                <img src="/ai_banner.png" alt="Artificial Intelligence" style={{ width: '100%', height: '160px', objectFit: 'cover', borderBottom: '1px solid var(--border-color)' }} />
                <div style={{ padding: '0 2rem' }}>
                  <div className="card-icon" style={{ marginTop: '-1.5rem', position: 'relative', zIndex: 5 }}>{icons.ai}</div>
                  <h3>Artificial Intelligence</h3>
                  <p>Smart applications utilizing Large Language Models, cognitive agents, and intelligent automated workflows.</p>
                  <ul className="project-list">
                    <li className="project-item"><span className="project-item-bullet">›</span> Multi-Agent Task Solving Framework</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Semantic Vector Search Assistant</li>
                    <li className="project-item"><span className="project-item-bullet">›</span> Automated Code Quality Refactoring Bot</li>
                  </ul>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 3: INTERNSHIPS */}
        {activeTab === 'internships' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>Global Internship Program</h2>
              <p style={{ maxWidth: '600px', margin: '1rem auto 0 auto' }}>
                Join our immersive structured internship program to work on real-world projects and build job-ready portfolios.
              </p>
            </div>

            <div className="split-layout">
              <div className="form-card">
                <h3 className="form-title">Submit Internship Application</h3>
                <form onSubmit={handleInternshipSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="int-name">Full Name</label>
                      <input 
                        type="text" 
                        id="int-name" 
                        required 
                        value={internshipForm.name} 
                        onChange={(e) => setInternshipForm({...internshipForm, name: e.target.value})} 
                        placeholder="John Doe"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="int-email">Email Address</label>
                      <input 
                        type="email" 
                        id="int-email" 
                        required 
                        value={internshipForm.email} 
                        onChange={(e) => setInternshipForm({...internshipForm, email: e.target.value})} 
                        placeholder="john@example.com"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="int-phone">Phone Number</label>
                      <input 
                        type="tel" 
                        id="int-phone" 
                        required 
                        value={internshipForm.phone} 
                        onChange={(e) => setInternshipForm({...internshipForm, phone: e.target.value})} 
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="int-domain">Project Domain</label>
                      <select 
                        id="int-domain" 
                        value={internshipForm.domain} 
                        onChange={(e) => setInternshipForm({...internshipForm, domain: e.target.value})}
                      >
                        <option value="Web Development">Web Development</option>
                        <option value="Python Full Stack">Python Full Stack</option>
                        <option value="Java Full Stack">Java Full Stack</option>
                        <option value="Machine Learning">Machine Learning</option>
                        <option value="Deep Learning">Deep Learning</option>
                        <option value="Artificial Intelligence">Artificial Intelligence</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="int-resume">Resume/Portfolio Link</label>
                    <input 
                      type="url" 
                      id="int-resume" 
                      value={internshipForm.resume_link} 
                      onChange={(e) => setInternshipForm({...internshipForm, resume_link: e.target.value})} 
                      placeholder="https://drive.google.com/... or github.com/..."
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="int-exp">Academic Year / Prior Experience</label>
                    <textarea 
                      id="int-exp" 
                      rows="3" 
                      value={internshipForm.experience} 
                      onChange={(e) => setInternshipForm({...internshipForm, experience: e.target.value})} 
                      placeholder="Briefly state your college details or prior programming projects..."
                    ></textarea>
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Submit Application</button>
                </form>
              </div>

              <div className="info-panel">
                <h3>Internship Benefits</h3>
                
                <div className="info-item">
                  <div className="info-icon">🎖️</div>
                  <div className="info-details">
                    <h4>Industry Certification</h4>
                    <p>Earn an industry-recognized Certificate of Internship detailing your tech stack and completed project architectures.</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">👨‍💻</div>
                  <div className="info-details">
                    <h4>Professional Mentorship</h4>
                    <p>Attend weekly review checkpoints with senior architects, refining clean code practices, testing, and Git workflows.</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">🚀</div>
                  <div className="info-details">
                    <h4>Direct Job Placement</h4>
                    <p>High-performing interns will be directly considered for internal engineering and consulting positions at AVR Solutions.</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 4: JOBS */}
        {activeTab === 'jobs' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>Join AVR Solutions</h2>
              <p style={{ maxWidth: '600px', margin: '1rem auto 0 auto' }}>
                We are looking for creative and analytical minds to join our product and solution delivery teams.
              </p>
            </div>

            <div className="split-layout">
              <div className="form-card">
                <h3 className="form-title">Apply for Open Positions</h3>
                <form onSubmit={handleJobSubmit}>
                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="job-name">Full Name</label>
                      <input 
                        type="text" 
                        id="job-name" 
                        required 
                        value={jobForm.name} 
                        onChange={(e) => setJobForm({...jobForm, name: e.target.value})} 
                        placeholder="Alice Smith"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="job-email">Email Address</label>
                      <input 
                        type="email" 
                        id="job-email" 
                        required 
                        value={jobForm.email} 
                        onChange={(e) => setJobForm({...jobForm, email: e.target.value})} 
                        placeholder="alice@example.com"
                      />
                    </div>
                  </div>

                  <div className="form-row">
                    <div className="form-group">
                      <label htmlFor="job-phone">Phone Number</label>
                      <input 
                        type="tel" 
                        id="job-phone" 
                        required 
                        value={jobForm.phone} 
                        onChange={(e) => setJobForm({...jobForm, phone: e.target.value})} 
                        placeholder="+91 98765 43210"
                      />
                    </div>
                    <div className="form-group">
                      <label htmlFor="job-domain">Role Applied For</label>
                      <select 
                        id="job-domain" 
                        value={jobForm.domain} 
                        onChange={(e) => setJobForm({...jobForm, domain: e.target.value})}
                      >
                        <option value="Python Full Stack Developer">Python Full Stack Developer</option>
                        <option value="Java Full Stack Architect">Java Full Stack Architect</option>
                        <option value="Machine Learning Engineer">Machine Learning Engineer</option>
                        <option value="Deep Learning Researcher">Deep Learning Researcher</option>
                        <option value="AI Solutions Lead">AI Solutions Lead</option>
                        <option value="Frontend Web Engineer">Frontend Web Engineer</option>
                      </select>
                    </div>
                  </div>

                  <div className="form-group">
                    <label htmlFor="job-resume">Resume/LinkedIn Link</label>
                    <input 
                      type="url" 
                      id="job-resume" 
                      value={jobForm.resume_link} 
                      onChange={(e) => setJobForm({...jobForm, resume_link: e.target.value})} 
                      placeholder="https://linkedin.com/in/... or drive.google.com/..."
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="job-exp">Professional Experience & Skills</label>
                    <textarea 
                      id="job-exp" 
                      rows="3" 
                      value={jobForm.experience} 
                      onChange={(e) => setJobForm({...jobForm, experience: e.target.value})} 
                      placeholder="Detail your prior work experience, major technology stacks, and achievements..."
                    ></textarea>
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Submit Application</button>
                </form>
              </div>

              <div className="info-panel">
                <h3>Our Culture & Growth</h3>
                <div className="card" style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.02)' }}>
                  <h4 style={{ marginBottom: '0.5rem', color: 'var(--color-purple)' }}>Global Remote & Hybrid Openings</h4>
                  <p style={{ fontSize: '0.9rem' }}>We operate with dynamic setups providing high autonomy, premium medical coverage, and flexible schedules.</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.02)' }}>
                  <h4 style={{ marginBottom: '0.5rem', color: 'var(--color-blue)' }}>Continuous Learning Budget</h4>
                  <p style={{ fontSize: '0.9rem' }}>Annual education allowance for research publications, cloud certificates (AWS, GCP, Azure), and developer conferences.</p>
                </div>
                <div className="card" style={{ padding: '1.5rem', background: 'rgba(255, 255, 255, 0.02)' }}>
                  <h4 style={{ marginBottom: '0.5rem', color: 'var(--color-teal)' }}>Modern Hardware Allowance</h4>
                  <p style={{ fontSize: '0.9rem' }}>Standard-issue high-grade equipment including workstation setups, GPU processing clusters, and modern tech accessories.</p>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 5: CONTACT */}
        {activeTab === 'contact' && (
          <div>
            <div style={{ textAlign: 'center', marginBottom: '3rem' }}>
              <h2>Get in Touch</h2>
              <p style={{ maxWidth: '600px', margin: '1rem auto 0 auto' }}>
                Have inquiries about projects, staffing, or academic partnerships? Drop us a line.
              </p>
            </div>

            <div className="split-layout">
              <div className="form-card">
                <h3 className="form-title">Send a Message</h3>
                <form onSubmit={handleContactSubmit}>
                  <div className="form-group">
                    <label htmlFor="con-name">Full Name</label>
                    <input 
                      type="text" 
                      id="con-name" 
                      required 
                      value={contactForm.name} 
                      onChange={(e) => setContactForm({...contactForm, name: e.target.value})} 
                      placeholder="Jane Doe"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="con-email">Email Address</label>
                    <input 
                      type="email" 
                      id="con-email" 
                      required 
                      value={contactForm.email} 
                      onChange={(e) => setContactForm({...contactForm, email: e.target.value})} 
                      placeholder="jane@example.com"
                    />
                  </div>

                  <div className="form-group">
                    <label htmlFor="con-msg">Message</label>
                    <textarea 
                      id="con-msg" 
                      required 
                      rows="4" 
                      value={contactForm.message} 
                      onChange={(e) => setContactForm({...contactForm, message: e.target.value})} 
                      placeholder="Explain your queries or request details here..."
                    ></textarea>
                  </div>

                  <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Send Message</button>
                </form>
              </div>

              <div className="info-panel" style={{ paddingLeft: '1rem' }}>
                <h3>Corporate Info</h3>
                <p>Reach out directly or visit our research workspace.</p>
                
                <div className="info-item" style={{ marginTop: '1.5rem' }}>
                  <div className="info-icon">{icons.location}</div>
                  <div className="info-details">
                    <h4>Location</h4>
                    <p>AVR Solutions Tech Park, Phase II, Software Cluster, Bangalore, India</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">{icons.email}</div>
                  <div className="info-details">
                    <h4>Email Address</h4>
                    <p>careers@avrsolutions.com<br />inquiries@avrsolutions.com</p>
                  </div>
                </div>

                <div className="info-item">
                  <div className="info-icon">{icons.phone}</div>
                  <div className="info-details">
                    <h4>Phone Helpline</h4>
                    <p>+91 (080) 4567 8900<br />+91 99999 88888</p>
                  </div>
                </div>
              </div>
            </div>
          </div>
        )}

        {/* Tab 6: DATABASE MONITOR (ADMIN PANEL) */}
        {activeTab === 'admin' && (
          <div>
            {!isAdminUnlocked ? (
              <div className="form-card" style={{ maxWidth: '450px', margin: '4rem auto', textAlign: 'center' }}>
                <h3 className="form-title" style={{ marginBottom: '0.5rem' }}>Database Dashboard Access</h3>
                <p style={{ fontSize: '0.9rem', color: 'var(--text-secondary)', marginBottom: '2rem' }}>
                  Please authenticate to view the backend SQLite tables directly in the browser.
                </p>
                <form onSubmit={(e) => {
                  e.preventDefault();
                  // Simple developer passcode bypass
                  if (adminPassword === 'AVR' || adminPassword === 'dev') {
                    setIsAdminUnlocked(true);
                    showToast('Access Granted! Fetching backend records.');
                  } else {
                    showToast('Invalid key! Use passcode: AVR', 'error');
                  }
                }}>
                  <div className="form-group" style={{ textAlign: 'left' }}>
                    <label htmlFor="admin-pass">Access Code</label>
                    <input 
                      type="password" 
                      id="admin-pass" 
                      required 
                      value={adminPassword}
                      onChange={(e) => setAdminPassword(e.target.value)}
                      placeholder="••••••••"
                      style={{ textAlign: 'center', letterSpacing: '0.1em' }}
                    />
                  </div>
                  <button type="submit" className="btn-primary" style={{ width: '100%', marginTop: '1rem' }}>Unlock Tables</button>
                </form>
              </div>
            ) : (
              <div>
                <div className="admin-header">
                  <div>
                    <h2>SQLite Database Inspector</h2>
                    <p style={{ fontSize: '0.9rem', marginTop: '0.25rem' }}>
                      Connected to database: <code style={{ color: 'var(--color-teal)' }}>avr_database.sqlite</code>
                    </p>
                  </div>
                  <div style={{ display: 'flex', gap: '1rem', alignItems: 'center' }}>
                    <input 
                      type="text" 
                      placeholder="Search record..."
                      value={searchQuery}
                      onChange={(e) => setSearchQuery(e.target.value)}
                      style={{ width: '220px', padding: '0.5rem 0.75rem', fontSize: '0.85rem' }}
                    />
                    <button className="btn-secondary" style={{ padding: '0.5rem 1rem', display: 'flex', alignItems: 'center', gap: '0.5rem', fontSize: '0.85rem' }} onClick={fetchAdminData}>
                      {icons.refresh} Refresh
                    </button>
                  </div>
                </div>

                 <div className="admin-tabs">
                  <button className={`admin-tab-btn ${adminTab === 'internships' ? 'active' : ''}`} onClick={() => setAdminTab('internships')}>
                    Internships ({adminData.internships.length})
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'jobs' ? 'active' : ''}`} onClick={() => setAdminTab('jobs')}>
                    Jobs ({adminData.jobs.length})
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'contacts' ? 'active' : ''}`} onClick={() => setAdminTab('contacts')}>
                    Contact Inquiries ({adminData.contacts.length})
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'callbacks' ? 'active' : ''}`} onClick={() => setAdminTab('callbacks')}>
                    Callback Requests ({adminData.callbacks ? adminData.callbacks.length : 0})
                  </button>
                  <button className={`admin-tab-btn ${adminTab === 'chats' ? 'active' : ''}`} onClick={() => setAdminTab('chats')}>
                    Chat Logs ({adminData.chats ? adminData.chats.length : 0})
                  </button>
                </div>

                <div className="admin-table-container">
                  {getFilteredData().length === 0 ? (
                    <div className="empty-state">
                      <div className="empty-state-icon">📂</div>
                      <p>No records found in table.</p>
                      <p style={{ fontSize: '0.8rem', marginTop: '0.5rem' }}>Submit forms or interact with the chatbot to populate database.</p>
                    </div>
                  ) : (
                    <div style={{ overflowX: 'auto' }}>
                      <table>
                        <thead>
                          {adminTab === 'internships' && (
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Phone</th>
                              <th>Domain</th>
                              <th>Resume Link</th>
                              <th>Applied Date</th>
                              <th>Actions</th>
                            </tr>
                          )}
                          {adminTab === 'jobs' && (
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Phone</th>
                              <th>Role</th>
                              <th>Resume/Profile</th>
                              <th>Applied Date</th>
                              <th>Actions</th>
                            </tr>
                          )}
                          {adminTab === 'contacts' && (
                            <tr>
                              <th>ID</th>
                              <th>Name</th>
                              <th>Email</th>
                              <th>Message</th>
                              <th>Created Date</th>
                              <th>Actions</th>
                            </tr>
                          )}
                          {adminTab === 'callbacks' && (
                            <tr>
                              <th>ID</th>
                              <th>Phone Number</th>
                              <th>Requested Date</th>
                              <th>Actions</th>
                            </tr>
                          )}
                          {adminTab === 'chats' && (
                            <tr>
                              <th>ID</th>
                              <th>Session ID</th>
                              <th>Sender</th>
                              <th>Message</th>
                              <th>Timestamp</th>
                              <th>Actions</th>
                            </tr>
                          )}
                        </thead>
                        <tbody>
                          {getFilteredData().map((row) => (
                            <tr key={row.id}>
                              <td><strong>{row.id}</strong></td>
                              {adminTab !== 'callbacks' && adminTab !== 'chats' && (
                                <>
                                  <td>{row.name}</td>
                                  <td>{row.email}</td>
                                </>
                              )}
                              
                              {/* Internships Column Content */}
                              {adminTab === 'internships' && (
                                  <>
                                    <td>{row.phone}</td>
                                    <td><span className="badge badge-purple">{row.domain}</span></td>
                                    <td>
                                      {row.resume_link ? (
                                        <a href={row.resume_link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-blue)', textDecoration: 'none' }}>
                                          View Resume
                                        </a>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)' }}>None</span>
                                      )}
                                    </td>
                                    <td><small>{new Date(row.applied_at).toLocaleString()}</small></td>
                                  </>
                              )}

                              {/* Jobs Column Content */}
                              {adminTab === 'jobs' && (
                                  <>
                                    <td>{row.phone}</td>
                                    <td><span className="badge badge-blue">{row.domain}</span></td>
                                    <td>
                                      {row.resume_link ? (
                                        <a href={row.resume_link} target="_blank" rel="noopener noreferrer" style={{ color: 'var(--color-blue)', textDecoration: 'none' }}>
                                          View Resume
                                        </a>
                                      ) : (
                                        <span style={{ color: 'var(--text-muted)' }}>None</span>
                                      )}
                                    </td>
                                    <td><small>{new Date(row.applied_at).toLocaleString()}</small></td>
                                  </>
                              )}

                              {/* Contacts Column Content */}
                              {adminTab === 'contacts' && (
                                  <>
                                    <td style={{ maxWidth: '300px', wordBreak: 'break-word' }}>{row.message}</td>
                                    <td><small>{new Date(row.created_at).toLocaleString()}</small></td>
                                  </>
                              )}

                              {/* Callbacks Column Content */}
                              {adminTab === 'callbacks' && (
                                  <>
                                    <td><strong style={{ color: 'var(--color-teal)' }}>{row.phone}</strong></td>
                                    <td><small>{new Date(row.created_at).toLocaleString()}</small></td>
                                  </>
                              )}

                              {/* Chats Column Content */}
                              {adminTab === 'chats' && (
                                  <>
                                    <td><small style={{ color: 'var(--text-muted)' }}>{row.session_id}</small></td>
                                    <td>
                                      <span className={`badge ${row.sender === 'user' ? 'badge-blue' : 'badge-purple'}`} style={{ textTransform: 'uppercase', fontSize: '0.75rem' }}>
                                        {row.sender}
                                      </span>
                                    </td>
                                    <td style={{ maxWidth: '400px', wordBreak: 'break-word' }}>{row.message}</td>
                                    <td><small>{new Date(row.created_at).toLocaleString()}</small></td>
                                  </>
                              )}

                              <td>
                                <button className="action-btn-danger" onClick={() => handleDeleteRecord(adminTab, row.id)}>
                                  {icons.trash} Del
                                </button>
                              </td>
                            </tr>
                          ))}
                        </tbody>
                      </table>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>
        )}
      </main>

      {/* Footer */}
      <footer style={{ padding: '5rem 2rem 3rem 2rem' }}>
        <div className="footer-grid" style={{
          display: 'grid',
          gridTemplateColumns: 'repeat(auto-fit, minmax(220px, 1fr))',
          gap: '3rem',
          maxWidth: '1200px',
          margin: '0 auto',
          textAlign: 'left'
        }}>
          {/* Column 1: Brand Info & Call Back */}
          <div style={{ display: 'flex', flexDirection: 'column', gap: '1.5rem' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
              <img 
                src="/avr_logo.jpg" 
                alt="AVR Logo" 
                style={{
                  width: '36px',
                  height: '36px',
                  borderRadius: '50%',
                  border: '1px solid var(--border-color)',
                  objectFit: 'cover'
                }} 
              />
              <div className="logo-text" style={{ fontSize: '1.4rem' }}>
                AVR<span className="logo-highlight">SOLUTIONS</span>
              </div>
            </div>
            <p style={{ fontSize: '0.9rem', lineHeight: '1.6', color: 'var(--text-secondary)' }}>
              Delivering industry-grade software architectures, machine learning incubation models, and custom enterprise programming frameworks. Established in 2026, Hyderabad.
            </p>
            
            {/* Request Call Back Form */}
            <form onSubmit={handleCallbackSubmit} style={{ display: 'flex', flexDirection: 'column', gap: '0.5rem', marginTop: '0.5rem' }}>
              <label htmlFor="foot-phone" style={{ fontSize: '0.85rem', fontWeight: '600', color: 'var(--text-primary)' }}>Request a Call Back</label>
              <div style={{ display: 'flex', gap: '0.5rem' }}>
                <input 
                  type="tel" 
                  id="foot-phone" 
                  required
                  placeholder="Enter phone number" 
                  value={callbackPhone}
                  onChange={(e) => setCallbackPhone(e.target.value)}
                  style={{
                    flex: 1,
                    padding: '0.5rem 0.75rem',
                    fontSize: '0.85rem',
                    borderRadius: '6px',
                    border: '1px solid var(--border-color)',
                    background: 'rgba(255, 255, 255, 0.02)',
                    color: 'var(--text-primary)'
                  }}
                />
                <button 
                  type="submit" 
                  className="btn-primary" 
                  style={{
                    padding: '0.5rem 1rem',
                    fontSize: '0.85rem',
                    borderRadius: '6px',
                    boxShadow: 'none'
                  }}
                >
                  Request
                </button>
              </div>
            </form>
            
            {/* Social Icons */}
            <div style={{ display: 'flex', gap: '0.75rem', marginTop: '0.5rem' }}>
              <a href="https://chat.whatsapp.com/DhZufZB1KCiJtxuBrSw7XN?s=cl&p=a&ilr=4" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="WhatsApp" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 11.5a8.38 8.38 0 0 1-.9 3.8 8.5 8.5 0 0 1-7.6 4.7 8.38 8.38 0 0 1-3.8-.9L3 21l1.9-5.7a8.38 8.38 0 0 1-.9-3.8 8.5 8.5 0 0 1 4.7-7.6 8.38 8.38 0 0 1 3.8-.9h.5a8.48 8.48 0 0 1 8 8v.5z"></path></svg>
              </a>
              <a href="https://www.instagram.com/avr_solutions012?igsh=MjlzZHFyZW1yeXJo" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="Instagram" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><rect x="2" y="2" width="20" height="20" rx="5" ry="5"></rect><path d="M16 11.37A4 4 0 1 1 12.63 8 4 4 0 0 1 16 11.37z"></path><line x1="17.5" y1="6.5" x2="17.51" y2="6.5"></line></svg>
              </a>
              <a href="https://www.linkedin.com/in/avr-software-solutions-undefined-b89406421?utm_source=share_via&utm_content=profile&utm_medium=member_android" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="LinkedIn" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M16 8a6 6 0 0 1 6 6v7h-4v-7a2 2 0 0 0-2-2 2 2 0 0 0-2 2v7h-4v-7a6 6 0 0 1 6-6z"></path><rect x="2" y="9" width="4" height="12"></rect><circle cx="4" cy="4" r="2"></circle></svg>
              </a>
              <a href="https://twitter.com/#" target="_blank" rel="noopener noreferrer" className="social-icon-link" title="Twitter / X" style={{ display: 'flex', alignItems: 'center', justifyContent: 'center', width: '36px', height: '36px', borderRadius: '50%', background: 'rgba(255, 255, 255, 0.03)', border: '1px solid var(--border-color)', color: 'var(--text-secondary)', textDecoration: 'none' }}>
                <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M23 3a10.9 10.9 0 0 1-3.14 1.53 4.48 4.48 0 0 0-7.86 3v1A10.66 10.66 0 0 1 3 4s-4 9 5 13a11.64 11.64 0 0 1-7 2c9 5 20 0 20-11.5a4.5 4.5 0 0 0-.08-.83A7.72 7.72 0 0 0 23 3z"></path></svg>
              </a>
            </div>
          </div>

          {/* Column 2: Projects */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>Projects</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('projects')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Java Full Stack Development</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('projects')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Python & Data Science</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('projects')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Machine & Deep Learning</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('projects')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Artificial Intelligence</a>
            </div>
          </div>

          {/* Column 3: Enterprise Services */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>Enterprise Services</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('contact')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Web & App Development</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('contact')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>AI Integration Consultancy</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('contact')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>DevOps & Cloud Architectures</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('contact')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Database Consultancy</a>
            </div>
          </div>

          {/* Column 4: Quick Access */}
          <div>
            <h4 style={{ fontSize: '1.05rem', fontWeight: '700', marginBottom: '1.5rem', fontFamily: 'var(--font-display)', color: 'var(--text-primary)' }}>Quick Access</h4>
            <div style={{ display: 'flex', flexDirection: 'column', gap: '0.75rem' }}>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('home')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Home</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('about')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>About Us</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('team')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Our Team</a>
              <a href="#" className="footer-link-grid" onClick={() => setActiveTab('contact')} style={{ color: 'var(--text-secondary)', textDecoration: 'none', fontSize: '0.9rem' }}>Contact Support</a>
            </div>
          </div>
        </div>

        <div style={{ borderTop: '1px solid var(--border-color)', marginTop: '4rem', paddingTop: '1.5rem', maxWidth: '1200px', margin: '4rem auto 0 auto', textAlign: 'center', fontSize: '0.85rem', color: 'var(--text-muted)' }}>
          © {new Date().getFullYear()} AVR Solutions. All rights reserved.
        </div>
      </footer>

      {/* AI Chatbot Widget */}
      <div className="chatbot-widget" style={{ position: 'fixed', bottom: '2rem', right: '2rem', zIndex: 1000 }}>
        {/* Chat Toggle Button */}
        {!isChatOpen ? (
          <button 
            className="chat-toggle-btn"
            onClick={() => setIsChatOpen(true)}
            style={{
              width: '60px',
              height: '60px',
              borderRadius: '50%',
              background: 'linear-gradient(135deg, var(--color-purple) 0%, var(--color-blue) 100%)',
              border: 'none',
              cursor: 'pointer',
              boxShadow: 'var(--shadow-glow-purple), 0 10px 25px rgba(0, 0, 0, 0.4)',
              display: 'flex',
              alignItems: 'center',
              justifyContent: 'center',
              color: '#fff',
              transition: 'transform 0.3s ease, box-shadow 0.3s ease'
            }}
            title="Chat with AVR Assistant"
          >
            <svg xmlns="http://www.w3.org/2000/svg" width="26" height="26" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round"><path d="M21 15a2 2 0 0 1-2 2H7l-4 4V5a2 2 0 0 1 2-2h14a2 2 0 0 1 2 2z"></path></svg>
          </button>
        ) : (
          /* Chat Window */
          <div 
            className="chat-window fade-in-up" 
            style={{
              width: '360px',
              height: '480px',
              background: 'var(--bg-header)',
              backdropFilter: 'blur(20px)',
              borderRadius: '16px',
              border: '1px solid var(--border-color)',
              boxShadow: '0 12px 40px rgba(0, 0, 0, 0.5)',
              display: 'flex',
              flexDirection: 'column',
              overflow: 'hidden'
            }}
          >
            {/* Chat Header */}
            <div 
              className="chat-header" 
              style={{
                padding: '1rem 1.25rem',
                background: 'linear-gradient(135deg, rgba(139, 92, 246, 0.1) 0%, rgba(59, 130, 246, 0.1) 100%)',
                borderBottom: '1px solid var(--border-color)',
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center'
              }}
            >
              <div style={{ display: 'flex', alignItems: 'center', gap: '0.75rem' }}>
                <div style={{ width: '10px', height: '10px', borderRadius: '50%', background: 'var(--color-teal)', boxShadow: '0 0 8px var(--color-teal)' }}></div>
                <span style={{ fontWeight: '700', fontSize: '0.95rem', color: 'var(--text-primary)' }}>AVR Support Bot</span>
              </div>
              <button 
                onClick={() => setIsChatOpen(false)}
                style={{
                  background: 'transparent',
                  border: 'none',
                  color: 'var(--text-secondary)',
                  cursor: 'pointer',
                  fontSize: '1.25rem',
                  display: 'flex',
                  alignItems: 'center'
                }}
              >
                &times;
              </button>
            </div>

            {/* Chat Messages */}
            <div 
              className="chat-messages-container" 
              style={{
                flex: 1,
                padding: '1.25rem',
                overflowY: 'auto',
                display: 'flex',
                flexDirection: 'column',
                gap: '1rem',
                background: 'rgba(0, 0, 0, 0.05)'
              }}
            >
              {chatMessages.map((msg, i) => (
                <div 
                  key={i} 
                  style={{
                    display: 'flex',
                    flexDirection: 'column',
                    alignItems: msg.sender === 'user' ? 'flex-end' : 'flex-start',
                    maxWidth: '85%',
                    alignSelf: msg.sender === 'user' ? 'flex-end' : 'flex-start'
                  }}
                >
                  <div 
                    style={{
                      padding: '0.75rem 1rem',
                      borderRadius: msg.sender === 'user' ? '12px 12px 2px 12px' : '12px 12px 12px 2px',
                      background: msg.sender === 'user' ? 'var(--color-purple)' : 'rgba(255, 255, 255, 0.04)',
                      border: msg.sender === 'user' ? 'none' : '1px solid var(--border-color)',
                      color: '#fff',
                      fontSize: '0.85rem',
                      lineHeight: '1.5',
                      wordBreak: 'break-word'
                    }}
                  >
                    {msg.message}
                  </div>
                </div>
              ))}
              {isChatTyping && (
                <div style={{ display: 'flex', gap: '0.35rem', alignSelf: 'flex-start', padding: '0.5rem 1rem', background: 'rgba(255, 255, 255, 0.02)', border: '1px solid var(--border-color)', borderRadius: '12px', alignItems: 'center' }}>
                  <div className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)' }}></div>
                  <div className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)', animationDelay: '200ms' }}></div>
                  <div className="dot-blink" style={{ width: '6px', height: '6px', borderRadius: '50%', background: 'var(--text-secondary)', animationDelay: '400ms' }}></div>
                </div>
              )}
              <div ref={chatEndRef} />
            </div>

            {/* Interactive chips */}
            <div 
              style={{
                display: 'flex',
                gap: '0.4rem',
                padding: '0.6rem 1rem',
                overflowX: 'auto',
                borderTop: '1px solid var(--border-color)',
                background: 'rgba(0, 0, 0, 0.02)',
                whiteSpace: 'nowrap'
              }}
            >
              <button className="chat-chip" onClick={() => handleSendChatMessage("Tell me about internships")}>Internships 🎖️</button>
              <button className="chat-chip" onClick={() => handleSendChatMessage("What courses do you offer?")}>Courses 💻</button>
              <button className="chat-chip" onClick={() => handleSendChatMessage("Who are the founders?")}>Leadership 👔</button>
              <button className="chat-chip" onClick={() => handleSendChatMessage("How to contact support?")}>Contact 📞</button>
            </div>

            {/* Chat Input */}
            <form 
              onSubmit={(e) => {
                e.preventDefault();
                handleSendChatMessage();
              }}
              style={{
                display: 'flex',
                borderTop: '1px solid var(--border-color)',
                padding: '0.75rem 1rem',
                gap: '0.5rem',
                background: 'var(--bg-header)'
              }}
            >
              <input 
                type="text" 
                placeholder="Ask assistant anything..." 
                value={chatInput}
                onChange={(e) => setChatInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '0.5rem 0.75rem',
                  borderRadius: '8px',
                  border: '1px solid var(--border-color)',
                  background: 'rgba(255, 255, 255, 0.02)',
                  color: 'var(--text-primary)',
                  fontSize: '0.85rem'
                }}
              />
              <button 
                type="submit" 
                className="btn-primary" 
                style={{
                  padding: '0.5rem 1rem',
                  fontSize: '0.85rem',
                  borderRadius: '8px',
                  boxShadow: 'none'
                }}
              >
                Send
              </button>
            </form>
          </div>
        )}
      </div>
    </>
  );
}

export default App;
