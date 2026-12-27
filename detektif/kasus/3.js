// Kasus 3: Tikus makan 36 karung
// Kunci logika: berasnya tidak hilang dari gudang, tapi tidak pernah masuk gudang.
// Karcis timbang 3.720 kg dikurangi berat kosong truk 2.320 kg = 1.400 kg = 28 karung @50 kg. Cocok dengan sisa 24 + dapur umum 4.
// Yang dibelokkan 60-28 = 32 karung = 1.600 kg, sama dengan pembelian toko hari Senin 30 November, saat truk berhenti di depannya.
// Jebakan: 60-24 = 36 karung = 1.800 kg, sama dengan pembelian toko hari Kamis, sehari setelah listrik gudang padam, dan Ujang beli motor hari itu.
// Pembelian Kamis itu langganan rutin dari UD Tani Makmur, dan 4 karung lainnya keluar resmi ke dapur umum.
// CCTV gudang hanya menyimpan sehari, jadi kedatangan beras hari Senin tidak bisa diputar ulang.
// Dalangnya Pak Sugeng: cap nomor 2 di tanda terima miliknya, dan seragam satgasnya jadi seminggu sebelum "tikusnya" ketahuan.
{
const lagi=(f,G)=>[['Tanya lagi',()=>f(G)],['Cukup, terima kasih',null]];
function ujang(G){G.dialog('Ujang, penjaga gudang','"Silakan diperiksa. Saya sudah ditanya empat kali, tikusnya belum sekali pun."',[
 ['"Tangannya kenapa?"',()=>{G.catat('kidal');G.dialog('Ujang','"Kejepit perangkap contoh, Senin 30 November. Pas yang kiri lagi. Saya kidal, jadi seminggu ini makan soto pun disuapi istri."',lagi(ujang,G))}],
 ['"Motor barunya bagus."',()=>{G.catat('kredit');G.dialog('Ujang','"Diantar Kamis kemarin. Cicilan 36 bulan, lebih lama dari kontrak kerja saya."',lagi(ujang,G))}],
 ['"Gemboknya kok tergores?"',()=>{G.catat('gores');G.dialog('Ujang','"Lampu depan mati dari Agustus. Tiap malam saya cari lubang kunci pakai perasaan."',lagi(ujang,G))}],
 ['Tidak jadi',null]])}
function rustam(G){G.dialog('Pak Rustam, pemilik toko','"Detektif? Kalau soal beras, saya cuma tahu harganya. Naik."',[
 ['"Karung di pojok itu dari mana?"',()=>G.dialog('Pak Rustam','"Karung bekas. Buat alas, buat keset, buat pertanyaan seperti ini."',lagi(rustam,G))],
 ['"Beras Sultan ini beras apa?"',()=>{G.catat('sultan');G.dialog('Pak Rustam','"Grade istana. Rp150.000 per lima kilo. Kantongnya emas, jadi rasanya ikut."',lagi(rustam,G))}],
 ['"Beli berasnya dari siapa?"',()=>G.dialog('Pak Rustam','"Semua ada di buku. Kalau bayarnya tunai, saya tanya berasnya, bukan orangnya."',lagi(rustam,G))],
 ['Tidak jadi',null]])}
function buku(G){G.dialog('Buku pembelian toko','Pak Rustam menyodorkannya sendiri. Menurutnya, yang dibayar tunai pasti beres. Tulisannya rapi dan angkanya bulat semua.',[
 ['Kamis 3 Desember: 1.800 kg, lunas',()=>{G.catat('kamis');buku(G)}],
 ['Senin 30 November, 12.40: 1.600 kg, tunai',()=>{G.catat('beli');buku(G)}],
 ['Buka halaman bulan lalu',()=>{G.catat('rutin');buku(G)}],
 ['Tutup buku',null]])}
KASUS[3]={
judul:'Kasus 3: Tikus makan 36 karung', ringkas:'Tikus makan 36 karung', honor:3000000,
biaya:[['SPP anak',350000],['Beras 10 kg, naik gara-gara tikus',165000],['Token listrik',100000],['Galon, masih',45000]],
temuan:{
 muat:'Surat jalan Senin 30 November, 10.05: gudang pusat memuat 60 karung, isi 50 kg per karung.',
 berhenti:'GPS truk: berhenti di Jalan Pasar pada Senin jam 11.40 sampai 12.55.',
 timbang:'Karcis jembatan timbang, Senin 13.35: berat truk dan muatannya 3.720 kg.',
 ttd:'Tanda terima Senin 14.10: "60 karung, lengkap", dengan tanda tangan atas nama Ujang.',
 cap:'Tanda terima 60 karung itu memakai cap gudang nomor 2.',
 puskes:'Ujang di puskesmas pada Senin jam 13.30 sampai 15.00. Gudang dijaga orang kelurahan.',
 terpal:'Saat Ujang kembali jam 15.10, karungnya sudah ditutup terpal. Ia tidak menghitung.',
 dapur:'Selasa 1 Desember: dapur umum mengambil 4 karung, ada tanda terimanya, cap nomor 3.',
 padam:'Listrik gudang padam Rabu malam, jam 01.00 sampai 03.00. CCTV ikut mati.',
 sisa:'Jumat 4 Desember, terpal dibuka: tersisa 24 karung.',
 klaim:'Pak Sugeng: Satgas Tikus baru dibentuk Jumat 4 Desember pagi, setelah beras diketahui hilang.',
 porsi:'Menurut Satgas, pelakunya sekitar 40 ekor tikus.',
 anggaran:'Anggaran Satgas Tikus Rp180.000.000.',
 patch:'Di jumpa pers, seragam Satgas sudah berbordir gambar tikus.',
 konveksi:'Konveksi Mbak Ning mengumumkan 12 seragam bordir tikus selesai pada 27 November.',
 kosong:'Iklan jual truk milik Dul, sopir pengantar beras: berat kosong 2.320 kg.',
 kredit:'Motor baru Ujang datang Kamis 3 Desember.',
 kidal:'Ujang kidal. Tangan kirinya diperban sejak Senin 30 November.',
 gores:'Gembok gudang penuh goresan.',
 pemegang:'Pemegang cap gudang: nomor 1 Ujang, nomor 2 Pak Sugeng, nomor 3 dapur umum.',
 karung:'Di toko Pak Rustam ada setumpuk karung kosong bergaris hijau, sama dengan karung di gudang.',
 sultan:'Pak Rustam menjual "Beras Sultan" Rp150.000 per 5 kg.',
 kupon:'Di dalam kantong Beras Sultan terselip kertas "Bantuan pangan, tidak untuk dijual".',
 beli:'Buku toko, Senin 30 November 12.40: beli beras 1.600 kg, tunai, asal tidak ditulis.',
 kamis:'Buku toko, Kamis 3 Desember: beli beras 1.800 kg.',
 rutin:'Tiap Kamis toko membeli 1.800 kg dari UD Tani Makmur, sudah sejak Oktober.',
 jejak:'Senter UV di lantai gudang: hanya ada jejak kaki kucing, tidak ada jejak tikus.',
 goresan:'Uji tulisan tangan: tanda tangan "Ujang" di tanda terima cocok dengan goresan Pak Sugeng.',
 butir:'Uji kromatografi Beras Sultan: beras bantuan ditambah pewangi pandan.'
},
jenis:{Lab:['jejak','goresan','butir'],Benda:['cap','sisa','patch','gores','karung','kupon','pemegang','kredit'],Dokumen:['muat','berhenti','timbang','ttd','puskes','dapur','padam','anggaran','konveksi','kosong','sultan','beli','kamis','rutin']},
pola:[
 {t:'Beras yang benar-benar masuk gudang...',angka:[30,0,60],satuan:'karung',j:28,b:[[['timbang'],['kosong']],[['sisa'],['dapur']]],foto:['img/gudang.jpg',.52,.48,2.2],cara:'Ada dua jalan. Timbang lalu kurangi, atau jumlahkan semua karung yang benar-benar pernah terlihat.'},
 {t:'Dalangnya...',o:['Tikus, sekitar 40 ekor','Ujang, penjaga gudang','Dul, sopir truk','Pak Sugeng, Ketua Satgas Tikus'],j:3,b:[[['cap'],['pemegang']],[['konveksi'],['klaim','patch']],[['goresan'],['ttd','puskes','kidal']]],foto:['img/pers.jpg',.36,.3,3,.75],cara:'Cari siapa yang mengesahkan sesuatu yang tidak benar, atau yang sudah bersiap sebelum kejadiannya.'},
 {t:'Sisa berasnya...',o:['Habis dimakan tikus','Diangkut dari gudang saat listrik padam','Dijual ke toko, dikemas jadi beras mahal','Disimpan untuk pemilihan'],j:2,b:[[['karung'],['beli','kupon','berhenti']],[['beli'],['kupon','berhenti']],[['butir'],['karung','beli','berhenti']]],foto:['img/gudang.jpg',.1,.9,3],cara:'Cari jejak beras itu di tempat lain, lalu cocokkan asalnya atau waktunya.'}
],
uji:{
 tulisan:{alat:'mikroskop',jenis:'tulisan',calon:[['Ujang',4],['Dul',17],['Pak Sugeng',29],['Pak Rustam',52]],jawab:2,syarat:S=>S.temuan.includes('ttd'),belum:'Belum ada tulisan yang perlu dibandingkan. Periksa surat pengiriman di berkas, terutama siapa yang menandatangani.',judul:'Tanda tangan di tanda terima',ket:'Pembandingnya tulisan lama tiap orang, dari buku jaga, surat jalan, surat anggaran, dan nota toko. Geser garis tengahnya: kalau penulisnya sama, goresannya selalu bersambung.',hasil:'goresan',teknik:'perbandingan tulisan tangan di bawah mikroskop mainan',cap:'Cocok',arti:'Yang menulis nama Ujang di tanda terima bukan Ujang.',batas:'Uji ini menunjukkan siapa yang menulis, bukan ke mana berasnya pergi.'},
 beras:{alat:'kromatograf',jenis:'spektrum',jawab:['bantuan','pandan'],zat:{bantuan:['Beras bantuan',[[22,.8,2.5],[48,.5,2.5]]],pulen:['Beras pulen',[[22,.5,2.5],[56,.8,2.5]]],ketan:['Beras ketan',[[30,.8,2.5],[66,.4,2.5]]],pandan:['Pewangi pandan',[[74,.9,2]]],vanila:['Vanila',[[63,.8,2]]],pemutih:['Pemutih',[[88,.7,2]]]},syarat:S=>S.sampel.includes('beras'),belum:'Penanak nasinya siap, untuk sekali ini dengan beras. Sampelnya belum ada, cari dengan senter UV di tempat beras itu dijual.',judul:'Kandungan Beras Sultan',ket:'Nyalakan zat pembanding sampai garis biru mengikuti bentuk sampel.',hasil:'butir',teknik:'kromatografi gas dengan penanak nasi, lalu nasinya dimakan',arti:'Beras Sultan itu beras bantuan yang diberi wangi.',batas:'Uji ini tidak memberi tahu kapan berasnya berpindah tempat.'}
},
feed:S=>[
 {id:'warga',kasus:1,n:'Patungan Warga Rejosantai',a:'@patungan.rejosantai',w:'#4a5d23',t:'36 karung beras bantuan hilang dari gudang kelurahan. Kata Satgas dimakan tikus, dalam empat hari. Terkumpul Rp3.000.000 dari 1.204 orang untuk menyewa detektif. Sumbangan terkecil Rp500, dengan pesan sepanjang dua layar.',m:'48 rb suka, trending nomor 1',b:'Ambil kasus ini'},
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.versi.final',w:'#8a6d00',t:'Tikus saja bisa menghabiskan 36 karung, masa kamu tidak bisa menghabiskan satu webinar? "Mindset Tikus", Rp250.000. Kuota terbatas, sisa 9.999.',m:'31 rb suka, 31 rb akun baru minggu ini',b:'Ikut webinar, Rp250.000'},
 {id:'gunawan',mati:1,n:'Info RW 07',a:'@info.rw07',w:'#2f6b4f',t:{umum:'Pak Gunawan mundur dari pencalonan untuk "fokus pada keluarga dan alas kaki". Terima kasih kepada detektif yang kantornya wangi jemuran.',damai:'Rak sandal masjid sekarang paling rapi se-kecamatan. Penjaganya Pak Gunawan, hafal ukuran kaki semua orang.',suap:'Selamat kepada Pak Gunawan, ketua RW terpilih. Program 100 hari pertama: pengadaan sandal kanan.',gagal:'Dicari: sandal kanan. Masih. Detektif yang kemarin katanya sedang "mendalami".'}[S.arsip[2]?.akhir]||'Ronda malam ini kelompok 3. Kelompok 3 mohon jangan pura-pura sakit lagi.',m:'1.102 suka, 88 orang mengirim gambar sandal',b:'Info warga'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, kucingku hilang. Warnanya oranye, badannya bulat, tidak punya motivasi. Bayarannya exposure, sekarang 402 followers.',m:'11 suka, rekor baru',b:'Terima exposure'}
],
lucu:{cuan:'Isi webinarnya: "Tikus tidak pernah menyerah." Kas berkurang Rp250.000. Kamu juga belum menyerah.',gratis:'Kucingnya baik-baik saja. Ia pindah kerja ke gudang beras. Popularitas naik 1.'},
terima:{n:'Bu Endah, bendahara patungan',t:'"Kami sudah patungan membeli kebenaran, tolong jangan kembaliannya saja. Ini berita, surat pengiriman, buku jaga, dan isi grup RT. Kalau pelakunya memang tikus, kami mau tahu tikus yang mana."'},
dok:{
 berita:['Berita jumpa pers',G=>`<p class="ket">Kabar Rejosantai, Jumat 4 Desember 2026.</p><h3>Satgas Tikus Amankan Satu Terduga</h3>`+G.foto('img/pers.jpg','Foto jumpa pers: pejabat berkacamata mengangkat kantong bukti berisi seekor tikus kecil',[['Terduga pelaku. Beratnya kira-kira sama dengan satu sendok nasi.','Kantong bukti',30,12,12,29],['patch','Bordir di lengan',65,38,6,11],['Lima perangkap tikus, masih diikat. Yang sudah dipasang cuma satu.','Perangkap',2,70,24,20],['patch','Tumpukan seragam',67,70,32,27]])+G.baris([['"Ini kejadian mendadak. Satgas baru saya bentuk tadi pagi, begitu beras diketahui hilang," kata Ketua Satgas, Pak Sugeng.','klaim'],['Menurut perhitungan Satgas, 36 karung habis dalam empat hari oleh "sekitar 40 ekor yang sangat berkomitmen".','porsi'],['Satgas mengajukan anggaran Rp180.000.000 untuk perangkap, seragam, dan studi banding.','anggaran'],['Tikus menolak berkomentar.','Hak untuk diam. Yang ini memakainya dengan baik.']])],
 surat:['Surat pengiriman',G=>`<p class="ket">Pengiriman beras bantuan, Senin 30 November 2026. Sopir: Dul.</p>`+G.baris([['10.05  Gudang pusat: muat 60 karung, @50 kg. Diperiksa, sesuai.','muat'],['GPS: berhenti 11.40 sampai 12.55, Jalan Pasar.','berhenti'],['Keterangan sopir: "Makan siang. Saya cuma menyetir, Pak/Bu. Buka baknya urusan yang punya surat."'.replace('Pak/Bu',G.S.g==='pria'?'Pak':'Bu'),'Makan siang satu jam lima belas menit. Pasti sotonya panas.'],['Karcis jembatan timbang, 13.35: berat total 3.720 kg.','timbang'],['14.10  Tanda terima gudang: 60 karung, lengkap. Tanda tangan: Ujang.','ttd'],['Cap basah di pojok tanda terima: GUDANG 2.','cap']])],
 jaga:['Buku jaga gudang',G=>`<p class="ket">Ditulis Ujang. Sejak Senin sore tulisannya miring semua.</p>`+G.baris([['Sen 30/11, 13.10  Tangan kejepit perangkap contoh. Ke puskesmas, antre 13.30 sampai 15.00. Gudang dijaga orang kelurahan dulu.','puskes'],['Sen 30/11, 15.10  Balik. Beras sudah datang, sudah ditutup terpal. Katanya jangan dibuka, nanti lembap.','terpal'],['Sel 1/12, 08.00  Dapur umum ambil 4 karung dari pinggir, terpalnya tidak dibuka semua. Tanda terima ada, cap 3.','dapur'],['Rab 2/12  Malam, jam 1 sampai jam 3, listrik padam. CCTV ikut tidur. Rekaman lama juga tidak ada, memorinya cuma kuat sehari.','padam'],['Kam 3/12  Tidak ada kejadian. Kucing tambah gemuk, padahal tidak menangkap apa-apa.','Kucing gemuk di gudang penuh tikus. Salah satu dari mereka tidak bekerja.'],['Jum 4/12, 07.30  Terpal dibuka. Tinggal 24 karung. Saya hitung tiga kali.','sisa']])],
 rt:['Grup RT 05',G=>`<p class="ket">Grup "RT 05 (YANG PENTING SAJA)".</p>`+G.chat([['<b>Mbak Ning Konveksi</b> Alhamdulillah 12 seragam bordir tikus sudah jadi. Yang mau pesan bordir hewan lain, japri ya.<small>27 Nov</small>',0,'konveksi'],['<b>Bu Tuti</b> Risol ready. Isi ayam, bukan tikus.<small>27 Nov</small>',0,'Bu Tuti pindah grup. Risolnya ikut.'],['<b>Dul</b> DIJUAL CEPAT truk saya. Pajak hidup, KIR hidup, berat kosong 2.320 kg. Alasan jual: capek.<small>28 Nov</small>',0,'kosong'],['<b>Pak RT</b> Beras bantuan datang Senin, 60 karung. Tolong jangan antre dari Minggu.<small>29 Nov</small>',0,'Tiga orang sudah antre dari Sabtu.'],['<b>Toko Rustam</b> READY Beras Sultan, grade istana. Rp150.000 per 5 kg. Kemasan emas, bisa buat kado.<small>1 Des</small>',0,'sultan'],['<b>Ujang</b> Motor sudah datang, terima kasih doanya. Yang mau pinjam, belum.<small>3 Des</small>',0,'kredit'],['<b>Bu Endah</b> Tikus apa yang makan beras sekalian karungnya?<small>4 Des</small>',0,'Pertanyaan yang tidak muncul di jumpa pers.']])]
},
lokasi:{
 gudang:{nama:'Gudang Kelurahan Rejosantai',ket:'Tempat beras disimpan, dan katanya dimakan',img:'img/gudang.jpg',potong:.25,alt:'Gudang besar yang hampir kosong, seekor kucing oranye tidur di atas tumpukan karung beras',tugas:'Periksa gudang dan penjaganya. Tikus pasti meninggalkan jejak.',
 uv:[['tapak',52,78,'',{catat:'jejak'}],['sidik',14.5,42,'Sidik jari di gembok, berlapis-lapis. Semuanya milik Ujang, ia membukanya tiap hari.'],['noda',19,85,'Kejunya berpendar. Tidak ada bulu, tidak ada darah, tidak ada tikus.']],
 zona:[['tumpukan','Tumpukan karung',28.5,37,46,24],['kucing','Kucing oranye',49,28.5,10,9],['gembok','Gembok pintu',10.5,30.5,7,14],['jebakan','Perangkap tikus',14,82,10,8],['tumpah','Beras tercecer',3,90,13,9],['ujang','Ujang',78.5,12,12.5,42],['stempel','Rak cap',91,48.5,8.5,10],['jurnal','Buku di meja',81,55.5,9.8,6]]},
 toko:{buka:S=>S.temuan.includes('berhenti'),nama:'Toko Beras Rustam, Jalan Pasar',ket:'Satu-satunya yang buka di titik truk itu berhenti',img:'img/toko.jpg',potong:.25,alt:'Toko beras tua dengan tumpukan kantong beras emas dan karung kosong bergaris hijau',tugas:'Pemiliknya ramah. Lihat-lihat dulu barangnya, terang maupun gelap.',
 uv:[['noda',12,55,'Kantong emasnya berpendar. Sejumput berasnya masuk kantong plastik. Uji di lab.',{sampel:'beras'}],['sidik',50,84,'Sidik jempol di timbangan. Letaknya persis di bawah piringannya.']],
 zona:[['emas','Kantong Beras Sultan',0,19,22,50],['karung','Karung kosong',0,69,39,31],['peti','Peti beras',23,49,49,20],['neraca','Timbangan',44,71,16,24],['rustam','Pak Rustam',56,13,17,32],['pembelian','Buku pembelian',58,45.3,13,4.5],['jahit','Mesin jahit karung',80,20,19,46]]}
},
bensin:S=>['umum','damai'].includes(S.arsip[2]?.akhir)?0:25000,
naik:S=>['umum','damai'].includes(S.arsip[2]?.akhir)?'Pak Takmir menitipkan kupon bensin. "Dari jamaah. Mereka sekarang pulang tidak pincang."':'Sekali jalan Rp25.000. Bensin ikut naik, belum jelas dimakan siapa.',
aksi:{
 ujang,rustam,pembelian:buku,
 tumpukan:G=>G.catat('sisa'),stempel:G=>{G.catat('pemegang');G.dialog('Rak cap','Tiga cap kayu, masing-masing berlabel dan digembok ke kotaknya. Kuncinya dibawa pemiliknya. Nomor 1: Ujang. Nomor 2: Pak Sugeng. Nomor 3: dapur umum. Yang nomor 2 tintanya paling baru.',[['Kembali',null]])},
 kucing:G=>G.kabar('Kucing gudang. Jabatannya pengendali tikus, prestasinya tidur di barang bukti.'),
 gembok:G=>G.catat('gores'),
 jebakan:G=>G.kabar('Satu perangkap, satu keju, nol tikus. Label harganya masih menempel: Rp4.500.000.'),
 tumpah:G=>G.kabar('Segenggam beras tercecer. Kalau ini sisa pesta 40 ekor, mereka sangat sopan.'),
 jurnal:G=>G.kabar('Buku jaga yang asli. Salinannya sudah ada di berkasmu, lengkap dengan noda kopinya.'),
 emas:G=>{G.catat('kupon');G.dialog('Kantong Beras Sultan','"Silakan dilihat isinya, namanya juga calon pembeli," kata Pak Rustam. Pitanya kamu buka sedikit. Berasnya biasa saja. Di antara butirannya terselip kertas kecil: "Bantuan pangan, tidak untuk dijual".',[['Ikat lagi pitanya',null]])},
 karung:G=>G.catat('karung'),
 peti:G=>G.kabar('Tiga peti, tiga harga, satu jenis beras.'),
 neraca:G=>G.kabar('Jarumnya mulai dari dua ons. Pembeli sudah berat sebelum belanja.'),
 jahit:G=>G.kabar('Mesin jahit karung. Setengah kantong emas masih terjepit, seperti ada yang buru-buru.')
},
tuju:()=>'bebas',
tugas:{},
petunjuk:(S,f)=>!f('timbang')||!f('kosong')?'Truk itu ditimbang, kan? Aku kalau menimbang anak sambil digendong, beratku dikurangi dulu. Berat truknya sendiri ada yang pernah menulis di grup RT.':!f('dapur')||!f('sisa')?'Baca buku jaganya pelan-pelan. Tidak semua karung yang keluar itu dicuri.':!S.gudang?'Gudangnya belum kamu datangi? Lihat ada apa di mejanya, jangan cuma mengelus kucingnya.':!f('berhenti')?'Sopirnya makan siang di mana? Kamu saja ditanya begitu tiap hari.':!S.toko?'Jalan Pasar itu ada toko berasnya. Truk beras berhenti di depan toko beras, masa kamu tidak penasaran?':!f('beli')||!f('karung')?'Di toko itu lihat karungnya, lalu cocokkan harinya di buku. Yang beli tiap minggu itu namanya langganan, bukan petunjuk.':!f('pemegang')||!f('cap')?'Orang bisa meniru tanda tangan. Tapi capnya bernomor, kan? Nomor berapa, dan siapa yang pegang?':'Kurangi berat truk dengan berat kosongnya, lalu bagi 50. Jangan cari siapa yang mengeluarkan beras, sebelum yakin berasnya pernah masuk.',
benar:'Truk itu cuma membawa 28 karung waktu ditimbang. Sebanyak 32 karung lebih dulu turun di toko Pak Rustam, lalu berganti baju jadi Beras Sultan. Pak Sugeng mencap tanda terima "60 karung, lengkap" selagi Ujang di puskesmas, dan seragam pembasmi tikusnya sudah jadi tiga hari sebelum berasnya berangkat. Tikusnya tidak bersalah. Pak Sugeng menutup pintu ruangannya. "Kita semua ini kan mencari makan. Tikus juga."',
pilihan:G=>[
 ['umum','Bongkar di jumpa pers kedua Satgas Tikus',`Honor ${G.rp(G.honor())}. Siarannya ditonton satu negara.`],
 ['lapor','Serahkan semua bukti ke inspektorat dan warga',`Honor ${G.rp(G.honor())}. Lebih sepi, tapi berasnya kembali dulu.`],
 ['suap','Terima jabatan Tenaga Ahli Satgas Tikus',G.S.arsip[2]?.akhir==='suap'?'Rp12.000.000. Pak Gunawan yang merekomendasikanmu. Katanya kamu "bisa diajak bicara".':'Rp8.000.000, dianggarkan sebagai "umpan".']],
akhir:{
 umum:{j:'Tikus dinyatakan bebas',c:'Di depan kamera kamu menaruh dua kertas: karcis timbang dan iklan truk. Seorang wartawan mengurangkannya keras-keras. Pak Sugeng menyebut selisihnya "penyusutan alami". Tikus dalam kantong dilepas dengan tepuk tangan, dan malam itu punya fanbase.',b:G=>G.honor(),p:25,i:8,k:[['@tikus.official','Nama baik keluarga kami akhirnya pulih.'],['@bu.endah.rt05','Sumbangan saya Rp500, puasnya Rp5 juta.'],['@netizen.jeli','32 karung bisa menyusut. Celana saya saja tidak.']]},
 lapor:{j:'Berasnya pulang dulu',c:'Inspektorat datang diam-diam hari Selasa. Beras di toko disita dan dibagikan sebelum sempat diberi pita emas lagi. Pak Sugeng dinonaktifkan, Ujang dipanggil untuk menerima permintaan maaf, dan tanda tangannya kali ini asli.',b:G=>G.honor(),p:10,i:16,k:[['@ujang.gudang','Tangan sudah sembuh. Terima kasih, Pak/Bu detektif.'],['@bu.endah.rt05','Beras sampai. Kantongnya emas, jadi kami simpan buat kado.'],['@netizen.kecewa','Kok nggak live? Popcorn saya telanjur jadi.']]},
 suap:{j:'Komitmen 40 ekor',c:'Laporan akhirmu menyimpulkan tikusnya "terorganisir dan kemungkinan bisa menyetir". Anggaran Satgas naik jadi Rp400 juta. Ujang dipindahkan ke pos parkir. Kamu dapat seragam bordir tikus, ukurannya pas sekali.',b:G=>G.S.arsip[2]?.akhir==='suap'?12000000:8000000,p:4,i:-35,k:[['@tikus.official','Kami bahkan tidak punya SIM.'],['@patungan.rejosantai','1.204 orang mau uangnya kembali. Terutama yang Rp500, pesannya sekarang empat layar.'],['@anonim_0812','Seragamnya cocok. Bulan depan ada yang lebih besar.']]},
 gagal:{j:'Tikus divonis bersalah',c:'Sidangnya selesai dalam sepuluh menit karena terdakwa tidak membantah. Satgas Tikus jadi lembaga permanen. Di Jalan Pasar, Beras Sultan habis terjual, dibeli warga yang jatah bantuannya hilang.',b:()=>0,p:-5,i:0,k:[['@tikus.official','Kami akan banding.'],['@bu.endah.rt05','Lain kali saya patungan beli kalkulator saja.'],['@ibumu','Nak, minimarketnya buka cabang. Dekat rumah.']]}
},
terus:'Kasus berikutnya: orang-orang yang lolos kerja tanpa pernah melamar.'
};
}
