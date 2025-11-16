--catatan:docker exec -i bookstore_postgres psql -U postgres -d bookstore < seed-data.sql

INSERT INTO users (id, email, password, role, "createdAt", "updatedAt")
VALUES 
  ('a1b2c3d4-e5f6-4a5b-8c9d-0e1f2a3b4c5d', 'customer@example.com', '$2b$10$dUJyhodvg59SVcer57d.Muxd/tEP/ZXiqNI32c1QFlfAi6kgVyarW', 'customer', NOW(), NOW()),
  ('b2c3d4e5-f6a7-4b5c-9d0e-1f2a3b4c5d6e', 'customer2@example.com', '$2b$10$dUJyhodvg59SVcer57d.Muxd/tEP/ZXiqNI32c1QFlfAi6kgVyarW', 'customer', NOW(), NOW()),
  ('c3d4e5f6-a7b8-4c5d-0e1f-2a3b4c5d6e7f', 'admin@example.com', '$2b$10$dUJyhodvg59SVcer57d.Muxd/tEP/ZXiqNI32c1QFlfAi6kgVyarW', 'admin', NOW(), NOW());

INSERT INTO books (id, title, author, description, price, stock, isbn, publisher, "publishedYear", "createdAt", "updatedAt")
VALUES 
  ('d4e5f6a7-b8c9-4d5e-1f2a-3b4c5d6e7f8a', 'Laskar Pelangi', 'Andrea Hirata', 'Novel tentang perjuangan anak-anak Belitung mengejar mimpi melalui pendidikan', 89000, 25, '978-9793062792', 'Bentang Pustaka', 2005, NOW(), NOW()),
  ('e5f6a7b8-c9d0-4e5f-2a3b-4c5d6e7f8a9b', 'Bumi Manusia', 'Pramoedya Ananta Toer', 'Novel sejarah tentang kehidupan di masa kolonial Hindia Belanda', 125000, 15, '978-9799731234', 'Hasta Mitra', 1980, NOW(), NOW()),
  ('f6a7b8c9-d0e1-4f5a-3b4c-5d6e7f8a9b0c', 'Sang Pemimpi', 'Andrea Hirata', 'Kelanjutan kisah Laskar Pelangi tentang mimpi dan perjuangan', 95000, 20, '978-9793062808', 'Bentang Pustaka', 2006, NOW(), NOW()),
  ('a7b8c9d0-e1f2-4a5b-4c5d-6e7f8a9b0c1d', 'Negeri 5 Menara', 'Ahmad Fuadi', 'Kisah inspiratif kehidupan santri di pesantren', 98000, 18, '978-6029519075', 'Gramedia Pustaka Utama', 2009, NOW(), NOW()),
  ('b8c9d0e1-f2a3-4b5c-5d6e-7f8a9b0c1d2e', 'Perahu Kertas', 'Dee Lestari', 'Novel romansa tentang cinta dan perjuangan meraih impian', 110000, 12, '978-9792248104', 'Truedee Pustaka Sejati', 2009, NOW(), NOW()),
  ('c9d0e1f2-a3b4-4c5d-6e7f-8a9b0c1d2e3f', 'Ronggeng Dukuh Paruk', 'Ahmad Tohari', 'Trilogi tentang kehidupan ronggeng di sebuah desa terpencil', 135000, 10, '978-9799101453', 'Gramedia Pustaka Utama', 2003, NOW(), NOW()),
  ('d0e1f2a3-b4c5-4d5e-7f8a-9b0c1d2e3f4a', 'Cantik Itu Luka', 'Eka Kurniawan', 'Novelmagis realis tentang sejarah Indonesia melalui empat generasi', 145000, 8, '978-9792248548', 'Gramedia Pustaka Utama', 2002, NOW(), NOW()),
  ('e1f2a3b4-c5d6-4e5f-8a9b-0c1d2e3f4a5b', 'Pulang', 'Leila S. Chudori', 'Novel tentang diaspora Indonesia pasca tragedi 1965', 120000, 14, '978-6020318790', 'Kepustakaan Populer Gramedia', 2012, NOW(), NOW()),
  ('f2a3b4c5-d6e7-4f5a-9b0c-1d2e3f4a5b6c', 'Filosofi Kopi', 'Dee Lestari', 'Kumpulan cerita pendek tentang kopi dan filosofi kehidupan', 75000, 30, '978-9792248036', 'Truedee Pustaka Sejati', 2006, NOW(), NOW()),
  ('a3b4c5d6-e7f8-4a5b-0c1d-2e3f4a5b6c7d', 'Ayat-Ayat Cinta', 'Habiburrahman El Shirazy', 'Novel islami tentang cinta dan kehidupan mahasiswa di Mesir', 88000, 0, '978-9791227322', 'Republika', 2004, NOW(), NOW());
