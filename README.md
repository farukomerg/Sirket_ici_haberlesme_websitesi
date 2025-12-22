Dockerize Edilmiş Çok Kiracılı (Multi-Tenant) Kurumsal İletişim Sistemi

Kocaeli Üniversitesi - Teknoloji Fakültesi - Bilişim Sistemleri Mühendisliği TBL345: Bulut Bilişimde Sanallaştırma Teknolojilerine Giriş Dersi Dönem Projesi

PROJE HAKKINDA Bu proje, şirketlerin iç iletişim süreçlerini dijitalleştirmek ve personel taleplerini (malzeme, teknik destek vb.) yönetmek amacıyla geliştirilmiş SaaS (Hizmet Olarak Yazılım) tabanlı bir web uygulamasıdır.

Proje, Bulut Bilişim ve Sanallaştırma prensiplerine uygun olarak Docker konteyner mimarisi üzerinde çalışmakta ve Multi-Tenancy (Çok Kiracılı) yapısı sayesinde tek bir veritabanı kurulumu ile birden fazla şirkete izole hizmet verebilmektedir.

Canlı Demo (Render): https://sirket-ici-haberlesme.onrender.com

TEMEL ÖZELLİKLER

Multi-Tenancy: Her şirketin verisi (personel ve talepler) birbirinden mantıksal olarak izole edilmiştir.

Rol Yönetimi (RBAC): Yönetici (Admin) ve Personel (User) yetkilendirme sistemi mevcuttur.

Konteynerizasyon: Frontend ve Backend servisleri Docker üzerinde bağımsız çalışır.

Talep Yönetimi: Personeller talep oluşturabilir, yöneticiler tüm şirket taleplerini görüntüleyebilir.

Güvenlik: JWT tabanlı kimlik doğrulama, BCrypt şifreleme ve CORS koruması sağlanmıştır.

KULLANILAN TEKNOLOJİLER Frontend: React.js, Axios, Bootstrap Backend: Node.js, Express.js Veritabanı: MongoDB Atlas (Bulut Tabanlı) Sanallaştırma: Docker, Docker Compose Dağıtım (CI/CD): Render.com

KURULUM VE ÇALIŞTIRMA (LOCALHOST) Bu projeyi kendi bilgisayarınızda çalıştırmak için Docker Desktop uygulamasının kurulu olması yeterlidir.

Projeyi İndirin git clone (Github Linkin Buraya Gelecek)

Ortam Değişkenlerini Ayarlayın Ana dizindeki docker-compose.yml dosyasını açın. MONGO_URI kısmına kendi MongoDB bağlantı adresinizi yazdığınızdan emin olun.

Docker ile Başlatın Terminalde proje dizinindeyken şu komutu çalıştırın: docker-compose up --build

Kurulum tamamlandığında uygulamaya aşağıdaki adreslerden erişebilirsiniz: Frontend (Arayüz): http://localhost:3000 Backend (API): http://localhost:5000
