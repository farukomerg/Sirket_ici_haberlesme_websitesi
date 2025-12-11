# 1. Node.js (Linux Alpine versiyonu - çok hafiftir) üzerine kur
FROM node:18-alpine

# 2. Konteyner içinde çalışma klasörü oluştur
WORKDIR /app

# 3. Önce sadece paket listesini kopyala (Cache performansı için)
COPY package*.json ./

# 4. Paketleri yükle
RUN npm install

# 5. Kalan tüm kodları kopyala
COPY . .

# 6. Dışarıya 5000 portunu açacağını belirt
EXPOSE 5000

# 7. Başlatma komutu
CMD ["npm", "start"]