import React, { useState, useEffect } from 'react';
import './App.css';

// Eğer yayındaysak o adresi kullan, yoksa local'i kullan
const API_URL = process.env.REACT_APP_API_URL || "http://localhost:5000/api"; // Backend adresimiz

// --- BÖLÜM 1: GİRİŞ/KAYIT EKRANI ---
function AuthPage({ onLogin, onRegisterUser, onRegisterCompany, errorMessage }) {
  const [mode, setMode] = useState('login'); 
  const [authData, setAuthData] = useState({
    username: "", email: "", password: "", companyName: "", companyInfo: "" 
  });

  const handleChange = (e) => setAuthData({ ...authData, [e.target.name]: e.target.value });

  const handleSubmit = (e) => {
    e.preventDefault();
    if (mode === 'login') {
      if (!authData.email || !authData.password) return alert("E-posta ve şifre giriniz.");
      onLogin(authData.email, authData.password);
    } 
    else if (mode === 'register_user') {
      onRegisterUser(authData); 
    }
    else if (mode === 'register_company') {
      onRegisterCompany(authData);
    }
  };

  return (
    <div className="auth-container">
      <div className="auth-box">
        <h2>
            {mode === 'login' && "Sisteme Giriş"}
            {mode === 'register_user' && "Personel Kaydı"}
            {mode === 'register_company' && "Şirketini Kur"}
        </h2>
        {errorMessage && <div className="error-message">{errorMessage}</div>}

        <form onSubmit={handleSubmit}>
          {mode !== 'login' && (
            <div className="form-group">
                <label>Ad Soyad</label>
                <input type="text" name="username" className="input-field" onChange={handleChange} required />
            </div>
          )}
          <div className="form-group">
            <label>E-posta</label>
            <input type="email" name="email" className="input-field" onChange={handleChange} required />
          </div>
          {mode !== 'login' && (
            <div className="form-group">
                <label>Şirket Adı</label>
                <input type="text" name="companyName" className="input-field" placeholder={mode === 'register_company' ? "Yeni Şirket Adı" : "Çalışılan Şirket"} onChange={handleChange} required />
            </div>
          )}
          <div className="form-group">
            <label>Şifre</label>
            <input type="password" name="password" className="input-field" onChange={handleChange} required />
          </div>
          <button type="submit" className="submit-btn">
            {mode === 'login' ? "Giriş Yap" : "Kaydol"}
          </button>
        </form>

        <div className="auth-links">
            {mode !== 'login' && <p onClick={() => {setMode('login'); setAuthData({...authData, companyName: ''})}}>Zaten hesabın var mı? <b>Giriş Yap</b></p>}
            {mode === 'login' && (
                <>
                    <p onClick={() => setMode('register_user')}>Hesabın yok mu? <b>Personel Ol</b></p>
                    <div className="divider">veya</div>
                    <p onClick={() => setMode('register_company')} style={{color: '#e67e22'}}>Yeni bir <b>Şirket Oluştur</b></p>
                </>
            )}
        </div>
      </div>
    </div>
  );
}

// --- BÖLÜM 2: ANA UYGULAMA ---
function App() {
  const [currentUser, setCurrentUser] = useState(null); 
  const [authError, setAuthError] = useState("");
  
  // Veriler artık veritabanından gelecek
  const [feedbacks, setFeedbacks] = useState([]); 
  const [companyUsers, setCompanyUsers] = useState([]);

  const [activeTab, setActiveTab] = useState('feedbacks'); 
  const [formData, setFormData] = useState({ subject: "", message: "", type: "Genel Görüş" });

  // --- API FONKSİYONLARI ---

  // 1. GİRİŞ YAP
  const handleLogin = async (email, password) => {
    try {
      const res = await fetch(`${API_URL}/login`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email, password })
      });
      const data = await res.json();
      
      if (res.ok) {
        setCurrentUser(data);
        setAuthError("");
        fetchFeedbacks(data.company); // Giriş başarılıysa verileri çek
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Sunucuya bağlanılamadı!");
    }
  };

  // 2. KAYIT OL (PERSONEL)
  const handleRegisterUser = async (userData) => {
    try {
      const res = await fetch(`${API_URL}/register-user`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json();
      
      if (res.ok) {
        setCurrentUser(data);
        fetchFeedbacks(data.company);
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Kayıt başarısız.");
    }
  };

  // 3. KAYIT OL (ŞİRKET)
  const handleRegisterCompany = async (userData) => {
    try {
      const res = await fetch(`${API_URL}/register-company`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(userData)
      });
      const data = await res.json();

      if (res.ok) {
        setCurrentUser(data);
        fetchFeedbacks(data.company);
      } else {
        setAuthError(data.error);
      }
    } catch (err) {
      setAuthError("Şirket oluşturulamadı.");
    }
  };

  // 4. VERİLERİ GETİR (GET)
  const fetchFeedbacks = async (companyName) => {
    const res = await fetch(`${API_URL}/feedbacks?company=${companyName}`);
    const data = await res.json();
    setFeedbacks(data);
  };

  const fetchUsers = async () => {
    if (!currentUser) return;
    const res = await fetch(`${API_URL}/users?company=${currentUser.company}`);
    const data = await res.json();
    setCompanyUsers(data);
  };

  // 5. YENİ TALEP GÖNDER (POST)
  const handleSubmit = async (e) => {
    e.preventDefault();
    if (!formData.subject || !formData.message) return;

    const newFeedback = {
      company: currentUser.company,
      owner: currentUser.username,
      subject: formData.subject,
      message: formData.message,
      type: formData.type
    };

    await fetch(`${API_URL}/feedbacks`, {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(newFeedback)
    });

    setFormData({ subject: "", message: "", type: "Genel Görüş" });
    fetchFeedbacks(currentUser.company); // Listeyi güncelle
  };

  // 6. TALEP SİL (DELETE)
  const handleDeleteFeedback = async (id) => {
    if (window.confirm("Silmek istediğine emin misin?")) {
        await fetch(`${API_URL}/feedbacks/${id}`, { method: "DELETE" });
        fetchFeedbacks(currentUser.company);
    }
  };

  // 7. PERSONEL SİL (DELETE - Sadece Admin)
  const handleDeleteUser = async (id) => {
    if (window.confirm("Personeli çıkarmak istediğine emin misin?")) {
        await fetch(`${API_URL}/users/${id}`, { method: "DELETE" });
        fetchUsers(); // Listeyi güncelle
    }
  };

  // Sekme değişince (Admin paneli için) verileri tazele
  useEffect(() => {
    if (activeTab === 'users' && currentUser?.role === 'admin') {
        fetchUsers();
    }
  }, [activeTab, currentUser]);


  // --- EKRAN YÖNETİMİ ---
  if (!currentUser) {
    return <AuthPage onLogin={handleLogin} onRegisterUser={handleRegisterUser} onRegisterCompany={handleRegisterCompany} errorMessage={authError} />;
  }

  return (
    <div style={{backgroundColor: '#f4f7f6', minHeight: '100vh'}}>
      <div className="top-bar">
        <div className="user-info">
          <span className="company-badge">{currentUser.company}</span>
          <span style={{marginLeft: '15px'}}>
             {currentUser.username} 
             {currentUser.role === 'admin' && <span className="role-badge">YÖNETİCİ</span>}
          </span>
        </div>
        <button onClick={() => setCurrentUser(null)} className="logout-btn">Çıkış</button>
      </div>

      {currentUser.role === 'admin' && (
          <div className="nav-tabs">
              <button className={activeTab === 'feedbacks' ? 'active-tab' : ''} onClick={() => setActiveTab('feedbacks')}>Talepler / Pano</button>
              <button className={activeTab === 'users' ? 'active-tab' : ''} onClick={() => setActiveTab('users')}>Personel Yönetimi</button>
          </div>
      )}

      <div className="app-container">
        {activeTab === 'users' && currentUser.role === 'admin' ? (
            <div className="full-width-panel">
                <h2>{currentUser.company} - Personel Listesi</h2>
                <table className="user-table">
                    <thead><tr><th>Ad Soyad</th><th>E-posta</th><th>Rol</th><th>İşlem</th></tr></thead>
                    <tbody>
                        {companyUsers.map(user => (
                            <tr key={user._id}> {/* MongoDB 'id' değil '_id' kullanır */}
                                <td>{user.username}</td>
                                <td>{user.email}</td>
                                <td>{user.role === 'admin' ? <span className="role-badge">Admin</span> : 'Personel'}</td>
                                <td>{user.role !== 'admin' && (<button className="btn-action btn-delete" onClick={() => handleDeleteUser(user._id)}>Çıkar</button>)}</td>
                            </tr>
                        ))}
                    </tbody>
                </table>
            </div>
        ) : (
            <>
                <div className="left-panel">
                <h2 style={{color: '#6c5ce7'}}>Yeni Talep / Bildirim</h2>
                <form onSubmit={handleSubmit}>
                    <div className="form-group">
                        <label>Tür</label>
                        <select name="type" className="input-field" value={formData.type} onChange={e => setFormData({...formData, type: e.target.value})}>
                            <option>Genel Görüş</option>
                            <option>Malzeme İhtiyacı</option>
                            <option>Teknik Sorun</option>
                        </select>
                    </div>
                    <div className="form-group">
                        <label>Konu</label>
                        <input type="text" className="input-field" value={formData.subject} onChange={e => setFormData({...formData, subject: e.target.value})} />
                    </div>
                    <div className="form-group">
                        <label>Mesaj</label>
                        <textarea className="textarea-field" value={formData.message} onChange={e => setFormData({...formData, message: e.target.value})} />
                    </div>
                    <button type="submit" className="submit-btn">Gönder</button>
                </form>
                </div>

                <div className="right-panel">
                <div className="list-header">
                    <h2>Şirket Panosu</h2>
                    <span>{feedbacks.length} Kayıt</span>
                </div>
                <div className="product-grid">
                    {feedbacks.map(item => (
                        <div key={item._id} className="product-card" style={{borderLeftColor: item.type === 'Malzeme İhtiyacı' ? '#e74c3c' : '#6c5ce7'}}>
                            <div className="card-header-row">
                                <h3 className="card-title">{item.subject}</h3>
                                <span className="card-date">{new Date(item.createdAt).toLocaleString('tr-TR')}</span>
                            </div>
                            <div style={{marginBottom:10}}>
                                <span className={`badge ${item.type === 'Malzeme İhtiyacı' ? 'badge-urgent' : 'badge-normal'}`}>{item.type}</span>
                                <span style={{fontSize: 11, marginLeft: 10, color: '#999'}}></span>
                            </div>
                            <p className="card-desc">{item.message}</p>
                            {(currentUser.role === 'admin' || currentUser.username === item.owner) && (
                                <div className="card-actions">
                                    <button className="btn-action btn-delete" onClick={() => handleDeleteFeedback(item._id)}>Sil</button>
                                </div>
                            )}
                        </div>
                    ))}
                </div>
                </div>
            </>
        )}
      </div>
    </div>
  );
}

export default App;