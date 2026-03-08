import React, { useState, useEffect } from 'react';
import { createClient } from '@supabase/supabase-js';

const supabase = createClient(
  'https://llzzfmkrwqprjmhxnnik.supabase.co', 
  'eyJhbGciOiJIUzI1NiIsInR5cCI6IkpXVCJ9.eyJpc3MiOiJzdXBhYmFzZSIsInJlZiI6ImxsenpmbWtyd3FwcmptaHhubmlrIiwicm9sZSI6ImFub24iLCJpYXQiOjE3NzEyMjA0MTIsImV4cCI6MjA4Njc5NjQxMn0.aaritPJ17PxuEUEDwULg6IDwf903LrfMay9GKxMSD5U'
);

const AchievementApp = () => {
  const [user, setUser] = useState(null); 
  const [profile, setProfile] = useState({ full_name: '', university: '' });
  const [isDarkMode, setIsDarkMode] = useState(true);
  const [isLogin, setIsLogin] = useState(true);
  const [email, setEmail] = useState('');
  const [password, setPassword] = useState('');
  const [achievements, setAchievements] = useState([]);
  const [formData, setFormData] = useState({ title: '', desc: '', category: 'General', image: '' });

  const quotes = [
    "Champions keep playing until they get it right. 🏆",
    "Your potential is endless. Go do what you were created to do. ✨",
    "Success is a series of small wins. 🚀",
    "Focus on the step, not the mountain. 🔥"
  ];

  // Theme configuration
  const theme = {
    bg: isDarkMode ? '#0f172a' : '#f0f9ff',
    gradient: isDarkMode 
      ? 'radial-gradient(circle at top left, #1e293b, #0f172a)' 
      : 'radial-gradient(circle at top left, #e0f2fe, #f0f9ff)',
    card: isDarkMode ? 'rgba(30, 41, 59, 0.7)' : 'rgba(255, 255, 255, 0.8)',
    text: isDarkMode ? '#f8fafc' : '#1e293b',
    border: isDarkMode ? 'rgba(255,255,255,0.1)' : 'rgba(0,0,0,0.05)',
    accent: '#38bdf8'
  };

  useEffect(() => {
    supabase.auth.getSession().then(({ data: { session } }) => {
      setUser(session?.user ?? null);
    });
    const { data: { subscription } } = supabase.auth.onAuthStateChange((_event, session) => {
      setUser(session?.user ?? null);
    });
    return () => subscription.unsubscribe();
  }, []);

  useEffect(() => {
    if (user) {
      fetchAchievements();
      fetchProfile();
    }
  }, [user]);

  const fetchProfile = async () => {
    const { data } = await supabase.from('profiles').select('*').eq('id', user.id).single();
    if (data) setProfile(data);
  };

  const updateProfile = async () => {
    const { error } = await supabase.from('profiles').upsert({ 
      id: user.id, 
      full_name: profile.full_name, 
      university: profile.university 
    });
    if (!error) alert("Profile Secured! 🎖️");
  };

  const fetchAchievements = async () => {
    const { data, error } = await supabase.from('achievements').select('*').eq('user_id', user.id).order('created_at', { ascending: false });
    if (!error) setAchievements(data);
  };

  const handleAuth = async (e) => {
    e.preventDefault();
    if (isLogin) {
      const { error } = await supabase.auth.signInWithPassword({ email, password });
      if (error) alert(error.message);
    } else {
      const { data, error } = await supabase.auth.signUp({ email, password });
      if (error) alert(error.message);
      else if (data.user) {
         await supabase.from('profiles').insert([{ id: data.user.id, full_name: '', university: '' }]);
         alert("Welcome to the Vault! Login to start.");
         setIsLogin(true);
      }
    }
  };

  const handleLogout = async () => { await supabase.auth.signOut(); setUser(null); };

  const handleImage = (e) => {
    const file = e.target.files[0];
    const reader = new FileReader();
    reader.onloadend = () => setFormData({ ...formData, image: reader.result });
    if (file) reader.readAsDataURL(file);
  };

  const addWin = async (e) => {
    e.preventDefault();
    if (!formData.image || !formData.title) return alert("Your win needs a title and a photo!");
    const pointsMap = { Academic: 50, Sports: 40, Work: 60, General: 10 };
    const xpValue = pointsMap[formData.category] || 10;

    const { data, error } = await supabase.from('achievements').insert([{ 
      title: formData.title, description: formData.desc, category: formData.category, 
      image: formData.image, user_id: user.id, xp: xpValue, date: new Date().toLocaleDateString() 
    }]).select();

    if (!error) {
      setAchievements([data[0], ...achievements]);
      setFormData({ title: '', desc: '', category: 'General', image: '' });
    }
  };

  const totalXP = achievements.reduce((sum, item) => sum + (item.xp || 0), 0);

  // Authentication Screen
  if (!user) {
    return (
      <div style={{...styles.authWrapper, background: theme.gradient}}>
         <button onClick={() => setIsDarkMode(!isDarkMode)} style={styles.themeFloat}>
            {isDarkMode ? '☀️ Light' : '🌙 Dark'}
          </button>
        <div style={{...styles.authCard, background: theme.card, borderColor: theme.border, color: theme.text}}>
          <h1 style={{marginBottom: '10px'}}>{isLogin ? "Welcome Back" : "Join the Elite"}</h1>
          <p style={{opacity: 0.7, marginBottom: '20px'}}>Your personal achievement vault awaits.</p>
          <input style={styles.input} type="email" placeholder="Email" onChange={e => setEmail(e.target.value)} />
          <input style={styles.input} type="password" placeholder="Password" onChange={e => setPassword(e.target.value)} />
          <button style={styles.primaryBtn} onClick={handleAuth}>{isLogin ? "Unlock Vault" : "Register Account"}</button>
          <p style={{cursor:'pointer', color: theme.accent, marginTop: '20px', fontWeight: 'bold'}} onClick={() => setIsLogin(!isLogin)}>
            {isLogin ? "New user? Create an account" : "Existing user? Sign in"}
          </p>
        </div>
      </div>
    );
  }

  return (
    <div style={{background: theme.gradient, color: theme.text, minHeight: '100vh', transition: '0.3s'}}>
      {/* MOVING QUOTE BAR */}
      <div style={{...styles.marqueeContainer, background: isDarkMode ? theme.accent : '#0ea5e9'}}>
        <div className="marquee">{quotes.join("  •  ")} &nbsp;&nbsp; {quotes.join("  •  ")}</div>
      </div>

      <nav style={{...styles.navbar, background: theme.card, backdropFilter: 'blur(10px)', borderBottom: `1px solid ${theme.border}`}}>
        <h2 style={{letterSpacing: '2px', fontWeight: '900'}}>VAULT.IO</h2>
        <div style={{display:'flex', gap: '15px', alignItems:'center'}}>
          <button onClick={() => setIsDarkMode(!isDarkMode)} style={styles.themeBtn}>{isDarkMode ? '☀️' : '🌙'}</button>
          <div style={styles.xpBadge}>⚡ {totalXP} XP</div>
          <button onClick={handleLogout} style={styles.logoutBtn}>Logout</button>
        </div>
      </nav>

      <div style={styles.mainContainer}>
        {/* WELCOME MESSAGE */}
        <header style={{textAlign: 'center', padding: '40px 0'}}>
            <h1 style={{fontSize: '2.5rem', marginBottom: '5px'}}>
                {profile.full_name ? `Welcome back, ${profile.full_name}! 👋` : `Hello, Hero! 👋`}
            </h1>
            <p style={{opacity: 0.7}}>Logged in as {user.email}</p>
        </header>

        {/* PROFILE SECTION */}
        <section style={{...styles.section, background: theme.card, borderColor: theme.border}}>
          <h3 style={{marginBottom: '15px'}}>User Profile</h3>
          <div style={styles.profileGrid}>
            <input style={styles.input} placeholder="Display Name" value={profile.full_name} onChange={e => setProfile({...profile, full_name: e.target.value})} />
            <input style={styles.input} placeholder="University Name" value={profile.university} onChange={e => setProfile({...profile, university: e.target.value})} />
            <button style={styles.saveBtn} onClick={updateProfile}>Save Details</button>
          </div>
        </section>

        {/* ADD WIN FORM */}
        <section style={{...styles.section, background: theme.card, borderColor: theme.border}}>
          <h3 style={{marginBottom: '15px'}}>Log a New Victory</h3>
          <form onSubmit={addWin} style={styles.formGrid}>
            <input style={styles.input} placeholder="What did you achieve?" value={formData.title} onChange={e => setFormData({...formData, title: e.target.value})} />
            <select style={styles.input} value={formData.category} onChange={e => setFormData({...formData, category: e.target.value})}>
              <option value="General">General (+10 XP)</option>
              <option value="Academic">Academic (+50 XP)</option>
              <option value="Sports">Sports (+40 XP)</option>
              <option value="Work">Work (+60 XP)</option>
            </select>
            <textarea style={{...styles.input, gridColumn: 'span 2', height: '80px'}} placeholder="Add some details about your success..." value={formData.desc} onChange={e => setFormData({...formData, desc: e.target.value})} />
            <div style={{gridColumn: 'span 2', display:'flex', justifyContent:'space-between', alignItems:'center'}}>
                <input type="file" onChange={handleImage} style={{fontSize: '12px'}} />
                <button style={styles.primaryBtn}>Capture Win</button>
            </div>
          </form>
        </section>

        {/* ACHIEVEMENT GALLERY */}
        <div style={styles.grid}>
          {achievements.map(item => (
            <div key={item.id} className="vault-card" style={{...styles.card, background: theme.card, borderColor: theme.border}}>
              <img src={item.image} style={styles.cardImg} alt="" />
              <div style={styles.cardContent}>
                <div style={{display:'flex', justifyContent:'space-between', marginBottom: '10px'}}>
                   <span style={{...styles.catTag, background: isDarkMode ? '#0ea5e9' : '#0284c7'}}>{item.category}</span>
                   <span style={styles.xpText}>+{item.xp} XP</span>
                </div>
                <h4 style={{fontSize: '1.2rem', marginBottom: '5px'}}>{item.title}</h4>
                <p style={{fontSize: '0.9rem', opacity: 0.8, lineHeight: '1.4'}}>{item.description}</p>
                <p style={{fontSize: '0.7rem', marginTop: '15px', opacity: 0.5}}>{item.date}</p>
              </div>
            </div>
          ))}
        </div>
      </div>

      <style>{`
        @keyframes scroll { 0% { transform: translateX(0); } 100% { transform: translateX(-50%); } }
        .marquee { display: inline-block; white-space: nowrap; animation: scroll 25s linear infinite; font-weight: 800; padding: 12px 0; text-transform: uppercase; letter-spacing: 1px; }
        .vault-card { transition: transform 0.3s ease; border-radius: 20px; border: 1px solid; overflow: hidden; }
        .vault-card:hover { transform: translateY(-8px); box-shadow: 0 20px 25px -5px rgba(0, 0, 0, 0.2); }
      `}</style>
    </div>
  );
};

const styles = {
  marqueeContainer: { overflow: 'hidden', color: '#fff', fontSize: '13px' },
  mainContainer: { maxWidth: '1100px', margin: '0 auto', padding: '0 20px 40px 20px' },
  section: { padding: '25px', borderRadius: '24px', border: '1px solid', marginBottom: '30px', backdropFilter: 'blur(12px)' },
  profileGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr 180px', gap: '15px' },
  formGrid: { display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' },
  input: { padding: '14px', borderRadius: '12px', border: '1px solid rgba(0,0,0,0.1)', background: 'rgba(255,255,255,0.05)', color: 'inherit', width: '100%', outline: 'none' },
  primaryBtn: { background: '#38bdf8', color: '#fff', border: 'none', padding: '12px 24px', borderRadius: '12px', fontWeight: 'bold', cursor: 'pointer', transition: '0.2s' },
  saveBtn: { background: '#10b981', color: 'white', border: 'none', borderRadius: '12px', cursor: 'pointer', fontWeight: 'bold' },
  grid: { display: 'grid', gridTemplateColumns: 'repeat(auto-fill, minmax(300px, 1fr))', gap: '25px' },
  cardImg: { width: '100%', height: '200px', objectFit: 'cover' },
  cardContent: { padding: '20px' },
  catTag: { padding: '4px 12px', borderRadius: '20px', fontSize: '11px', color: '#fff', fontWeight: 'bold' },
  xpText: { color: '#fbbf24', fontWeight: '900', fontSize: '1.1rem' },
  xpBadge: { background: '#fbbf24', color: '#000', padding: '6px 18px', borderRadius: '30px', fontWeight: '900', boxShadow: '0 4px 10px rgba(251, 191, 36, 0.3)' },
  navbar: { display: 'flex', justifyContent: 'space-between', padding: '15px 50px', alignItems: 'center', sticky: 'top', zIndex: 100 },
  themeBtn: { background: 'none', border: 'none', fontSize: '1.5rem', cursor: 'pointer' },
  themeFloat: { position: 'fixed', top: '20px', right: '20px', background: 'rgba(255,255,255,0.1)', border: '1px solid rgba(255,255,255,0.2)', color: 'inherit', padding: '10px 15px', borderRadius: '20px', cursor: 'pointer', backdropFilter: 'blur(5px)' },
  logoutBtn: { background: 'rgba(239, 68, 68, 0.1)', border: '1px solid #ef4444', color: '#ef4444', padding: '6px 16px', borderRadius: '10px', cursor: 'pointer', fontWeight: 'bold' },
  authWrapper: { height: '100vh', display: 'flex', justifyContent: 'center', alignItems: 'center', transition: '0.3s' },
  authCard: { padding: '50px', borderRadius: '32px', border: '1px solid', width: '400px', textAlign: 'center', backdropFilter: 'blur(20px)', boxShadow: '0 25px 50px -12px rgba(0, 0, 0, 0.25)' }
};

export default AchievementApp;