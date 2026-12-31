// Data tambahan: tokoh lawan, kursus, akhir permainan lanjutan, strategi, tema soal.

// Gaya: serang (skak dan tekanan ke Raja), kokoh, tukar (suka menukar), pion (dorong pion), menteri (keluar cepat), kuda, korban.
export const TOKOH = [
  { id: 101, name: 'Dika', elo: 500, st: { menteri: 90 }, note: 'Mengeluarkan Menteri terlalu cepat' },
  { id: 102, name: 'Sari', elo: 700, st: { pion: 45 }, note: 'Gemar mendorong pion' },
  { id: 103, name: 'Bagas', elo: 900, st: { serang: 60 }, note: 'Selalu mencari skak' },
  { id: 104, name: 'Wulan', elo: 1000, st: { kokoh: 40 }, note: 'Rapat dan sabar' },
  { id: 105, name: 'Joko', elo: 1100, st: { tukar: 55 }, note: 'Menukar apa saja yang bisa ditukar' },
  { id: 106, name: 'Tigor', elo: 1300, st: { serang: 45, korban: 40 }, note: 'Penyerang nekat' },
  { id: 107, name: 'Ayu', elo: 1400, st: { kuda: 40 }, note: 'Lincah dengan Kuda' },
  { id: 108, name: 'Made', elo: 1500, st: { kokoh: 30 }, note: 'Sulit ditembus' },
  { id: 109, name: 'Ucok', elo: 1700, st: { korban: 55, serang: 30 }, note: 'Suka berkorban demi serangan' },
  { id: 110, name: 'Ratna', elo: 1800, st: { tukar: 30 }, note: 'Kuat di akhir permainan' },
  { id: 111, name: 'Bima', elo: 2000, st: { serang: 25 }, note: 'Tajam dan agresif' },
  { id: 112, name: 'Gita', elo: 2200, st: { kokoh: 15 }, note: 'Posisional, menunggu kesalahanmu' },
];

export const VARIAN = {
  acak: { name: 'Catur acak', text: 'Susunan bidak di baris belakang diacak, sama untuk kedua pihak. Tanpa rokade di aplikasi ini.' },
  bukit: { name: 'Raja di bukit', text: 'Menang juga dengan membawa Raja ke salah satu dari empat petak tengah.' },
  tiga: { name: 'Tiga skak', text: 'Pihak yang lebih dulu memberi skak tiga kali menang.' },
  voor: { name: 'Voor', text: 'Komputer bermain tanpa salah satu bidaknya. Cocok untuk mencoba lawan yang jauh lebih kuat.' },
};
export const VOOR = { q: ['Menteri', 'd'], r: ['Benteng', 'a'], n: ['Kuda', 'b'], p: ['pion f', 'f'] };

// Nama tema soal, dikelompokkan.
export const TEMA = {
  'Skakmat': { mat1: 'Mat 1 langkah', mat2: 'Mat 2 langkah', mat3: 'Mat 3 langkah', mat4: 'Mat 4 langkah', barisbelakang: 'Baris belakang', pengap: 'Mat pengap' },
  'Motif': { garpu: 'Garpu', sate: 'Tusuk sate', ikat: 'Ikatan', buka: 'Serangan terbuka', skakganda: 'Skak ganda', korban: 'Korban', gantung: 'Bidak tak terjaga', f7: 'Serangan ke f7', tenang: 'Langkah tenang', promosi: 'Promosi' },
  'Tahap dan tujuan': { awal: 'Pembukaan', tengah: 'Permainan tengah', akhir: 'Akhir permainan', akhirpion: 'Akhir pion', akhirbenteng: 'Akhir Benteng', panjang: 'Hitungan panjang', materi: 'Menang materi', unggul: 'Merebut keunggulan' },
};
export const TEMA_LAIN = { rokade: 'Rokade', enpassant: 'En passant', promosikecil: 'Promosi kecil', mat5: 'Mat panjang' };
export const TIP2 = {
  mat4: 'Semua langkahnya memaksa. Mulai dari skak.', pengap: 'Raja lawan terkurung bidaknya sendiri. Kuda bisa menuntaskan.', skakganda: 'Dua bidak memberi skak sekaligus, Raja wajib pindah.', gantung: 'Ada bidak yang tidak dijaga siapa pun.', f7: 'Petak f7 atau f2 hanya dijaga Raja.',
  awal: 'Manfaatkan bidak lawan yang belum berkembang.', tengah: 'Periksa semua skak, makan, dan ancaman.', akhir: 'Hitung sampai selesai, bidaknya sudah sedikit.', akhirpion: 'Hitung balapan pion dan oposisi Raja.', akhirbenteng: 'Benteng aktif lebih penting daripada satu pion.', panjang: 'Hitung sedikit lebih jauh daripada biasanya.', unggul: 'Langkah terbaiknya memperbaiki posisi secara menentukan.', rokade: 'Rokade juga bisa menyerang.', enpassant: 'Ingat aturan en passant.', promosikecil: 'Menteri bukan selalu pilihan terbaik.', mat5: 'Terus paksa Raja.',
};

export const KURSUS = [
  { id: 'k1', name: 'Skakmat sekali jalan', tema: 'mat1', lo: 400, hi: 900, isi: 'Skakmat butuh tiga hal: Raja diserang, semua petak pelariannya tertutup, dan penyerangnya tidak bisa dimakan atau dihalangi. Sebelum melangkah, periksa ketiganya satu per satu.', kunci: 'Mulailah dengan mencari semua skak yang tersedia.' },
  { id: 'k2', name: 'Bidak tak terjaga', tema: 'gantung', lo: 400, hi: 1200, isi: 'Di tingkat pemula, sebagian besar partai ditentukan oleh bidak yang ditinggalkan tanpa penjaga. Setiap kali lawan selesai melangkah, tanyakan bidak mana yang sekarang tidak dijaga, termasuk milikmu sendiri.', kunci: 'Hitung jumlah penyerang dan penjaga sebelum memakan.' },
  { id: 'k3', name: 'Garpu', tema: 'garpu', lo: 500, hi: 1400, isi: 'Garpu adalah satu bidak yang menyerang dua sasaran sekaligus. Lawan hanya bisa menyelamatkan satu. Kuda paling terkenal, tetapi pion, Gajah, Menteri, bahkan Raja bisa melakukannya.', kunci: 'Cari dua bidak lawan yang bisa dicapai dari satu petak.' },
  { id: 'k4', name: 'Ikatan', tema: 'ikat', lo: 700, hi: 1700, isi: 'Bidak yang terikat tidak bisa pindah karena di belakangnya ada bidak yang lebih berharga. Bidak seperti itu bukan penjaga yang baik, dan bisa diserang berkali-kali sampai jatuh.', kunci: 'Setelah mengikat, tambahkan penyerang.' },
  { id: 'k5', name: 'Tusuk sate', tema: 'sate', lo: 600, hi: 1700, isi: 'Kebalikan dari ikatan: bidak besar berada di depan dan terpaksa menyingkir, lalu bidak di belakangnya termakan. Raja dan Menteri yang segaris adalah sasaran utama.', kunci: 'Perhatikan bidak lawan yang segaris atau sediagonal.' },
  { id: 'k6', name: 'Baris belakang', tema: 'barisbelakang', lo: 600, hi: 1500, isi: 'Setelah rokade, tiga pion di depan Raja juga menjadi pagar yang mengurungnya. Satu Benteng atau Menteri di baris terakhir bisa langsung mat. Beri Rajamu lubang napas dengan memajukan satu pion.', kunci: 'Cari cara menyingkirkan penjaga baris belakang.' },
  { id: 'k7', name: 'Mat dua langkah', tema: 'mat2', lo: 700, hi: 1700, isi: 'Untuk mat dua langkah, langkah pertama harus begitu memaksa sehingga jawaban lawan sedikit. Biasanya skak, kadang korban yang menarik Raja ke petak buruk.', kunci: 'Bayangkan posisi mat dulu, lalu mundur satu langkah.' },
  { id: 'k8', name: 'Serangan terbuka', tema: 'buka', lo: 700, hi: 2400, isi: 'Saat satu bidak menyingkir dan membuka jalan bidak di belakangnya, terjadi dua ancaman sekaligus. Jika keduanya memberi skak, Raja wajib pindah.', kunci: 'Bidak yang menyingkir bebas mengambil apa pun.' },
  { id: 'k9', name: 'Korban', tema: 'korban', lo: 1000, hi: 2000, isi: 'Korban yang baik adalah hitungan, bukan keberanian. Kamu memberi bidak untuk mat, untuk merebut kembali lebih banyak, atau untuk membuka Raja lawan.', kunci: 'Jangan tolak langkah hanya karena terlihat memberi bidak.' },
  { id: 'k10', name: 'Promosi', tema: 'promosi', lo: 700, hi: 2400, isi: 'Pion di baris keenam atau ketujuh sering lebih berharga daripada bidak ringan. Bidak lawan yang menjaganya kehilangan kebebasan.', kunci: 'Alihkan atau makan penjaga petak promosi.' },
  { id: 'k11', name: 'Langkah tenang', tema: 'tenang', lo: 1200, hi: 2200, isi: 'Tidak semua taktik dimulai dengan skak atau makan. Langkah tenang menciptakan ancaman yang tidak bisa ditangkis, dan paling sering terlewat.', kunci: 'Kalau skak tidak berhasil, tanyakan apa yang belum siap.' },
  { id: 'k12', name: 'Akhir permainan pion', tema: 'akhirpion', lo: 700, hi: 2200, isi: 'Akhir pion bisa dihitung sampai selesai. Yang menentukan adalah oposisi, balapan promosi, dan Raja yang lebih aktif.', kunci: 'Hitung selangkah demi selangkah, jangan menebak.' },
  { id: 'k13', name: 'Akhir permainan Benteng', tema: 'akhirbenteng', lo: 900, hi: 2300, isi: 'Inilah akhir permainan yang paling sering terjadi. Benteng ingin berada di belakang pion bebas dan memotong gerak Raja lawan.', kunci: 'Utamakan Benteng yang aktif.' },
  { id: 'k14', name: 'Hitungan panjang', tema: 'panjang', lo: 1500, hi: 2800, isi: 'Latih kemampuan melihat empat langkah atau lebih. Hitung hanya langkah paksa terlebih dahulu, dan periksa posisi akhir di kepala sebelum menyentuh bidak.', kunci: 'Selesaikan semua hitungan dulu, baru melangkah.' },
];

export const STRATEGI = [
  { id: 's-kembang', name: 'Rokade tepat waktu', fen: 'r1bqk2r/pppp1ppp/2n2n2/4p3/1bB1P3/2N2N2/PPPP1PPP/R1BQK2R w KQkq - 0 1', want: ['e1g1'], text: 'Kuda dan Gajah sudah keluar. Sebelum menyerang, amankan Raja dan hubungkan Benteng.' },
  { id: 's-bertahan', name: 'Menangkis mat dini', fen: 'r1bqkbnr/pppp1ppp/2n5/4p2Q/2B1P3/8/PPPP1PPP/RNB1K1NR b KQkq - 0 1', want: ['g7g6', 'd8e7', 'd8f6'], text: 'Putih mengancam skakmat di f7 dengan Menteri dan Gajah. Cari langkah yang menutup ancaman itu.' },
  { id: 's-lajur', name: 'Lajur terbuka', fen: 'r5k1/pp3ppp/4p3/3p4/3P4/4P3/PP3PPP/R5K1 w - - 0 1', want: ['a1c1'], text: 'Benteng butuh lajur tanpa pion. Rebut lajur yang terbuka sebelum lawan.' },
  { id: 's-baris7', name: 'Baris ketujuh', fen: '6k1/pp3pp1/4p2p/8/8/4P3/PP3PPP/2R3K1 w - - 0 1', want: ['c1c7'], text: 'Benteng di baris ketujuh menyerang pion yang belum bergerak dan mengurung Raja lawan.' },
  { id: 's-luft', name: 'Lubang napas', fen: '3r2k1/5ppp/8/8/8/1P6/P4PPP/2R3K1 w - - 0 1', want: ['g2g3', 'h2h3', 'g1f1', 'g2g4', 'h2h4', 'f2f3', 'f2f4'], text: 'Rajamu bisa terkena mat di baris belakang jika Benteng pergi. Buat jalan keluar untuknya.' },
  { id: 's-tukar', name: 'Tukar saat unggul', fen: '3r2k1/5pp1/7p/8/8/8/5PPP/3RR1K1 w - - 0 1', want: ['d1d8'], text: 'Kamu unggul satu Benteng. Saat unggul materi, tukarkan bidak (bukan pion) agar kemenangan makin sederhana.' },
  { id: 's-bebas', name: 'Pion bebas', fen: '8/5pkp/6p1/1P6/8/6P1/5PKP/8 w - - 0 1', want: ['b5b6'], text: 'Pion yang tidak bisa dihadang pion lawan harus segera didorong. Hitung apakah Raja lawan sempat mengejarnya.' },
  { id: 's-raja', name: 'Raja ikut bekerja', fen: '8/5pkp/4p1p1/3p4/3P4/4P1P1/5PKP/8 w - - 0 1', want: ['g2f3'], text: 'Di akhir permainan, Raja adalah bidak penyerang. Bawa ia ke tengah.' },
  { id: 's-pusat', name: 'Merebut pusat', fen: 'r1bqkb1r/pppp1ppp/2n2n2/4p3/4P3/2N2N2/PPPP1PPP/R1BQKB1R w KQkq - 0 1', want: ['d2d4', 'f1b5', 'f1c4'], text: 'Di posisi seimbang, buka pusat dengan pion d atau kembangkan Gajah ke petak aktif.' },
];

export const END2 = [
  { id: 'dua-pion', name: 'Dua pion berdampingan', level: 'Dasar', fen: '8/8/3k4/8/2PP4/8/8/4K3 w - - 0 1', goal: 'promosi', tip: 'Dekatkan Raja dulu. Pion yang berdampingan saling menjaga.' },
  { id: 'kuda-pion', name: 'Kuda dan pion', level: 'Dasar', fen: '8/8/8/4k3/8/4K3/4P3/4N3 w - - 0 1', goal: 'promosi', tip: 'Kuda menjaga pion dari belakang sementara Raja membuka jalan.' },
  { id: 'benteng-belakang', name: 'Benteng di belakang pion', level: 'Dasar', fen: '6k1/5pp1/7p/P7/8/8/5PPP/R5K1 w - - 0 1', goal: 'promosi', tip: 'Benteng di belakang pion bebas makin kuat setiap pion maju.' },
  { id: 'kotak', name: 'Aturan bujur sangkar', level: 'Dasar', fen: '8/8/8/8/P4k2/8/8/7K w - - 0 1', goal: 'promosi', tip: 'Bayangkan kotak dari pion ke baris promosi. Raja di luar kotak tidak sempat mengejar.' },
  { id: 'kotak-tahan', name: 'Masuk ke bujur sangkar', level: 'Dasar', fen: '8/8/8/8/P3k3/8/8/7K b - - 0 1', goal: 'remis', tip: 'Langkahkan Raja masuk ke kotak pion sekarang juga.' },
  { id: 'pion-tepi', name: 'Menahan pion tepi', level: 'Dasar', fen: '8/8/8/8/6k1/7p/8/6K1 w - - 0 1', goal: 'remis', tip: 'Raja yang mencapai pojok di depan pion tepi tidak bisa diusir.' },
  { id: 'reti', name: 'Studi Réti', level: 'Lanjut', fen: '7K/8/k1P5/7p/8/8/8/8 w - - 0 1', goal: 'remis', tip: 'Raja berjalan miring dan mengejar dua tujuan sekaligus.' },
  { id: 'menteri-pion-c', name: 'Menteri lawan pion Gajah', level: 'Lanjut', fen: '8/8/8/8/8/8/1kp4Q/5K2 w - - 0 1', goal: 'mat', tip: 'Biasanya remis karena pat. Di sini Raja cukup dekat, tetapi hanya satu langkah yang menang.' },
  { id: 'menteri-benteng', name: 'Menteri lawan Benteng', level: 'Lanjut', fen: '8/8/8/3k4/3r4/8/8/3QK3 w - - 0 1', goal: 'mat', tip: 'Dekatkan Raja dan pisahkan Benteng dari Rajanya, lalu cari garpu.' },
  { id: 'gajah-kuda', name: 'Mat Gajah dan Kuda', level: 'Lanjut', fen: '8/8/8/4k3/8/8/8/2B1KN2 w - - 0 1', goal: 'mat', tip: 'Giring Raja ke pojok yang sewarna dengan Gajah. Ini mat dasar yang paling sulit.' },
  { id: 'saavedra', name: 'Studi Saavedra', level: 'Lanjut', fen: '8/8/1KP5/3r4/8/8/8/k7 w - - 0 1', goal: 'promosi', tip: 'Awas pat. Promosi menjadi Menteri belum tentu jawabannya.' },
];
