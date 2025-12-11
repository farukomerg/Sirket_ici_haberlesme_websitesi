const express = require('express');
const mongoose = require('mongoose');
const cors = require('cors');

const app = express();

// --- AYARLAR ---
app.use(cors()); // React'in bağlanmasına izin ver
app.use(express.json()); // Gelen JSON verilerini okuyabilsin

// --- MONGODB BAĞLANTISI ---
// Docker ile kaldırdığımız yerel veritabanına bağlanıyoruz
const mongoUri = process.env.MONGO_URI || 'mongodb://localhost:27017/sirket_db';

mongoose.connect(mongoUri)
  .then(() => console.log('✅ MongoDB Bağlantısı Başarılı'))
  .catch((err) => console.error('❌ Bağlantı Hatası:', err));

// --- VERİ TABANI MODELLERİ (ŞEMALAR) ---

// 1. Kullanıcı Şeması
const UserSchema = new mongoose.Schema({
  username: { type: String, required: true },
  email:    { type: String, required: true, unique: true },
  password: { type: String, required: true },
  company:  { type: String, required: true },
  role:     { type: String, default: 'user' } // 'admin' veya 'user'
});
const User = mongoose.model('User', UserSchema);

// 2. Talep/Feedback Şeması
const FeedbackSchema = new mongoose.Schema({
  company:   String, // Hangi şirkete ait?
  owner:     String, // Kim yazdı?
  subject:   String,
  message:   String,
  type:      String,
  createdAt: { type: Date, default: Date.now } // Otomatik tarih
});
const Feedback = mongoose.model('Feedback', FeedbackSchema);


// --- API ROTALARI (ENDPOINTS) ---

// 1. KAYIT OL (PERSONEL)
app.post('/api/register-user', async (req, res) => {
  const { username, email, password, companyName } = req.body;

  try {
    // Şirket kontrolü (Böyle bir şirketin Admin'i var mı?)
    const companyAdmin = await User.findOne({ company: companyName, role: 'admin' });
    if (!companyAdmin) {
      return res.status(404).json({ error: "Böyle bir şirket sistemde kayıtlı değil!" });
    }

    const newUser = new User({ username, email, password, company: companyName, role: 'user' });
    await newUser.save();
    res.json(newUser);

  } catch (err) {
    res.status(500).json({ error: "Kayıt hatası (E-posta kullanılıyor olabilir)" });
  }
});

// 2. KAYIT OL (ŞİRKET & ADMİN)
app.post('/api/register-company', async (req, res) => {
  const { username, email, password, companyName } = req.body;

  try {
    const newAdmin = new User({ username, email, password, company: companyName, role: 'admin' });
    await newAdmin.save();
    res.json(newAdmin);
  } catch (err) {
    res.status(500).json({ error: "Kayıt hatası" });
  }
});

// 3. GİRİŞ YAP
app.post('/api/login', async (req, res) => {
  const { email, password } = req.body;
  
  const user = await User.findOne({ email, password });
  if (user) {
    res.json(user); // Kullanıcıyı buldu, frontend'e gönder
  } else {
    res.status(401).json({ error: "Hatalı e-posta veya şifre" });
  }
});

// 4. TALEPLERİ GETİR (Şirkete Göre Filtrele)
app.get('/api/feedbacks', async (req, res) => {
  const { company } = req.query; // ?company=Trendyol şeklinde gelecek
  const feedbacks = await Feedback.find({ company }).sort({ createdAt: -1 }); // En yeni en üstte
  res.json(feedbacks);
});

// 5. YENİ TALEP EKLE
app.post('/api/feedbacks', async (req, res) => {
  const newFeedback = new Feedback(req.body);
  await newFeedback.save();
  res.json(newFeedback);
});

// 6. TALEP SİL
app.delete('/api/feedbacks/:id', async (req, res) => {
  await Feedback.findByIdAndDelete(req.params.id);
  res.json({ message: "Silindi" });
});

// 7. PERSONEL LİSTESİ (Sadece o şirketin personelleri)
app.get('/api/users', async (req, res) => {
    const { company } = req.query;
    const users = await User.find({ company });
    res.json(users);
});

// 8. PERSONEL SİL
app.delete('/api/users/:id', async (req, res) => {
    await User.findByIdAndDelete(req.params.id);
    res.json({ message: "Personel silindi" });
});

// --- SUNUCUYU BAŞLAT ---
app.listen(5000, () => {
  console.log('🚀 Backend sunucusu 5000 portunda çalışıyor...');
});