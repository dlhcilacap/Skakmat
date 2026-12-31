// Data tetap: tingkat lawan, pembukaan, akhir permainan, pelajaran dasar.

export const LEVELS = [
  { id: 1, name: 'Anak Ayam', elo: 400, note: 'Sering lalai, cocok untuk yang baru belajar', depth: 3, temp: 260, rnd: .32 },
  { id: 2, name: 'Kancil', elo: 600, note: 'Bisa makan bidak, masih sering ceroboh', depth: 4, temp: 170, rnd: .2 },
  { id: 3, name: 'Kucing', elo: 800, note: 'Mulai melihat ancaman langsung', depth: 5, temp: 115, rnd: .12 },
  { id: 4, name: 'Rusa', elo: 1000, note: 'Pemain santai yang cukup rapi', depth: 6, temp: 78, rnd: .06 },
  { id: 5, name: 'Kerbau', elo: 1200, note: 'Sabar, jarang memberi bidak gratis', depth: 7, temp: 50, rnd: .025 },
  { id: 6, name: 'Banteng', elo: 1400, note: 'Pemain klub pemula, suka menyerang', uci: 1400, time: 350 },
  { id: 7, name: 'Elang', elo: 1700, note: 'Tajam melihat taktik', uci: 1700, time: 450 },
  { id: 8, name: 'Macan', elo: 2000, note: 'Setingkat pemain kuat antarklub', uci: 2000, time: 600 },
  { id: 9, name: 'Komodo', elo: 2400, note: 'Setingkat master', uci: 2400, time: 800 },
  { id: 10, name: 'Garuda', elo: 3000, note: 'Stockfish tanpa batasan, di atas kemampuan manusia', time: 1200 },
];

export const THEMES = {
  mat1: 'Mat 1 langkah', mat2: 'Mat 2 langkah', mat3: 'Mat 3 langkah', garpu: 'Garpu', sate: 'Tusuk sate', ikat: 'Ikatan',
  buka: 'Serangan terbuka', korban: 'Korban', barisbelakang: 'Baris belakang', promosi: 'Promosi', tenang: 'Langkah tenang', materi: 'Menang materi',
};
export const THEME_TIP = {
  mat1: 'Ada skakmat dalam satu langkah.', mat2: 'Cari skak yang memaksa, lalu skakmat.', mat3: 'Paksa Raja selangkah demi selangkah sampai mat.',
  garpu: 'Satu bidak bisa menyerang dua sasaran sekaligus.', sate: 'Serang bidak besar yang menutupi bidak lain di garis yang sama.', ikat: 'Manfaatkan bidak yang tidak bisa bergerak karena menutupi bidak penting.',
  buka: 'Pindahkan satu bidak untuk membuka serangan bidak di belakangnya.', korban: 'Kadang harus memberi dulu untuk mendapat lebih banyak.', barisbelakang: 'Raja lawan terkurung di baris belakangnya.',
  promosi: 'Pion yang hampir sampai adalah senjata utama.', tenang: 'Langkah terbaiknya bukan skak dan bukan makan.', materi: 'Cari cara menang bidak.',
};

// [langkah SAN, penjelasan untuk pihak yang dilatih]
export const OPENINGS = [
  { id: 'italia', name: 'Pembukaan Italia', side: 'w', level: 'Mudah', idea: 'Kembangkan bidak cepat, bidik petak f7, lalu bangun pusat dengan c3 dan d4.', line: [
    ['e4', 'Kuasai pusat dan buka jalan untuk Gajah dan Menteri.'], ['e5'], ['Nf3', 'Kembangkan Kuda sambil menyerang pion e5.'], ['Nc6'], ['Bc4', 'Gajah membidik f7, titik terlemah Hitam karena hanya dijaga Raja.'], ['Bc5'], ['c3', 'Siapkan d4 agar punya dua pion di pusat.'], ['Nf6'], ['d3', 'Lindungi e4 dan pilih permainan yang tenang.'], ['d6'], ['O-O', 'Amankan Raja sebelum menyerang.'], ['O-O'], ['Re1', 'Benteng menopang e4 dan menyiapkan d4.']] },
  { id: 'spanyol', name: 'Pembukaan Spanyol (Ruy Lopez)', side: 'w', level: 'Menengah', idea: 'Tekan Kuda c6 yang menjaga e5, lalu kuasai pusat perlahan.', line: [
    ['e4', 'Ambil ruang di pusat.'], ['e5'], ['Nf3', 'Serang pion e5.'], ['Nc6'], ['Bb5', 'Tekan Kuda yang menjaga e5.'], ['a6'], ['Ba4', 'Mundur, tetapi tetap menekan Kuda c6.'], ['Nf6'], ['O-O', 'Rokade dulu. Pion e4 boleh diambil karena bisa direbut kembali.'], ['Be7'], ['Re1', 'Sekarang e4 benar-benar terjaga.'], ['b5'], ['Bb3', 'Gajah pindah ke diagonal yang membidik f7.'], ['d6'], ['c3', 'Siapkan d4 dan beri petak mundur untuk Gajah.'], ['O-O'], ['h3', 'Cegah ...Gg4 yang akan mengikat Kuda f3.']] },
  { id: 'skotlandia', name: 'Pembukaan Skotlandia', side: 'w', level: 'Mudah', idea: 'Buka pusat lebih awal agar bidak ringan langsung aktif.', line: [
    ['e4', 'Kuasai pusat.'], ['e5'], ['Nf3', 'Serang e5.'], ['Nc6'], ['d4', 'Buka pusat saat itu juga.'], ['exd4'], ['Nxd4', 'Kuda berdiri kuat di tengah.'], ['Nf6'], ['Nxc6', 'Tukar Kuda untuk merusak susunan pion Hitam.'], ['bxc6'], ['e5', 'Usir Kuda dan ambil ruang.'], ['Qe7'], ['Qe2', 'Lindungi pion e5.'], ['Nd5'], ['c4', 'Usir Kuda lagi sambil menambah ruang.']] },
  { id: 'gambitmenteri', name: 'Gambit Menteri', side: 'w', level: 'Menengah', idea: 'Tawarkan pion c4 untuk mengalihkan pion d5 dari pusat.', line: [
    ['d4', 'Kuasai pusat dengan pion yang sudah dijaga Menteri.'], ['d5'], ['c4', 'Serang pusat Hitam dari samping.'], ['e6'], ['Nc3', 'Tambah tekanan ke d5.'], ['Nf6'], ['Bg5', 'Ikat Kuda f6, salah satu penjaga d5.'], ['Be7'], ['e3', 'Perkuat pusat dan buka jalan Gajah.'], ['O-O'], ['Nf3', 'Kembangkan bidak ke petak alaminya.'], ['Nbd7'], ['Rc1', 'Benteng menekan lajur c yang akan terbuka.']] },
  { id: 'london', name: 'Sistem London', side: 'w', level: 'Mudah', idea: 'Susunan yang sama melawan hampir semua jawaban Hitam, mudah dihafal.', line: [
    ['d4', 'Ambil pusat.'], ['d5'], ['Bf4', 'Keluarkan Gajah sebelum ditutup pion e3.'], ['Nf6'], ['e3', 'Bangun rantai pion yang kokoh.'], ['c5'], ['c3', 'Jaga d4 dengan pion.'], ['Nc6'], ['Nd2', 'Kuda ke d2 agar pion c3 dan petak e4 terjaga.'], ['e6'], ['Ngf3', 'Lengkapi pengembangan dan awasi e5.'], ['Bd6'], ['Bg3', 'Biarkan Hitam menukar, lajur h akan terbuka untuk Benteng.']] },
  { id: 'sisilia', name: 'Pertahanan Sisilia, Najdorf', side: 'b', level: 'Sulit', idea: 'Lawan e4 dari samping dan cari permainan tajam di sayap Menteri.', line: [
    ['e4'], ['c5', 'Rebut pengaruh di d4 tanpa meniru Putih.'], ['Nf3'], ['d6', 'Kendalikan e5 dan siapkan Kuda ke f6.'], ['d4'], ['cxd4', 'Tukar pion samping dengan pion pusat.'], ['Nxd4'], ['Nf6', 'Serang pion e4.'], ['Nc3'], ['a6', 'Larang Kuda dan Gajah Putih ke b5, siapkan ...b5.'], ['Be3'], ['e5', 'Usir Kuda dari pusat.'], ['Nb3'], ['Be6', 'Awasi petak d5.']] },
  { id: 'carokann', name: 'Pertahanan Caro-Kann', side: 'b', level: 'Mudah', idea: 'Pertahanan kokoh, Gajah petak terang tetap bisa keluar.', line: [
    ['e4'], ['c6', 'Siapkan ...d5 dengan dukungan pion.'], ['d4'], ['d5', 'Tantang pusat Putih.'], ['Nc3'], ['dxe4', 'Tukar pion untuk mengurangi ketegangan.'], ['Nxe4'], ['Bf5', 'Gajah keluar sebelum ...e6 sambil menyerang Kuda.'], ['Ng3'], ['Bg6', 'Mundur ke petak aman.'], ['h4'], ['h6', 'Beri ruang agar Gajah tidak terjebak h5.'], ['Nf3'], ['Nd7', 'Cegah Kuda Putih ke e5.']] },
  { id: 'prancis', name: 'Pertahanan Prancis', side: 'b', level: 'Menengah', idea: 'Biarkan Putih maju, lalu serang rantai pionnya dari pangkal.', line: [
    ['e4'], ['e6', 'Siapkan ...d5.'], ['d4'], ['d5', 'Tantang e4.'], ['e5'], ['c5', 'Serang d4, pangkal rantai pion Putih.'], ['c3'], ['Nc6', 'Tambah tekanan ke d4.'], ['Nf3'], ['Qb6', 'Menteri menekan d4 dan b2 sekaligus.'], ['a3'], ['c4', 'Kunci sayap Menteri dan kuasai petak b3.']] },
  { id: 'hindiaraja', name: 'Pertahanan Hindia Raja', side: 'b', level: 'Sulit', idea: 'Serahkan pusat dulu, kemudian hantam dengan ...e5 dan serang Raja.', line: [
    ['d4'], ['Nf6', 'Cegah e4 langsung.'], ['c4'], ['g6', 'Siapkan Gajah di diagonal panjang.'], ['Nc3'], ['Bg7', 'Gajah mengincar pusat dari jauh.'], ['e4'], ['d6', 'Tahan laju pion e.'], ['Nf3'], ['O-O', 'Raja aman lebih dulu.'], ['Be2'], ['e5', 'Pukulan balik ke pusat.'], ['O-O'], ['Nc6', 'Tekan d4 agar Putih memutuskan.'], ['d5'], ['Ne7', 'Kuda menuju sayap Raja untuk ikut menyerang.']] },
  { id: 'skandinavia', name: 'Pertahanan Skandinavia', side: 'b', level: 'Mudah', idea: 'Langsung tantang e4, teorinya sedikit.', line: [
    ['e4'], ['d5', 'Tantang pusat di langkah pertama.'], ['exd5'], ['Qxd5', 'Rebut kembali pion.'], ['Nc3'], ['Qa5', 'Menteri menyingkir ke petak aman yang tetap aktif.'], ['d4'], ['Nf6', 'Kembangkan Kuda dan awasi pusat.'], ['Nf3'], ['c6', 'Siapkan jalan mundur untuk Menteri.'], ['Bc4'], ['Bf5', 'Gajah keluar sebelum ...e6.'], ['Bd2'], ['e6', 'Susunan pion yang kokoh.']] },
];

export const ENDGAMES = [
  { id: 'dua-benteng', name: 'Mat tangga dua Benteng', level: 'Dasar', fen: '8/8/8/4k3/8/8/8/R3K2R w - - 0 1', goal: 'mat', tip: 'Satu Benteng mengunci baris, yang lain memberi skak. Bergantian naik seperti tangga.' },
  { id: 'menteri', name: 'Raja dan Menteri lawan Raja', level: 'Dasar', fen: '8/8/8/4k3/8/8/8/3QK3 w - - 0 1', goal: 'mat', tip: 'Kurung Raja dengan Menteri sejarak langkah Kuda, bawa Raja mendekat, dan hati-hati pat.' },
  { id: 'benteng', name: 'Raja dan Benteng lawan Raja', level: 'Dasar', fen: '8/8/8/4k3/8/8/8/4K2R w - - 0 1', goal: 'mat', tip: 'Buat kotak dengan Benteng, perkecil kotaknya. Raja sendiri harus ikut bekerja.' },
  { id: 'oposisi', name: 'Pion dengan Raja di depan', level: 'Dasar', fen: '4k3/8/4K3/4P3/8/8/8/8 w - - 0 1', goal: 'promosi', tip: 'Raja berjalan di depan pion dan merebut petak promosi.' },
  { id: 'tahan-pion', name: 'Menahan satu pion', level: 'Dasar', fen: '4k3/8/8/4K3/4P3/8/8/8 b - - 0 1', goal: 'remis', tip: 'Jaga oposisi: berdirilah tepat berhadapan dengan Raja lawan, dan mundur lurus ke belakang.' },
  { id: 'terobosan', name: 'Terobosan tiga pion', level: 'Menengah', fen: '6k1/ppp5/8/PPP5/8/8/8/6K1 w - - 0 1', goal: 'promosi', tip: 'Korbankan dua pion supaya yang ketiga lolos. Mulai dari pion tengah.' },
  { id: 'menteri-pion', name: 'Menteri lawan pion di baris ketujuh', level: 'Menengah', fen: '8/8/8/8/8/1K6/3pk3/7Q w - - 0 1', goal: 'mat', tip: 'Paksa Raja berdiri di depan pionnya, lalu dekatkan Raja sendiri.' },
  { id: 'dua-gajah', name: 'Mat dua Gajah', level: 'Menengah', fen: '8/8/8/4k3/8/8/8/2B1KB2 w - - 0 1', goal: 'mat', tip: 'Dua Gajah berdampingan membentuk tembok diagonal. Giring Raja ke pojok.' },
  { id: 'lucena', name: 'Posisi Lucena', level: 'Lanjut', fen: '1K1k4/1P6/8/8/8/8/r7/2R5 w - - 0 1', goal: 'promosi', tip: 'Bangun jembatan: Benteng ke baris keempat untuk menutup skak dari samping.' },
  { id: 'philidor', name: 'Pertahanan Philidor', level: 'Lanjut', fen: '4k3/7R/r7/3KP3/8/8/8/8 b - - 0 1', goal: 'remis', tip: 'Tahan Benteng di baris keenam. Begitu pion maju ke sana, pindah ke belakang dan beri skak.' },
];

export const LESSONS = [
  { id: 'benteng', name: 'Benteng', fen: '8/8/8/8/8/8/8/R7 w - - 0 1', stars: ['a6', 'f6', 'f2'], text: 'Benteng berjalan lurus, mendatar atau tegak, sejauh jalannya kosong. Ambil semua bintang.' },
  { id: 'gajah', name: 'Gajah', fen: '8/8/8/8/8/8/8/2B5 w - - 0 1', stars: ['f4', 'd6', 'g3'], text: 'Gajah berjalan miring sejauh jalannya kosong. Ia selalu berada di petak sewarna.' },
  { id: 'menteri', name: 'Menteri', fen: '8/8/8/8/8/8/8/3Q4 w - - 0 1', stars: ['d7', 'h3', 'a3', 'c1'], text: 'Menteri menggabungkan gerak Benteng dan Gajah. Inilah bidak terkuat.' },
  { id: 'kuda', name: 'Kuda', fen: '8/8/8/8/8/8/8/1N6 w - - 0 1', stars: ['c3', 'd5', 'f6', 'g4'], text: 'Kuda bergerak membentuk huruf L dan satu-satunya yang bisa melompati bidak lain.' },
  { id: 'raja', name: 'Raja', fen: '8/8/8/8/8/8/8/4K3 w - - 0 1', stars: ['e2', 'd3', 'c4'], text: 'Raja melangkah satu petak ke segala arah. Jika Raja termakan ancaman dan tidak bisa lolos, permainan berakhir.' },
  { id: 'pion', name: 'Pion', fen: '8/8/8/8/3p4/8/4P3/8 w - - 0 1', stars: ['e3', 'd4', 'd5'], text: 'Pion maju satu petak (boleh dua dari posisi awal), tetapi memakan bidak secara miring.' },
  { id: 'rokade', name: 'Rokade', fen: 'r3k2r/pppq1ppp/2npbn2/2b1p3/2B1P3/2NPBN2/PPPQ1PPP/R3K2R w KQkq - 0 1', want: ['e1g1', 'e1c1'], text: 'Rokade memindahkan Raja dua petak ke arah Benteng, lalu Benteng melompat ke sisinya. Syaratnya keduanya belum pernah bergerak, jalurnya kosong, dan Raja tidak sedang atau melewati skak. Geser Raja dua petak.' },
  { id: 'enpassant', name: 'En passant', fen: '4k3/8/8/3pP3/8/8/8/4K3 w - d6 0 2', want: ['e5d6'], text: 'Pion d Hitam baru saja maju dua petak dan mendarat tepat di samping pion Putih. Khusus di langkah ini, pion Putih boleh memakannya seolah ia maju satu petak.' },
  { id: 'promosi', name: 'Promosi', fen: '8/4P3/8/8/8/k7/8/4K3 w - - 0 1', want: ['e7e8q', 'e7e8r', 'e7e8b', 'e7e8n'], text: 'Pion yang mencapai baris terakhir berubah menjadi Menteri, Benteng, Gajah, atau Kuda. Majukan pionnya.' },
  { id: 'skakmat', name: 'Skakmat', fen: '6k1/5ppp/8/8/8/8/5PPP/R5K1 w - - 0 1', want: ['a1a8'], text: 'Skakmat berarti Raja diserang dan tidak punya cara untuk lolos. Cari skakmat dalam satu langkah.' },
  { id: 'pat', name: 'Pat (remis)', fen: '7k/8/5K2/6Q1/8/8/8/8 w - - 0 1', want: ['g5g7'], text: 'Jika lawan tidak diskak tetapi tidak punya langkah sah, hasilnya remis. Itu disebut pat. Menteri ke g6 akan menjadi pat. Cari langkah yang langsung skakmat.' },
];

// Nama pembukaan untuk pengenalan otomatis (urutan langkah SAN).
export const NAMES = `e4|Pembukaan Pion Raja
d4|Pembukaan Pion Menteri
c4|Pembukaan Inggris
Nf3|Pembukaan Réti
b3|Pembukaan Larsen
f4|Pembukaan Bird
g3|Pembukaan Benko
b4|Pembukaan Polandia
Nc3|Pembukaan Van Geet
e4 e5|Permainan Terbuka
e4 e5 Nf3|Pembukaan Kuda Raja
e4 e5 Nf3 Nc6|Pembukaan Kuda Raja
e4 e5 Nf3 d6|Pertahanan Philidor
e4 e5 Nf3 Nf6|Pertahanan Petrov
e4 e5 Nf3 Nc6 Bc4|Pembukaan Italia
e4 e5 Nf3 Nc6 Bc4 Bc5|Giuoco Piano
e4 e5 Nf3 Nc6 Bc4 Bc5 c3|Giuoco Piano
e4 e5 Nf3 Nc6 Bc4 Bc5 b4|Gambit Evans
e4 e5 Nf3 Nc6 Bc4 Nf6|Pertahanan Dua Kuda
e4 e5 Nf3 Nc6 Bc4 Nf6 Ng5|Pertahanan Dua Kuda, serangan Kuda
e4 e5 Nf3 Nc6 Bb5|Pembukaan Spanyol
e4 e5 Nf3 Nc6 Bb5 a6|Spanyol, Pertahanan Morphy
e4 e5 Nf3 Nc6 Bb5 Nf6|Spanyol, Pertahanan Berlin
e4 e5 Nf3 Nc6 Bb5 a6 Bxc6|Spanyol, Varian Tukar
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Be7|Spanyol Tertutup
e4 e5 Nf3 Nc6 Bb5 a6 Ba4 Nf6 O-O Nxe4|Spanyol Terbuka
e4 e5 Nf3 Nc6 d4|Pembukaan Skotlandia
e4 e5 Nf3 Nc6 d4 exd4 Bc4|Gambit Skotlandia
e4 e5 Nf3 Nc6 Nc3|Pembukaan Tiga Kuda
e4 e5 Nf3 Nc6 Nc3 Nf6|Pembukaan Empat Kuda
e4 e5 Nf3 Nc6 c3|Pembukaan Ponziani
e4 e5 f4|Gambit Raja
e4 e5 f4 exf4|Gambit Raja Diterima
e4 e5 Nc3|Pembukaan Wina
e4 e5 Bc4|Pembukaan Gajah
e4 e5 d4|Pembukaan Pusat
e4 e5 Qh5|Serangan Menteri Dini
e4 c5|Pertahanan Sisilia
e4 c5 Nf3 d6|Sisilia, Varian Modern
e4 c5 Nf3 Nc6|Sisilia, Varian Kuno
e4 c5 Nf3 e6|Sisilia, Varian Prancis
e4 c5 c3|Sisilia, Varian Alapin
e4 c5 Nc3|Sisilia Tertutup
e4 c5 d4 cxd4 c3|Gambit Smith-Morra
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 a6|Sisilia, Varian Najdorf
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 g6|Sisilia, Varian Naga
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 e6|Sisilia, Varian Scheveningen
e4 c5 Nf3 d6 d4 cxd4 Nxd4 Nf6 Nc3 Nc6|Sisilia Klasik
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 Nf6 Nc3 e5|Sisilia, Varian Sveshnikov
e4 c5 Nf3 Nc6 d4 cxd4 Nxd4 g6|Sisilia, Naga Dipercepat
e4 c5 Nf3 Nc6 Bb5|Sisilia, Serangan Rossolimo
e4 e6|Pertahanan Prancis
e4 e6 d4 d5 e5|Prancis, Varian Maju
e4 e6 d4 d5 exd5|Prancis, Varian Tukar
e4 e6 d4 d5 Nc3|Prancis, Varian Paulsen
e4 e6 d4 d5 Nc3 Bb4|Prancis, Varian Winawer
e4 e6 d4 d5 Nd2|Prancis, Varian Tarrasch
e4 c6|Pertahanan Caro-Kann
e4 c6 d4 d5 e5|Caro-Kann, Varian Maju
e4 c6 d4 d5 exd5|Caro-Kann, Varian Tukar
e4 c6 d4 d5 Nc3 dxe4 Nxe4 Bf5|Caro-Kann Klasik
e4 d5|Pertahanan Skandinavia
e4 d6|Pertahanan Pirc
e4 g6|Pertahanan Modern
e4 Nf6|Pertahanan Alekhine
e4 Nc6|Pertahanan Nimzowitsch
e4 b6|Pertahanan Owen
d4 d5|Permainan Tertutup
d4 d5 c4|Gambit Menteri
d4 d5 c4 dxc4|Gambit Menteri Diterima
d4 d5 c4 e6|Gambit Menteri Ditolak
d4 d5 c4 c6|Pertahanan Slavia
d4 d5 c4 c6 Nf3 Nf6 Nc3 e6|Pertahanan Semi-Slavia
d4 d5 c4 e5|Gambit Balik Albin
d4 d5 c4 e6 Nc3 c5|Pertahanan Tarrasch
d4 d5 Bf4|Sistem London
d4 Nf6 Bf4|Sistem London
d4 d5 Nf3 Nf6 Bf4|Sistem London
d4 Nf6 Nf3 e6 Bf4|Sistem London
d4 Nf6 Nf3 g6 Bf4|Sistem London
d4 Nf6 Bg5|Serangan Trompowsky
d4 d5 Nf3 Nf6 e3|Sistem Colle
d4 d5 e4|Gambit Blackmar-Diemer
d4 Nf6|Pertahanan Hindia
d4 Nf6 c4 g6|Hindia Raja
d4 Nf6 c4 g6 Nc3 Bg7|Hindia Raja
d4 Nf6 c4 g6 Nc3 d5|Pertahanan Grünfeld
d4 Nf6 c4 e6|Hindia Timur
d4 Nf6 c4 e6 Nc3 Bb4|Pertahanan Nimzo-Hindia
d4 Nf6 c4 e6 Nf3 b6|Hindia Menteri
d4 Nf6 c4 e6 Nf3 Bb4+|Pertahanan Bogo-Hindia
d4 Nf6 c4 e6 g3|Pembukaan Katalan
d4 Nf6 c4 c5|Pertahanan Benoni
d4 Nf6 c4 c5 d5 b5|Gambit Benko
d4 Nf6 c4 e5|Gambit Budapest
d4 f5|Pertahanan Belanda
c4 e5|Inggris, Sisilia Terbalik
c4 c5|Inggris Simetris
c4 Nf6|Inggris, Pertahanan Anglo-Hindia
Nf3 d5 c4|Pembukaan Réti
Nf3 d5 g3|Serangan Hindia Raja`;
