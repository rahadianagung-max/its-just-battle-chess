// Kasus 2: 14 sandal kiri
// Kunci logika: jam CCTV 12 menit lebih cepat (iqamah 19.05 menurut jadwal, 19.17 di CCTV; bubar 19.40, di CCTV 19.52).
// Sosok di CCTV jam 19.34 berarti kejadian sebenarnya jam 19.22, saat kultum.
// Kalau jam CCTV dipercaya mentah-mentah, Gunawan punya alibi (foto 19.33) dan Darmo tidak (lapak tutup 19.30): itu jebakannya.
// Jam 19.22: Darmo melayani QRIS, Yudi siaran, Takmir berceramah, dan tempat ketiga di saf depan kosong. Itu tempat Gunawan.
// Urutan: Jumat 20 November kejadian, Sabtu malam penyelidikan, Minggu jam 8 pembagian sandal di posko.
// Lapak Darmo tutup 19.30 dan buka lagi 19.45 karena korban butuh sandal: itu sebabnya omzetnya naik.
// Ketiga tersangka terkait posko, jadi petunjuk di posko menjelaskan motif, bukan orangnya.
{
const lagi=(f,G)=>[['Tanya lagi',()=>f(G)],['Cukup, terima kasih',null]];
function sandal(G){G.dialog('Barisan sandal','Sebelas pasang ditinggal di teras karena pemiliknya beli baru di depan, tiga lagi terpaksa dipakai pulang. Semuanya kiri. Seperti rapat yang isinya cuma satu pendapat.',[
 ['Bandingkan sandal dalam satu pasang',()=>{G.catat('baru');sandal(G)}],
 ['Balik dan lihat solnya',()=>{G.catat('stiker');G.hud();sandal(G)}],
 ['Cukup',null]])}
function darmo(G){G.dialog('Pak Darmo, penjual sandal','"Saya tahu Bapak Ibu curiga sama saya. Sandal hilang, tukang sandal di depan. Saya juga bakal curiga."',[
 ['"Bapak tidak melihat pelakunya? Raknya dekat sekali."',()=>G.dialog('Pak Darmo','"Lapak saya menghadap ke jalan, raknya di belakang punggung. Kalau yang datang menawar, saya lihat. Kalau yang datang bawa karung, tidak."',lagi(darmo,G))],
 ['"Bapak untung besar malam itu?"',()=>{G.catat('omzet');G.dialog('Pak Darmo','"Saya sudah tutup, terus digedor orang-orang yang jalannya miring. Masa saya tolak? Saya sampai kehabisan nomor 41."',lagi(darmo,G))}],
 ['"Di CCTV pelakunya pakai jaket gelap dan sarung."',()=>{G.catat('jaket');G.dialog('Pak Darmo','"Jaket saya gelap, sarung saya ada di tas. Separuh kampung juga begitu. Mau Bapak Ibu periksa satu kampung?"',lagi(darmo,G))}],
 ['Tidak jadi',null]])}
function takmir(G){G.dialog('Pak Takmir','"Silakan diperiksa. Sudah saya larang jamaah menyentuh apa pun, kecuali sandal masing-masing."',[
 ['"Siapa yang paling Bapak curigai?"',()=>G.dialog('Pak Takmir','"Saya tidak mau berburuk sangka. Tapi daftarnya ada tiga orang, sudah saya ketik dan saya laminating."',lagi(takmir,G))],
 ['"CCTV-nya bisa dipercaya?"',()=>G.dialog('Pak Takmir','"Hibah tahun lalu, yang memasang keponakan saya. Buku panduannya masih disegel plastik."',lagi(takmir,G))],
 ['"Siapa saja yang biasa di saf depan?"',()=>{G.catat('kursi');G.dialog('Pak Takmir','"Itu-itu saja, sudah seperti nomor kursi. Dari kiri: Pak Hasan, Mas Eko, Pak Gunawan, Pak RT. Malam itu lengkap atau tidak, saya tidak tahu. Lampu mimbar pas kena mata."',lagi(takmir,G))}],
 ['Tidak jadi',null]])}
KASUS[2]={
judul:'Kasus 2: 14 sandal kiri', ringkas:'14 sandal kiri', honor:2000000,
biaya:[['Uang jajan anak',150000],['Kuota internet',100000],['Iuran RW',50000],['Galon lagi',45000]],
temuan:{
 jadwal:'Kata takmir: azan jam 18.55, iqamah jam 19.05.',
 kultum:'Kultum jam 19.15 sampai 19.35, diisi Pak Takmir sendiri.',
 bubar:'Kata takmir: jamaah keluar jam 19.40 dan sandalnya kiri semua.',
 cctvjam:'Rekaman CCTV: azan jam 19.07, iqamah jam 19.17.',
 sosok:'Rekaman CCTV jam 19.34: sosok berpeci dan berjaket gelap memasukkan sandal ke karung.',
 cctvbubar:'Rekaman CCTV jam 19.52: jamaah keluar dan saling pandang.',
 tutup:'Pak Darmo menutup lapaknya jam 19.30, lalu buka lagi jam 19.45.',
 qris:'Pak Darmo melayani pembayaran QRIS jam 19.20, 19.22, dan 19.25.',
 omzet:'Omzet Pak Darmo malam itu tiga kali lipat.',
 jaket:'Pak Darmo punya jaket gelap dan sarung.',
 live:'Yudi siaran langsung jam 19.10 sampai 19.28 di warung mie ayam, 2 km dari masjid.',
 konten:'Bulan lalu Yudi mengunggah video menukar sandal orang.',
 klaim:'Pak Gunawan mengaku di saf depan dari azan sampai kultum bubar.',
 kursi:'Saf depan dari kiri: Pak Hasan, Mas Eko, Pak Gunawan, Pak RT.',
 bolong:'Foto kultum jam 19.25: saf depan kosong satu, ketiga dari kiri.',
 penuh:'Foto kultum jam 19.33: saf depan penuh.',
 acara:'Jam 19.47 Yudi mengumumkan pembagian sandal gratis hari Minggu, atas nama panitia.',
 baru:'Tiap jamaah ditinggali dua sandal kiri: satu miliknya, satu lagi baru dan berwarna biru.',
 stiker:'Di sol sandal biru ada bekas stiker "Panitia Peduli RW".',
 kunci:'Pemegang kunci posko: Pak Gunawan (ketua panitia), Pak Darmo (bongkar muat), Yudi (dokumentasi).',
 nota:'Tanda terima di posko: pesan 50 pasang, Rp15.000.000. Diterima: 100 buah, semuanya kode L.',
 pasangan:'Di meja posko, tiap pasang sandal kirinya biru baru dan kanannya bekas.',
 sinkron:'Uji suara azan: jam CCTV masjid 12 menit lebih cepat dari jam internet.',
 sidik:'Uji sidik jari di sandal biru: cocok dengan Pak Darmo.'
},
jenis:{Lab:['sinkron','sidik'],Benda:['baru','stiker','pasangan','jaket'],Dokumen:['cctvjam','sosok','cctvbubar','qris','omzet','live','konten','bolong','penuh','acara','kunci','nota']},
pola:[ // b: daftar pasangan bukti yang sah, tiap pasangan [kelompok A, kelompok B]
 {t:'Sandal diambil jam...',jam:1,j:1162,b:[[['jadwal'],['cctvjam']],[['bubar'],['cctvbubar']],[['sinkron'],['sosok']]],foto:['img/masjid.jpg',.3,.8,2.6],cara:'Cari satu kejadian yang tercatat di dua jam berbeda. Hitung selisihnya, lalu koreksi jam sosok di CCTV.'},
 {t:'Pelakunya...',o:['Yudi, kreator konten','Pak Gunawan, calon ketua RW','Pak Darmo, penjual sandal','Pak Takmir'],j:1,b:[[['bolong'],['kursi','klaim']]],foto:['img/cctv.jpg',.42,.55,2.4,.75],cara:'Pakai jam yang sudah dikoreksi. Siapa yang tidak ada di tempat yang ia akui pada jam itu?'},
 {t:'Ia melakukannya untuk...',o:['Menaikkan penjualan sandal','Bahan konten tukar sandal','Menjatuhkan nama calon lain','Menutupi kiriman sandal yang salah'],j:3,b:[[['nota'],['pasangan','baru']]],foto:['img/masjid.jpg',.88,.34,3.4],cara:'Cari apa yang salah sejak awal, lalu bukti bahwa seseorang menutupinya.'}
],
uji:{
 azan:{alat:'audio',jenis:'gelombang',jawab:12,syarat:S=>S.temuan.includes('cctvjam'),belum:'Belum ada rekaman yang perlu diselaraskan. Periksa rekaman CCTV di berkas, terutama bagian yang ada suaranya.',judul:'Penyelarasan suara azan',ket:'Azannya sama, jamnya berbeda. Mundurkan jam CCTV sampai kedua gelombang suara jatuh di waktu yang sama.',hasil:'sinkron',teknik:'penyelarasan gelombang dengan radio kaset mertua',cap:'Selisih terukur',arti:'Semua jam di rekaman CCTV harus dikurangi 12 menit.',batas:'Uji ini mengoreksi jam. Siapa sosok di rekaman itu, belum terjawab.'},
 sandal:{alat:'mikroskop',jenis:'sidik',calon:[['Yudi',21],['Pak Gunawan',35],['Pak Darmo',48],['Pak Takmir',63]],jawab:2,syarat:S=>S.sampel.includes('sandal'),belum:'Mikroskopnya siap, sidik jarinya belum ada. Sisir teras masjid dengan senter UV.',judul:'Sidik jari di sandal biru',ket:'Pembandingnya sidik jari di kartu alibi yang dilaminating Pak Takmir. Geser garis tengahnya: kalau cocok, garis kiri dan kanan selalu bersambung.',hasil:'sidik',teknik:'mikroskop pembanding hadiah ulang tahun',cap:'Cocok',arti:'Pak Darmo pernah memegang sandal biru itu.',batas:'Sidik jari tidak punya jam. Bisa malam itu, bisa juga waktu barangnya datang.'}
},
feed:S=>[
 {id:'takmir',kasus:1,n:'Takmir Masjid Al-Ikhlas',a:'@takmir.alikhlas',w:'#2f6b4f',t:'Dicari pelaku yang menukar 14 pasang sandal jamaah dengan sandal kiri semua. Ini bukan maling, ini pesan. Honor Rp2.000.000, patungan 14 korban yang pulangnya pincang.',m:'9.204 suka, trending nomor 3',b:'Ambil kasus ini'},
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.asli.real',w:'#8a6d00',t:'Banyak yang tanya kenapa saya pindah akun. Itu REBRANDING. Webinar "Detektif Autopilot" tinggal Rp250.000, harga normal Rp249.000.',m:'13 rb suka, akun tanpa foto makin kompak',b:'Ikut webinar, Rp250.000'},
 {id:'rini2',mati:1,n:'Rini Sambal Bawang',a:'@rini.sambalbawang',w:'#b3322a',t:{jujur:'Update: suamiku sekarang antar sambal, bukan orang. Yang butuh detektif, aku rekomendasikan yang kantornya di garasi. Tahan bau galon.',waktu:'Update: Mas Bowo ngaku sendiri sambil nangis di dapur. Sambal terlaris minggu ini rasa Penyesalan. Detektifnya aku rekomendasikan.',suap:'Update: katanya suamiku bersih. Tapi kok helmnya hilang ya? Detektifnya juga susah dihubungi.',gagal:'Update: sudah ketemu jawabannya, dari dukun. Detektifnya baik sih, orangnya sopan.'}[S.arsip[1]?.akhir]||'Sambal baru, level pedasnya setara baca mutasi rekening.',m:'2.310 suka, 600 pesanan',b:'Klien lama'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, aku lagi cari sandal kanan. Kalau ketemu kabarin ya. Budget masih exposure, tapi sekarang followers aku 315.',m:'3 suka, ada peningkatan',b:'Terima exposure'}
],
lucu:{cuan:'Webinarnya rekaman kelas yang kemarin. Kas berkurang Rp250.000.',gratis:'Sandal Kevin ada di kaki kirinya, dua-duanya. Popularitas naik 1.'},
terima:{n:'Pak Takmir',t:'"Tersangkanya tiga, alibinya tiga, dan semuanya mengaku tidak tahu. Saya kirim rekaman CCTV, catatan alibi, dan isi grup WA masjid. Tolong pelan-pelan, ini soal kehormatan. Dan soal kaki."'},
dok:{
 takmir:['Cerita takmir',G=>`<p class="ket">Wawancara Pak Takmir. Kejadian Jumat, 20 November 2026. </p>`+G.baris([['"Azan Isya jam 18.55, iqamah jam 19.05. Seperti biasa."','jadwal'],['"Habis salam ada kultum, 19.15 sampai 19.35, saya sendiri yang mengisi. Temanya amanah."','kultum'],['"Jam 19.40 jamaah keluar, sandalnya kiri semua. Empat belas orang pulang jalannya miring."','bubar'],['"CCTV-nya hibah tahun lalu. Ada gambarnya saja saya sudah bersyukur."','Hibah. Yang memberi difoto, yang diberi bersyukur.'],['"Sandal kanannya kami cari sampai ke atap. Tidak ada."','Di atap ada dua layangan, satu bola, dan nol sandal.']])],
 cctv:['Rekaman CCTV',G=>`<p class="ket">Kamera rak sandal, Jumat malam.</p>`+G.foto('img/cctv.jpg','Gambar CCTV: sosok berpeci membungkuk di rak sandal',[['Rak sandal. Sebelum malam itu, isinya masih punya pasangan.','Rak',0,0,100,100],['sosok','Sosok',30,31,24,54]],'<span class="osd">KAMERA 2   20-11-2026   19:34</span>')+G.baris([['19:07  Muazin berdiri, pengeras suara menyala, azan','cctvjam'],['19:17  Iqamah, jamaah merapikan saf','cctvjam'],['19:34  Sosok berkarung di rak sandal, wajah tidak terlihat','sosok'],['19:52  Jamaah keluar, menunduk, lalu saling pandang','cctvbubar']])],
 alibi:['Alibi tersangka',G=>`<p class="ket">Keterangan tiga tersangka, dikumpulkan dan dilaminating Pak Takmir.</p><h3>Pak Darmo, penjual sandal</h3>`+G.baris([['"Saya di lapak terus sampai tutup setengah delapan. Jam 19.45 buka lagi, soalnya digedor orang."','tutup'],['Pembayaran QRIS yang ia layani: 19.20, 19.22, 19.25. Setelah itu kosong sampai 19.46.','qris'],['Omzet malam itu tiga kali lipat dari biasanya.','omzet']])+`<h3 style="margin-top:16px">Yudi, kreator konten prank</h3>`+G.baris([['"Aku lagi live di warung mie ayam, 2 km dari sana. Cek aja, penontonnya 14."','Empat belas penonton. Angka 14 mulai mencurigakan, tapi ini kebetulan.'],['Rekaman siaran langsung: 19.10 sampai 19.28, tanpa putus.','live'],['Video bulan lalu: "SOCIAL EXPERIMENT Tukar Sandal Orang (DIA NANGIS)"','konten']])+`<h3 style="margin-top:16px">Pak Gunawan, calon ketua RW</h3>`+G.baris([['"Saya di saf depan dari azan sampai kultum bubar. Tanya semua orang."','klaim'],['Slogan kampanye: "Dari Kaki untuk Rakyat".','Slogan memang jarang dimaksudkan sebagai keterangan.']])],
 wa:['Grup WA masjid',G=>`<p class="ket">Grup "Info Al-Ikhlas (JANGAN JUALAN)".</p>`+G.chat([['<b>Admin</b> [foto kultum] Alhamdulillah ramai. Itu saf depan bolong satu, ketiga dari kiri. Ayo yang belakang maju.<small>19.25</small>',0,'bolong'],['<b>Bu Tuti</b> Saya di saf perempuan, Min. Sekalian, yang mau pesan risol japri ya.<small>19.29</small>',0,'Nama grupnya jelas. Bu Tuti lebih jelas.'],['<b>Admin</b> [foto kultum] Nah, gitu dong, saf depan penuh.<small>19.33</small>',0,'penuh'],['<b>Pak Hasan</b> SANDAL SAYA KIRI SEMUA<small>19.41</small>',0,'Capslock-nya bisa dimengerti.'],['<b>Mas Eko</b> Saya juga. Ini tanda akhir zaman atau tanda diskon?<small>19.42</small>',0,'Dua-duanya biasanya diumumkan mendadak.'],['<b>Yudi</b> Info panitia: Minggu jam 8 pagi ada pembagian sandal gratis di posko. Ada wartawan, mohon berpakaian rapi.<small>19.47</small>',0,'acara']])]
},
lokasi:{
 masjid:{nama:'Teras Masjid Al-Ikhlas',ket:'Tempat kejadian. Sandal kirinya masih di sana',img:'img/masjid.jpg',alt:'Teras masjid kampung pada malam hari dengan sebaris sandal',tugas:'Periksa tempat kejadian dan orang-orangnya. Senter UV bisa membantu.',
  uv:[['sidik',40,79,'Sidik jari di tali sandal biru. Kamu mengangkatnya pakai selotip bening. Uji di lab.',{sampel:'sandal'}],['tapak',52,91,'Jejak kucing masjid. Alibinya kuat, ia tidak memakai sandal.'],['noda',11,46,'Cuma debu di rak. Berpendar karena sudah lama tidak ada yang mengelap.']],
 zona:[['sandal','Barisan sandal di teras',8.6,73.5,70,12.5],['rak','Rak sandal',3.4,22,14.3,48],['kamera','Kamera CCTV',10.8,0,5,9],['takmir','Pak Takmir',51,12.5,8.8,47],['darmo','Pak Darmo dan lapaknya',75,31,24.5,40]]},
 posko:{buka:S=>S.temuan.includes('stiker'),nama:'Posko Peduli RW',ket:'Tempat asal stiker di sol sandal. Pak RT mau membukakan pintunya',img:'img/posko.jpg',alt:'Posko RW berisi meja penuh sandal bantuan',tugas:'Pak RT membukakan pintu, lalu menunggu di luar. Lihat-lihat sebelum panitia datang.',
  uv:[['sidik',89.5,62,'Sidik jari di kalkulator. Tombol nol paling sering ditekan.'],['noda',20,75,'Tepung beras di karung. Karung ini punya dua pekerjaan.']],
 zona:[['meja','Meja sandal bantuan',19.8,43,53,17],['nota','Kertas di papan jepit',77.5,51,14,8.5],['hitung','Kalkulator',85.5,59.5,8,5.5],['kardus','Kardus',0,50,14,49],['karung','Karung putih',14.2,62,13,32],['bendera','Bendera',25,10,27.5,24],['kunci','Papan tulis',56,14,17.5,20]]}
},
bensin:S=>['jujur','waktu'].includes(S.arsip[1]?.akhir)?0:20000,
naik:S=>['jujur','waktu'].includes(S.arsip[1]?.akhir)?'Bowo menawarkan mengantar gratis. "Utang budi, Bos. Pakai helm yang wangi."':'Sekali jalan Rp20.000.',
aksi:{
 sandal,darmo,takmir,
 rak:G=>G.kabar('Raknya hampir kosong. Yang tersisa cuma debu dan rasa percaya.'),
 kamera:G=>G.kabar('Kameranya menyala. Stiker "lepas sebelum dipakai" masih menempel.'),
 meja:G=>G.catat('pasangan'),nota:G=>G.catat('nota'),
 kardus:G=>G.kabar('Sandal baru satu kardus, dicap "L" besar-besar. Ukuran besar, atau bahasa Inggris?'),
 karung:G=>G.kabar('Atasnya beras, bawahnya empat sandal bekas lagi, menunggu giliran ditata.'),
 hitung:G=>G.kabar('Angka terakhir di kalkulator: 300.000. Kalau itu harga per pasang, mungkin solnya bisa internet.'),
 bendera:G=>G.kabar('Bendera merah putih. Satu-satunya yang lurus di ruangan ini.'),
 kunci:G=>{G.catat('kunci');G.dialog('Papan tulis','Papannya bersih, seperti program kerjanya. Di pinggirnya tertempel daftar kecil pemegang kunci: Pak Gunawan (ketua panitia), Pak Darmo (bongkar muat), Yudi (dokumentasi).',[['Kembali',null]])}
},
tuju:()=>'bebas',
tugas:{},
petunjuk:(S,f)=>!f('jadwal')||!f('cctvjam')?'Azannya jam berapa kata takmir, dan jam berapa di CCTV? Jam dinding kita saja beda sama jam di HP.':!S.masjid?'Orang kehilangan sandal di masjid, kamu malah duduk di garasi. Sana, lihat sandalnya dan ajak bicara orangnya.':!f('stiker')?'Kalau mau tahu sandal itu punya siapa, lihat bawahnya. Aku selalu begitu kalau kamu beli sepatu, cari harganya.':!S.posko?'Panitia Peduli RW itu ada poskonya. Mereka peduli terus tiap mau pemilihan.':!f('kursi')||!f('bolong')?'Di masjid itu orang duduknya selalu di tempat yang sama. Tanya takmirnya, terus cocokkan sama foto di grup WA.':'Hitung dulu selisih jam CCTV. Kurangi. Baru cari siapa yang tidak ada di tempatnya pada jam itu, bukan pada jam di layar.',
benar:'Jam CCTV itu kecepatan 12 menit. Saat sandal diambil, kultum masih berjalan dan tempat ketiga di saf depan kosong. Pak Gunawan memesan 50 pasang sandal bantuan dari keponakannya sendiri. Yang datang 100 sandal kiri. Supaya acara hari Minggu tetap jalan, ia menukar 14 sandal kanan jamaah dengan sandal kiri baru. Sekarang ia menarikmu ke pojok posko. "Kita ini sama-sama melayani masyarakat. Bisa dibicarakan."',
adegan:'img/posko.jpg',
pilihan:G=>[
 ['umum','Bongkar di acara pembagian sandal, di depan wartawan',`Honor ${G.rp(G.honor())}. Popularitasmu bakal melonjak.`],
 ['damai','Serahkan ke takmir untuk musyawarah',`Honor ${G.rp(G.honor())}. Tidak viral, tapi semua orang bisa pulang bersandal.`],
 ['suap','Terima tawarannya jadi konsultan kampanye',G.S.arsip[1]?.akhir==='suap'?'Rp7.500.000. Ia sudah dengar reputasimu dari kasus Bowo.':'Rp5.000.000, dianggarkan sebagai "biaya sosialisasi alas kaki".']],
akhir:{
 umum:{j:'Simulasi kehilangan',c:'Kain penutup dibuka, dan 14 jamaah mengenali sandal kanannya sendiri. Pak Gunawan menyebutnya "simulasi kehilangan demi kewaspadaan warga". Klipnya ditonton dua juta kali. Slogannya diganti jadi "Melangkah Bersama, Satu Kaki Dulu".',b:G=>G.honor(),p:20,i:8,k:[['@pak.hasan','Sandal saya kembali. Kepercayaan saya belum.'],['@timses.gunawan','Beliau hanya ingin menguji CCTV. Hasilnya: kurang.'],['@netizen.jeli','14 sandal saja ketahuan. Yang triliunan kapan?']]},
 damai:{j:'Dijaga ketat',c:'Pak Gunawan mengembalikan 14 sandal kanan satu per satu sambil minta maaf. Hukumannya menjaga rak sandal selama sebulan. Rak itu belum pernah seaman ini, dan ia baru tahu nama-nama tetangganya.',b:G=>G.honor(),p:7,i:16,k:[['@takmir.alikhlas','Selesai baik-baik. Spanduknya kami pakai buat alas sandal.'],['@mas.eko','Dia hafal nomor sepatu saya sekarang. Agak terharu.'],['@netizen.kecewa','Lagi-lagi nggak ada ribut. Kota ini kenapa sih.']]},
 suap:{j:'Pelakunya angin kencang',c:'Siaran persmu menyebut pelakunya "angin kencang dari arah kanan". Pak Gunawan menang telak. Sisa 72 sandal kiri dianggarkan ulang tahun depan, sebagai pengadaan sandal kanan.',b:G=>G.S.arsip[1]?.akhir==='suap'?7500000:5000000,p:3,i:-35,k:[['@bmkg.kw','Kami tidak mencatat angin apa pun malam itu.'],['@takmir.alikhlas','Baik, terima kasih. Mulai besok sandal dibawa masuk saja.'],['@anonim_0812','Rapi. Ada proyek yang lebih besar, bisa ketemu?']]},
 gagal:{j:'Risiko ditanggung masing-masing',c:'Takmir memasang papan "Titip sandal, risiko ditanggung masing-masing". Hari Minggu Pak Gunawan membagikan 14 pasang sandal gratis, dan para korban heran kenapa sandal kanannya terasa akrab.',b:()=>0,p:-4,i:0,k:[['@pak.darmo.sandal','Saya dituduh, tapi omzet naik. Bingung harus marah atau bersyukur.'],['@pak.hasan','Sandal bantuannya enak. Kanannya sudah empuk.'],['@ibumu','Nak, lowongan di minimarket itu masih ada.']]}
},
terus:'Netizen sedang patungan untuk kasus ketiga. Tersangkanya tikus.'
};
}
