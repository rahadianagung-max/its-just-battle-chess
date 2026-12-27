// Kasus 4: Lolos tanpa melamar
// Kunci logika: jumlah korban yang membayar 58 orang, bisa dihitung lewat empat jalan.
//   Slip setoran Rp43.500.000 : Rp750.000 = 58. Kuitansi 0101 sampai 0158 = 58 lembar (bukan 57).
//   Bekas tulisan di buku: Rabu 31 + Kamis 27 = 58. Daftar 65 nama - 1 dicoret - 6 tidak datang = 58.
//   Jebakan: 40 orang (yang berani mengaku di grup), 60 kursi, 64 undangan.
// Otaknya Bu Vera, mantan HRD grup: rekening 0417 (kado perpisahan) sama dengan rekening di slip, dan yang membayar Coach Cuan.
//   Ia mengaku ikut membayar dengan kuitansi 0160, padahal kuitansi berhenti di 0158. Tinta cap palsu sama dengan tinta cap surat PHK.
//   Jebakan: rekening Coach Cuan 0147. Dimas terlihat semua korban dan sidik jarinya di lakban, tapi ia cuma pemeran bayaran.
// Sumber nama: arsip HRD. Salah tulis "Wibowoo" sama di undangan dan surat PHK, dan daftarnya urut nomor induk pegawai.
//   Jebakan: Bowo memang ikut webinar Coach Cuan. Pak Tono tidak ikut apa-apa, tapi tetap diundang.
// Urutan: Senin 7 Desember undangan, Selasa 8 iklan Coach Cuan, Rabu 9 dan Kamis 10 wawancara, Jumat 11 uang disetor dan ruko dikosongkan,
//   Senin 14 hari pertama kerja. Penyelidikan Rabu 16 Desember 2026.
// Kenapa tidak ada jalan pintas: ruko dipesan dan dibayar lewat Dimas, Dimas diperintah lewat chat, CCTV ruko cuma stiker.
{
const lagi=(f,G)=>[['Tanya lagi',()=>f(G)],['Cukup, terima kasih',null]];
function jaya(G){G.dialog('Pak Jaya, pemilik ruko','"Silakan dilihat-lihat. Kalau cocok, sewanya bisa mulai besok. Bekas perusahaan besar ini, umurnya lima hari."',[
 ['"Siapa yang menyewa minggu lalu?"',()=>{G.catat('sewa');G.dialog('Pak Jaya','"Anak muda, kemejanya licin, sopan sekali. Bayar tunai seminggu. KTP? Orang sesopan itu masa saya mintai KTP."',lagi(jaya,G))}],
 ['"Di pintu ada stiker CCTV."',()=>G.dialog('Pak Jaya','"Iya, stikernya. Kameranya menyusul, dari tahun 2019."',lagi(jaya,G))],
 ['"Usaha rukonya lancar, Pak?"',()=>{G.catat('utang');G.dialog('Pak Jaya','"Lancar menunggaknya. Tiga bulan cicilan. Yang menyewa terakhir itu saya kira jawaban doa, ternyata jawaban soal pilihan ganda."',lagi(jaya,G))}],
 ['Tidak jadi',null]])}
function sampah(G){G.dialog('Keranjang sampah','Perusahaan palsu, sampahnya asli. Pak Jaya mempersilakan, asal sekalian dibuang ke depan.',[
 ['Slip bank, nama pemilik rekeningnya luntur kena kopi',()=>{G.catat('slip');sampah(G)}],
 ['Daftar nama yang diremas',()=>{G.catat('undang');G.dialog('Daftar nama','Enam puluh lima nama, dicetak rapi. Nomor 41 dicoret pulpen, dan itu namamu. Catatan di pinggirnya: "Jangan. Sudah jadi detektif."',[['Perhatikan urutannya',()=>{G.catat('urut');sampah(G)}],['Kembali',()=>sampah(G)]])}],
 ['Bungkus makanan',()=>{G.kabar('Nasi kotak untuk hari pertama dan kedua. Hari ketiga cuma ada kerupuk.');sampah(G)}],
 ['Cukup',null]])}
function cuan(G){G.dialog('Coach Cuan','"Selamat datang di kantor pusat! Jangan injak kabelnya. Jangan lihat ke kiri juga. Mindset itu soal sudut kamera."',[
 ['"Kenapa kamu mengiklankan lowongan itu?"',()=>{G.catat('promo');G.dialog('Coach Cuan','"Saya dibayar, saya unggah. Ini buktinya, lima ratus ribu, dari rekening ujungnya 0417. Namanya disamarkan bank, cuma bintang-bintang. Saya kira itu penilaian."',lagi(cuan,G))}],
 ['"Siapa saja peserta webinarmu?"',()=>{G.catat('peserta');G.dialog('Coach Cuan','"Dua ratus dua belas orang! Lihat, ada yang namanya Bowo, mantan orang kantoran. Refund? Refund itu mindset miskin."',lagi(cuan,G))}],
 ['"Ini kamar kos, ya?"',()=>G.dialog('Coach Cuan','"Ini fase. Semua miliarder punya fase. Punya saya sudah jalan enam tahun."',lagi(cuan,G))],
 ['Tidak jadi',null]])}
KASUS[4]={
judul:'Kasus 4: Lolos tanpa melamar', ringkas:'Lolos tanpa melamar', honor:3500000,
biaya:[['Seragam olahraga anak',275000],['Token listrik',100000],['Iuran RT, disertai senyuman',50000],['Galon, sudah jadi tradisi',45000]],
temuan:{
 eja:'Undangan kerja untuk Bowo menulis namanya "Wibowoo", dengan dua huruf o.',
 tarif:'Biaya seragam dan tes kesehatan Rp750.000 per orang, dibayar tunai saat wawancara.',
 empat:'Di grup alumni, 40 orang mengaku ikut membayar.',
 ngaku:'Bu Vera bilang ia juga korban. Kuitansinya nomor 0160.',
 kado:'Oktober: Bu Vera mengumpulkan iuran kado perpisahan di rekeningnya, berakhiran 0417.',
 tono:'Pak Tono, sopir yang di-PHK, diundang tanpa ikut grup, ikut webinar, atau melamar.',
 phk:'Surat PHK Bowo, 31 Agustus: "Sdr. Wibowoo, nomor induk 10327".',
 cap:'Surat PHK Bowo dan surat PHK-mu ditandatangani dan dicap Bu Vera, HRD Grup Maju Mundur.',
 aktor:'Dimas, si pewawancara, dibayar Rp200.000 per hari. Perintahnya cuma lewat chat.',
 paket:'Daftar nama, cap, dan buku kuitansi dikirim ke Dimas dalam satu kardus.',
 setor:'Jumat 11 Desember Dimas menyetor uangnya ke bank, lalu mengosongkan ruko.',
 unggah:'Coach Cuan mengunggah lowongan itu pada 8 Desember dan menyebutnya "jalur orang dalam".',
 rekcuan:'Rekening webinar Coach Cuan berakhiran 0147.',
 slip:'Slip setoran 11 Desember: tunai Rp43.500.000 ke rekening berakhiran 0417.',
 undang:'Daftar di tempat sampah: 65 nama, satu dicoret. Yang dicoret namamu.',
 urut:'Daftar itu tidak urut abjad. Di depan tiap nama ada angka, misalnya "10327 Wibowoo".',
 bonggol:'Buku kuitansi di ruko: sobekan pertama nomor 0101, terakhir 0158. Sisanya utuh.',
 kursi:'Label di tumpukan kursi: disewa 60 buah.',
 sewa:'Ruko disewa seminggu dan dibayar tunai oleh anak muda berkemeja rapi.',
 utang:'Pak Jaya, pemilik ruko, menunggak cicilan tiga bulan.',
 promo:'Coach Cuan dibayar Rp500.000 untuk unggahan itu, dari rekening berakhiran 0417.',
 peserta:'Webinar Coach Cuan diikuti 212 orang. Bowo ada di daftarnya.',
 tekan:'Bekas tulisan di buku kosong: "Rabu 31, Kamis 27, kurang 6".',
 tinta:'Uji tinta cap PT palsu: violet, biru, dan minyak kayu putih. Sama dengan cap di surat PHK-mu.',
 sidik:'Uji sidik jari di lakban kardus: cocok dengan Dimas.'
},
jenis:{Lab:['tekan','tinta','sidik'],Benda:['undang','urut','bonggol','kursi'],Dokumen:['eja','tarif','kado','phk','cap','unggah','rekcuan','slip','promo','peserta']},
pola:[
 {t:'Korban yang benar-benar membayar...',angka:[50,0,80],satuan:'orang',j:58,b:[[['slip'],['tarif']],[['bonggol'],['slip','tekan']],[['tekan'],['undang','slip']]],foto:['img/ruko.jpg',.4,.58,4.5],cara:'Jangan percaya hitungan orang, sebagian malu mengaku. Hitung dari uangnya, nomornya, atau daftarnya.'},
 {t:'Otak penipuannya...',o:['Dimas, si pewawancara','Coach Cuan','Pak Jaya, pemilik ruko','Bu Vera, mantan HRD'],j:3,b:[[['kado'],['slip','promo']],[['ngaku'],['bonggol']],[['tinta'],['cap']]],foto:['img/ruko.jpg',.56,.6,5.5],cara:'Yang terlihat belum tentu yang menyuruh. Ikuti uangnya, tintanya, atau cerita yang nomornya tidak cocok.'},
 {t:'Nama para korban diambil dari...',o:['Peserta webinar Coach Cuan','Anggota grup alumni PHK','Arsip HRD Grup Maju Mundur','Pelamar di situs lowongan'],j:2,b:[[['eja'],['phk']],[['urut'],['tono','phk','eja']]],foto:['img/ruko.jpg',.25,.72,3],cara:'Cari ciri aneh di undangan atau daftarnya, lalu cari dokumen lama yang punya ciri yang sama.'}
],
uji:{
 tekan:{alat:'cahaya',jenis:'arsir',teks:['Rabu   31','Kamis  27','kurang  6'],opsi:['Rabu 37, Kamis 21, kurang 6','Rabu 31, Kamis 27, kurang 6','Rabu 31, Kamis 21, kurang 8'],jawab:1,syarat:S=>S.sampel.includes('buku'),belum:'Meja cahayanya siap, kertasnya belum ada. Di ruko mungkin ada kertas yang kelihatannya kosong.',judul:'Bekas tekanan di kertas kosong',ket:'Halaman atasnya disobek, tapi bekas pulpennya tembus. Gosok kertasnya dengan pensil, lalu pilih bacaanmu.',hasil:'tekan',teknik:'arsiran pensil 2B milik anakmu',cap:'Terbaca',arti:'Ada yang menghitung orang selama dua hari di ruko itu, lalu menyobek halamannya.',batas:'Bekas tekanan tidak punya tanda tangan. Yang menulis bisa siapa saja yang duduk di meja itu.'},
 tinta:{alat:'kromatograf',jenis:'spektrum',jawab:['violet','biru','putih'],zat:{violet:['Violet',[[20,.85,2.2],[44,.35,2.5]]],biru:['Biru kantor',[[33,.6,2.2],[58,.5,2.4]]],merah:['Merah stempel',[[26,.7,2],[70,.45,2.2]]],hitam:['Hitam pulpen',[[50,.8,2.6],[88,.4,2]]],putih:['Minyak kayu putih',[[78,.8,1.8]]],kopi:['Kopi saset',[[64,.75,2.6]]]},syarat:S=>S.sampel.includes('tinta'),belum:'Penanak nasinya siap, tintanya belum ada. Sisir meja di ruko dengan senter UV.',judul:'Kromatografi tinta cap',ket:'Tinta terpisah jadi warna penyusunnya. Nyalakan zat pembanding sampai garis biru mengikuti bentuk sampel.',hasil:'tinta',teknik:'kromatografi tinta dengan penanak nasi dan tisu makan',arti:'Cap PT palsu dan cap di surat PHK-mu memakai bantalan tinta yang sama. Pemiliknya pernah menumpahkan minyak kayu putih di situ.',batas:'Uji ini mengenali bantalan tintanya, bukan tangan yang memegang capnya. Lihat siapa yang biasa mencap surat itu.'},
 lakban:{alat:'mikroskop',jenis:'sidik',calon:[['Coach Cuan',27],['Pak Jaya',44],['Bu Vera',58],['Dimas',71]],jawab:3,syarat:S=>S.sampel.includes('lakban'),belum:'Mikroskopnya siap, sidik jarinya belum ada. Lakban itu lengket, dan di ruko banyak kardus.',judul:'Sidik jari di lakban',ket:'Pembandingnya dari benda yang pernah mereka pegang: kertas pengakuan Dimas, kunci Pak Jaya, brosur Coach Cuan, dan surat PHK-mu. Geser garis tengahnya: kalau cocok, garis kiri dan kanan selalu bersambung.',hasil:'sidik',teknik:'mikroskop pembanding hadiah ulang tahun',cap:'Cocok',arti:'Dimas yang mengemas kardus-kardus di ruko itu.',batas:'Yang mengemas belum tentu yang merencanakan.'}
},
feed:S=>[
 {id:'alumni',kasus:1,n:'Ikatan Alumni PHK',a:'@alumni.phk',w:'#4a3f6b',t:'Kami lolos seleksi kerja di PT Karya Gemilang Abadi tanpa pernah melamar. Bayar seragam Rp750.000. Hari pertama masuk, kantornya tinggal lakban. Sudah lapor, diminta fotokopi rangkap tujuh. Honor detektif Rp3.500.000, patungan dari sisa pesangon.',m:'61 rb suka, 9 rb komentar "saya juga"',b:'Ambil kasus ini'},
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.versi.final.fix',w:'#8a6d00',t:'Ditolak kerja 100 kali? Berarti kamu melamar 100 kali. SALAH MINDSET. Webinar "Lolos Tanpa Melamar", Rp250.000. Alumni kami sudah banyak yang lolos, entah ke mana.',m:'44 rb suka, satu di antaranya manusia',b:'Ikut webinar, Rp250.000'},
 {id:'satgas',mati:1,n:'Kabar Rejosantai',a:'@kabar.rejosantai',w:'#4a5d23',t:{umum:'Tikus yang dulu ditangkap Satgas kini jadi duta kejujuran kelurahan. Honornya dibayar dalam bentuk keju.',lapor:'Beras bantuan sudah dibagikan ulang, kali ini ditimbang di depan warga. Timbangannya sampai masuk berita.',suap:'Satgas Tikus membuka cabang di tiga kelurahan. Tikusnya didatangkan dari luar daerah.',gagal:'Satgas Tikus merayakan ulang tahun pertama lebih cepat sebelas bulan. Kuenya hilang, penyelidikan berjalan.'}[S.arsip[3]?.akhir]||'Gudang kelurahan mencari kucing baru. Yang lama naik jabatan.',m:'3.870 suka, 12 dari kucing',b:'Kabar warga'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, aku DITERIMA KERJA! Jadi brand ambassador, bayarannya exposure. Akhirnya ada yang mengerti nilaiku. Bisa bantu cek perusahaannya asli nggak?',m:'19 suka, ibunya bikin akun ketiga',b:'Terima exposure'}
],
lucu:{cuan:'Webinarnya macet di menit kedua. Kata Coach Cuan, itu simulasi hidup. Kas berkurang Rp250.000.',gratis:'Perusahaannya asli. Kevin yang palsu, ia menulis pengalaman kerja sepuluh tahun. Popularitas naik 1.'},
terima:{n:'Mbak Wulan, admin grup alumni',t:'"Kami belum melamar, tahu-tahu sudah lolos. Harusnya curiga di situ, ya. Ini undangannya, isi grup, iklan di Utas, dan pengakuan Dimas, yang mewawancarai kami. Sama surat PHK. Katanya kamu juga punya."'},
dok:{
 undangan:['Undangan kerja',G=>`<p class="ket">Difoto Bowo. Dikirim lewat kurir hari Senin, 7 Desember 2026.</p>`+G.baris([['Yth. Sdr. <b>Wibowoo</b>, selamat! Anda LOLOS seleksi PT Karya Gemilang Abadi.','eja'],['Posisi: Manajer Muda (Senior).','Muda dan senior sekaligus. Gajinya mungkin juga ada dan tiada.'],['Gaji: "kompetitif, sesuai doa orang tua".','Doanya sudah maksimal. Nominalnya belum.'],['Wawancara: Rabu 9 atau Kamis 10 Desember, Ruko Blok C7. Mulai kerja Senin 14 Desember.','Ruko Blok C7 tercatat. Kamu bisa ke sana naik motor.'],['Mohon membawa Rp750.000 tunai untuk seragam dan tes kesehatan. Kuitansi disediakan.','tarif'],['Tes kesehatannya: "Sehat?" "Sehat." "Lolos."','Lebih cepat dari antrean mana pun di negeri ini.']])],
 grup:['Grup alumni',G=>`<p class="ket">Grup "Alumni PHK Grup Maju Mundur (SEMANGAT)".</p>`+G.chat([['<b>Bu Vera</b> Teman-teman, iuran kado perpisahan Pak Satpam boleh ke rekening saya ya, ujungnya 0417. Seikhlasnya.<small>12 Okt</small>',0,'kado'],['<b>Pak Hadi</b> Yang mem-PHK kita ternyata ikut di-PHK juga. Selamat datang, Bu Vera.<small>12 Okt</small>',0,'Pesangon Bu Vera katanya "sedang diproses". Prosesnya sejak September.'],['<b>Mbak Wulan</b> Yang ikut bayar ke Blok C7 tolong angkat tangan. Sementara 40 orang ya.<small>14 Des</small>',0,'empat'],['<b>Pak Hadi</b> Saya tidak ikut kok. Teman saya. Teman dekat sekali.<small>14 Des</small>',0,'Teman dekatnya Pak Hadi kira-kira setinggi Pak Hadi.'],['<b>Bu Vera</b> Sabar ya semua. Saya juga kena, bayar juga. Kuitansi saya nomor 0160, saya simpan buat kenang-kenangan.<small>14 Des</small>',0,'ngaku'],['<b>Mbak Wulan</b> Ayah saya, Pak Tono, sopir kantor yang ikut di-PHK, juga dapat undangan. Padahal HP-nya cuma bisa buat telepon dan senter.<small>15 Des</small>',0,'tono'],['<b>Bu Tuti</b> Saya tidak di-PHK, cuma mau jualan risol.<small>15 Des</small>',0,'Bu Tuti ada di semua grup. Mungkin dia yang harus diselidiki.']])],
 phk:['Surat PHK',G=>`<p class="ket">Dua surat, satu tanggal: 31 Agustus 2026. Yang kedua dari laci mejamu sendiri.</p><h3>Surat untuk Bowo, PT Maju Mundur Sejahtera</h3>`+G.baris([['Kepada Yth. Sdr. <b>Wibowoo</b>, nomor induk 10327, staf administrasi.','phk'],['"Dengan berat hati, dan ringan tangan, kami melepas Saudara."','Berat hatinya tidak disertakan dalam lampiran.']])+`<h3 style="margin-top:16px">Surat untukmu, PT Jalan di Tempat</h3>`+G.baris([['"Anggaplah ini kesempatan bertumbuh."','Kamu memang bertumbuh. Ke samping, sejak kerja dari garasi.'],['Kedua perusahaan ini anggota Grup Maju Mundur, HRD-nya satu.','Beda gedung, beda lantai, satu nasib.'],['Tertanda dan dicap ungu: Vera, HRD Grup Maju Mundur.','cap'],['Mohon mengembalikan kartu akses, laptop, dan gelas.','Gelasnya masih kamu pakai. Itu satu-satunya perlawananmu.']])],
 dimas:['Pengakuan Dimas',G=>`<p class="ket">Dimas datang sendiri ke Mbak Wulan hari Selasa, membawa kemeja yang belum lunas.</p>`+G.baris([['"Saya melamar jadi aktor acara internal perusahaan. Dua ratus ribu sehari, perintahnya lewat chat. Saya kira ini latihan karyawan."','aktor'],['"Daftar nama, cap, sama buku kuitansi datang satu kardus. Saya tinggal pakai kemeja."','paket'],['"Jumat saya disuruh setor uangnya ke bank. Nomornya saya salin, namanya tidak saya baca. Habis itu ruko dikosongkan."','setor'],['"Nomor yang menyuruh saya sudah tidak aktif. Honor hari ketiga juga."','Korban nomor sekian. Yang ini korban sambil mewawancarai korban.'],['"Kata teman-teman, akting saya bagus sekali."','Semua korbannya setuju. Tidak ada yang bertepuk tangan.']])],
 iklan:['Iklan di Utas',G=>`<p class="ket">Unggahan Coach Cuan, Selasa 8 Desember 2026.</p>`+G.baris([['"BUKA LOWONGAN jalur orang dalam! PT Karya Gemilang Abadi. Saya jamin legit, saya sendiri belum pernah ke sana."','unggah'],['"Yang sudah dapat undangan, segera bayar. Rezeki tidak menunggu, saya juga tidak."','Kalimat terjujur Coach Cuan sepanjang tahun.'],['"Mau lolos lebih cepat? Ikut webinar saya, transfer ke rekening ujungnya 0147."','rekcuan'],['"Lokasi studio saya terbuka untuk calon member serius."','Alamat studionya tercatat. Kamu calon member yang sangat serius.']])]
},
lokasi:{
 ruko:{nama:'Ruko Blok C7',ket:'Kantor yang umurnya cuma lima hari. Pemiliknya mau membukakan',img:'img/ruko.jpg',potong:.3,alt:'Ruko kosong bekas kantor palsu: tumpukan kursi merah marun, meja lipat, keranjang sampah, dan pemilik ruko memegang kunci',tugas:'Pak Jaya mengira kamu calon penyewa. Periksa yang ditinggalkan, termasuk yang tidak terlihat.',
 uv:[['noda',57.8,61,'Tinta cap di meja, berpendar ungu. Kamu serap dengan tisu makan, masuk kantong. Uji di lab.',{sampel:'tinta'}],['sidik',66.3,50,'Sidik jari menempel di lakban kardus. Lakbannya kamu kelupas pelan-pelan. Bandingkan di mikroskop.',{sampel:'lakban'}],['tapak',54,82,'Jejak ratusan sepatu, semuanya disemir. Orang memang menyemir sepatu untuk hari pertama kerja.']],
 zona:[['pintu','Pintu ruko',0,22,20,38],['spanduk','Spanduk',42,1,29,19],['kipas','Kipas angin',40,30,5.5,23.5],['kursi','Tumpukan kursi',23.5,31.5,10,24],['kardus','Kardus',61,46.5,19,28],['kuitansi','Buku kuitansi',34,55.5,13,5.5],['buku','Buku tulis biru',47.2,54.5,8,4.5],['sampah','Keranjang sampah',19,65,15.5,32],['jaya','Pak Jaya',80.5,13,12.5,63]]},
 studio:{buka:S=>S.temuan.includes('unggah'),nama:'Studio Coach Cuan',ket:'"Terbuka untuk calon member serius"',img:'img/studio.jpg',alt:'Kamar kos sempit yang setengahnya disulap jadi studio mewah palsu',tugas:'Kamu masuk sebagai calon member. Tanya baik-baik, dan jangan tanda tangan apa pun.',
 uv:[['sidik',79,38,'Sidik jari di laptop, semuanya milik Coach Cuan. Seluruh timnya memang satu orang.'],['noda',93,30,'Noda di jas sewaan. Tiga penyewa, tiga jenis saus.']],
 zona:[['lampu','Lampu cincin',0,0,10.5,24],['mi','Kardus mi instan',1.5,26,15,40],['nasi','Penanak nasi',18.5,46,8,20],['kasur','Kasur',0,67,31,26],['mobil','Mobil sport',57.5,15,9,28],['piala','Piala',75,10,13,16],['laptop','Laptop',72,33,13.5,12],['jas','Jas cadangan',89,5,10.5,41],['cuan','Coach Cuan',40,24,17,64]]}
},
bensin:S=>['umum','lapor'].includes(S.arsip[3]?.akhir)?0:30000,
naik:S=>['umum','lapor'].includes(S.arsip[3]?.akhir)?'Ujang meminjamkan motor barunya. "Cicilannya saya yang bayar, bensinnya juga. Hati-hati, masih ada plastiknya."':'Sekali jalan Rp30.000. Bensin naik lagi, katanya menyesuaikan.',
aksi:{jaya,sampah,cuan,
 kursi:G=>G.catat('kursi'),kuitansi:G=>G.catat('bonggol'),
 buku:G=>{if(!G.S.sampel.includes('buku')){G.S.sampel.push('buku');G.simpan()}G.kabar('Buku tulisnya kosong, halaman pertamanya disobek. Kertas di bawahnya bergelombang. Masuk kantong, periksa di meja cahaya.')},
 kardus:G=>G.kabar('Labelnya "SERAGAM". Isinya koran bekas, dilipat rapi. Lakbannya lengket, dan biasanya lakban suka menyimpan sesuatu.'),
 spanduk:G=>G.kabar('Spanduk selamat datang, tulisannya sudah dilepas. Tinggal selamatnya, datangnya tidak.'),
 kipas:G=>G.kabar('Kipas anginnya masih berputar. Pegawai terakhir yang bertahan.'),
 pintu:G=>G.kabar('Di luar sudah sore. Tetangga ruko mengira kamu pegawai baru dan menatap iba.'),
 mobil:G=>G.kabar('Mobil sport, ukuran dua kali satu setengah meter. Ada bekas lipatan di kap mesinnya.'),
 lampu:G=>G.kabar('Lampu cincin. Satu-satunya cincin yang berani ia tunjukkan ke orang tuanya.'),
 mi:G=>G.kabar('Empat kardus mi instan. Portofolionya terdiversifikasi, ada rasa soto dan rasa kari.'),
 kasur:G=>G.kabar('Kasur tipis. Di sinilah passive income-nya bekerja saat ia tidur.'),
 laptop:G=>G.kabar('Tabel pemasukan dari webinar: 212 peserta. Tabel pengeluaran: sewa jas, sewa kursi, sewa optimisme.'),
 piala:G=>G.kabar('Piala "Coach Terbaik". Pialanya beli tiga, dapat empat.'),
 nasi:G=>G.kabar('Penanak nasi. Dipakai menanak nasi. Labmu jauh lebih maju.'),
 jas:G=>G.kabar('Jas cadangan, label sewanya masih tergantung. Kembali Kamis sebelum jam lima.')
},
tuju:()=>'bebas',
tugas:{},
petunjuk:(S,f)=>!f('eja')||!f('phk')?'Undangan sama surat PHK itu dibaca pelan-pelan, terutama namanya. Orang yang malas mengetik ulang biasanya menyalin salahnya juga.':!S.ruko?'Kantornya sudah kosong, bukan berarti tidak ada isinya. Aku saja tahu isi hidupmu dari isi kantong celana.':!f('slip')||!f('undang')?'Di ruko itu ada tempat sampah, kan? Orang selalu ingat mengunci pintu, tapi lupa membuang sampah.':!S.sampel.includes('buku')||!S.sampel.includes('tinta')?'Buku yang kosong itu coba dibawa pulang. Terus mejanya disenter, noda ungu itu bukan jus buah naga.':!S.studio?'Coach itu dibayar siapa buat pasang iklan? Tanya langsung. Orang seperti dia senang kalau ditanya soal uang.':!f('kado')||!f('ngaku')?'Baca lagi grupnya dari atas. Yang paling banyak menenangkan orang itu juga pernah minta transferan.':'Uangnya dibagi harga seragamnya, dapat berapa orang? Terus cocokkan nomor rekening dan nomor kuitansi. Teliti ya, angka 0417 dan 0147 itu beda orang.',
benar:'Yang membayar 58 orang, 18 di antaranya malu mengaku. Bu Vera menyalin nama mereka dari arsip HRD, lengkap dengan salah ketiknya, lalu menyewa Dimas dan Coach Cuan. Ia mem-PHK 65 orang, dan surat ke-66 untuknya sendiri, tanpa pesangon. "Penipu sungguhan punya rekening kedua," katanya pelan. "Saya baru pertama kali."',
adegan:'img/arsip.jpg',potong:1,
pilihan:G=>[
 ['lapor','Laporkan dengan semua bukti, malam ini juga',`Honor ${G.rp(G.honor())}. Uang korban disita dulu, dikembalikan kemudian.`],
 ['damai','Minta ia mengembalikan uangnya di depan semua korban',`Honor ${G.rp(G.honor()-500000)}, karena kamu ikut menyewa kursinya.`],
 ['suap','Terima tawarannya jadi Direktur Rekrutmen',G.S.arsip[3]?.akhir==='suap'?'Rp15.000.000. Katanya pengalamanmu di Satgas Tikus sangat relevan.':'Rp10.000.000, dan arsip itu masih menyimpan ribuan nama.']],
akhir:{
 lapor:{j:'Berkas rangkap tujuh',c:'Kali ini fotokopinya lengkap. Uang Rp43.500.000 disita sebagai barang bukti, lalu dikembalikan setelah tiga formulir dan satu meterai. Dimas jadi saksi, dan akhirnya dipuji karena bicara apa adanya. Grup Maju Mundur ditanya soal pesangon Bu Vera. Jawabannya masih diproses.',b:G=>G.honor(),p:16,i:12,k:[['@alumni.phk','Uang kembali. Seragamnya tidak ada, dan kami tidak kangen.'],['@dimas.aktor','Saya terbuka untuk peran lain, asal naskahnya halal.'],['@netizen.jeli','58 orang ditipu lowongan. Yang 65 orang ditipu perusahaan kapan diusut?']]},
 damai:{j:'Lima puluh delapan amplop',c:'Bu Vera berdiri di depan 60 kursi sewaan dan memanggil nama satu per satu, kali ini dengan ejaan yang benar. Ada yang marah, ada yang diam, ada yang menjabat tangannya. Pak Hadi menerima amplop untuk teman dekatnya. Sesudah itu mereka patungan pengacara, untuk menagih pesangon yang sama.',b:G=>G.honor()-500000,p:9,i:18,k:[['@bowo.sambal','Nama saya dipanggil benar. Rasanya seperti naik jabatan.'],['@alumni.phk','Nomor antrean satu untuk menggugat: Bu Vera sendiri.'],['@netizen.kecewa','Kok pada akur? Saya sudah telanjur emosi dari rumah.']]},
 suap:{j:'Selamat, Anda lolos',c:'Kantormu punya kursi baru, 60 buah. Undangan gelombang kedua dikirim hari Senin, dan kali ini namanya diketik dengan benar, atas saranmu. Coach Cuan memberimu ucapan selamat. Kamu mandi dua kali malam itu.',b:G=>G.S.arsip[3]?.akhir==='suap'?15000000:10000000,p:2,i:-40,k:[['@alumni.phk','Detektifnya tidak bisa dihubungi. Nomornya tidak aktif, seperti yang kemarin.'],['@coachcuan.versi.final.fix','Bangga lihat member saya sukses.'],['@anonim_0812','Rekrutmennya rapi. Kami butuh orang seperti kamu di tempat yang lebih tinggi.']]},
 gagal:{j:'Gelombang kedua',c:'Orang yang salah dimarahi seluruh grup selama seminggu. Pelaku yang asli ikut memarahinya, paling keras. Bulan berikutnya undangan baru datang ke 128 rumah. Nomor 41 masih namamu, dan kali ini tidak dicoret.',b:()=>0,p:-5,i:0,k:[['@coachcuan.versi.final.fix','Saya difitnah, webinar saya penuh. Terima kasih, semesta.'],['@pak.hadi','Teman dekat saya kena lagi.'],['@ibumu','Nak, kamu dapat undangan kerja. Ibu sudah bayarkan seragamnya.']]}},
terus:'Kasus kelima sedang disiapkan. Sementara itu, Pak Jaya menawarkan ruko kosongnya kepadamu. "Sewanya murah. Yang mahal reputasinya."'
};
}
