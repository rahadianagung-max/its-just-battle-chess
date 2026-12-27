// Kasus 1: Lembur jam 9 malam
// Kunci logika (jangan ditulis di catatan pemain, biar mereka yang menyimpulkan):
//   Foto: jam dari bayangan cangkir (10.30 pagi), bulan dari kalender tanpa judul (31 hari, mulai Sabtu, Senin tanggal 17 merah = Agustus).
//   Sari: Rp75.000 tiap Jumat = lima hari kali "S 15" di buku kecil. Helm hijau miliknya, itu yang dicuci.
//   Bowo: gaji berhenti 25 Agustus. Stiker oli 6.720 km dalam 56 hari = 120 km sehari, padahal kantornya cuma 9 km. Tangannya belang karena siang hari.
// Teori saingan yang sengaja dibuat masuk akal: selingkuh (Sari, parfum, mandi malam), judi (TOPUP dan CAIR DMP, buku angka), utang (dua orang berjaket hitam),
//   masih ngantor (setor tunai 25 September, transfer "gaji bulan ini"). Setor tunai itu hasil menjual sepeda.
{
const BANK=[
 ['25/08','PT MAJU MUNDUR SEJAHTERA','+7.200.000','gaji'],
 ['02/09','SPP SD ANAK','−350.000','Untuk SPP, ia tidak pernah telat.'],
 ['14/09','TOPUP DMP','−50.000','saldo'],
 ['15/09','CAIR DMP','+112.500','saldo'],
 ['18/09','TRF SARI W., "mingguan"','+75.000','langganan'],
 ['25/09','SETOR TUNAI','+5.000.000','tunai'],
 ['25/09','TOKEN LISTRIK','−102.500','Token listrik. Penerangan, tapi bukan pencerahan.'],
 ['03/10','CAIR DMP','+141.000','saldo'],
 ['19/10','TRF KE RINI, "gaji bulan ini"','−3.000.000','kirim'],
 ['30/10','CICILAN MOTOR','−680.000','Cicilan motor, telat sembilan hari. Dendanya lebih rajin dari yang punya motor.'],
 ['06/11','TRF SARI W., "mingguan"','+75.000','langganan'],
 ['09/11','INDOAPRIL','−23.500','Kopi dan roti. Pelakunya lapar, itu saja.'],
 ['11/11','TOPUP DMP','−50.000','saldo']
];
function bapak(G){const {S,dialog,catat}=G,lagi=()=>bapak(G);
 dialog('Pemilik warkop',S.tanya?'"Mau tanya apa lagi? Kopinya belum dibayar, lho."':'"Kopi atau informasi? Dua-duanya tiga ribu. Pelan-pelan saja, orangnya masih di kamar mandi. Saya kebetulan sedang melihat ke arah lain."',[
  ['"Bapak itu sering ke sini?"',()=>{S.tanya=1;catat('warkop');dialog('Pemilik warkop','"Tiap malam. Datang jam delapan, kusut. Keluar jam sembilan, rapi dan wangi. Habis dari mana, saya tidak tanya. Saya jualan kopi, bukan jualan kesimpulan."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])}],
  ['"Dia pernah datang dengan perempuan?"',()=>{S.tanya=1;catat('perempuan');dialog('Pemilik warkop','"Ada, yang helmnya hijau. Sering turun dari motornya di depan situ." Ia mengangkat bahu. "Saya tidak menghakimi. Pelanggan saya yang menghakimi."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])}],
  ['"Pernah ada yang mencari dia?"',()=>{S.tanya=1;catat('utang');dialog('Pemilik warkop','"Dua orang, jaket hitam. Sopan sekali. Saya paling takut sama orang yang sopan sekali."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])}],
  ['"Menurut Bapak, negara ini mau dibawa ke mana?"',()=>dialog('Pemilik warkop','Ia mengelap gelas yang sama selama dua menit. "Kopi saja, ya."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])],
  ['Tidak jadi',null]]);
}
function bagasi(G){G.dialog('Bagasi motor','Bagasinya sudah terbuka. Kamu cuma melihat, dan sedikit menggeser.',[
 ['Kaus yang digulung',()=>{G.catat('kaus');bagasi(G)}],
 ['Buku kecil bersampul biru',()=>{G.catat('catatan');bagasi(G)}],
 ['Stiker bengkel di balik jok',()=>{G.catat('oli');bagasi(G)}],
 ['Tutup pelan-pelan',null]])}
KASUS[1]={
judul:'Kasus 1: Lembur jam 9 malam', ringkas:'Lembur jam 9 malam', honor:1500000,
biaya:[['SPP anak',350000],['Listrik garasi',150000],['Gas dan galon',45000]],
temuan:{
 langit:'Foto lembur dikirim Kamis jam 21.04. Gedung di luar jendelanya terlihat jelas.',
 kalender:'Kalender di foto, judulnya cuma slogan: 31 hari, mulai hari Sabtu, dan Senin tanggal 17 merah.',
 kantor:'Kata Bu Rini, Bowo staf administrasi. Kantornya 9 km dari rumah, duduk seharian di ruangan AC.',
 belang:'Tangan Bowo gelap di bagian jari, terang dari pergelangan ke atas.',
 parfum:'Kata Bu Rini, bau parfum di jaket Bowo berganti tiap malam.',
 gaji:'25 Agustus: masuk Rp7.200.000 dari PT Maju Mundur Sejahtera.',
 kirim:'19 Oktober: Bowo mengirim Rp3.000.000 ke Bu Rini, keterangannya "gaji bulan ini".',
 tunai:'25 September: setor tunai Rp5.000.000 ke rekening Bowo.',
 saldo:'Sejak 14 September, rekening Bowo bolak-balik "TOPUP DMP" dan "CAIR DMP".',
 langganan:'18 September dan 6 November, dua-duanya Jumat: Sari W. mentransfer Rp75.000, "mingguan".',
 biasa:'Sari dan Bowo bertemu jam 7 pagi "di tempat biasa".',
 cuci:'Bowo mencuci sesuatu milik Sari.',
 jaket:'Jaket oranye di motor Bowo. Di kerahnya ada label "DMP".',
 helm:'Motor Bowo membawa dua helm. Yang hijau busanya masih lembap.',
 kaus:'Di bagasi motor ada kaus basah keringat.',
 catatan:'Buku kecil di bagasi: "S 15, H 12, T 20, S 15, H 12", berhalaman-halaman.',
 oli:'Stiker bengkel: ganti oli 14 September di km 21.400, lalu 9 November di km 28.120.',
 warkop:'Kata pemilik warkop, tiap malam Bowo datang kusut jam 8 dan keluar rapi jam 9.',
 perempuan:'Kata pemilik warkop, seorang perempuan berhelm hijau sering turun dari motor Bowo.',
 utang:'Kata pemilik warkop, dua orang berjaket hitam pernah mencari Bowo.',
 bayang:'Uji bayangan cangkir: cocok dengan matahari jam 10.30 pagi.',
 aroma:'Uji kromatografi jaket: melati, vanila, minyak angin, dan bensin.'
},
jenis:{Lab:['bayang','aroma'],Benda:['langit','kalender','jaket','helm','kaus','catatan','oli'],Dokumen:['gaji','kirim','tunai','saldo','langganan','biasa','cuci']},
pola:[ // b: daftar pasangan bukti yang sah, tiap pasangan [kelompok A, kelompok B]
 {t:'Foto "lembur" itu diambil...',o:['Malam itu juga','Pagi, di bulan Oktober','Sore, di bulan Agustus','Pagi, di bulan Agustus','Malam, di bulan Agustus'],j:3,b:[[['bayang'],['kalender']]],foto:['img/foto-lembur.jpg',.2,.84,2.6,.75],cara:'Satu bukti untuk jamnya, satu lagi untuk bulannya. Dua-duanya ada di dalam foto itu.'},
 {t:'Bagi Bowo, Mbak Sari itu...',o:['Selingkuhannya','Teman main judinya','Pelanggan jasa cucinya','Penagih utangnya','Penumpang langganannya'],j:4,b:[[['langganan'],['catatan','helm','biasa']]],foto:['img/warkop.jpg',.13,.6,4.2],cara:'Siapa membayar siapa, berapa, dan seberapa sering? Cari jejak yang menjelaskan angkanya.'},
 {t:'Yang disembunyikan Bowo...',o:['Masih ngantor, malamnya cari tambahan','Judi online sejak September','Tidak ngantor lagi, seharian di jalan','Dikejar utang, tiap malam bersembunyi','Punya rumah kedua'],j:2,b:[[['gaji'],['belang','oli','saldo']],[['kantor'],['belang','oli']],[['oli'],['belang','aroma']]],foto:['img/warkop-bowo.jpg',.53,.47,4],cara:'Bandingkan yang seharusnya dengan yang terjadi: uang yang berhenti datang, jarak yang ditempuh, atau bekas di badannya.'}
],
uji:{
 bayangan:{alat:'cahaya',jenis:'bayangan',foto:'img/foto-lembur.jpg',jawab:630,syarat:S=>S.temuan.includes('langit'),belum:'Belum ada foto yang perlu diukur. Di berkas Bu Rini ada foto lembur. Catat dulu jendelanya.',judul:'Analisis bayangan cangkir',ket:'Bayangan di foto menunjukkan posisi matahari. Geser jamnya sampai bayangan simulasi menutup bayangan aslinya.',hasil:'bayang',teknik:'fotogrametri, busur derajat, dan satu cangkir',cap:'Waktu terukur',arti:'Cahaya yang jatuh ke cangkir itu datang dari matahari jam setengah sebelas pagi.',batas:'Bayangan menunjukkan jam, bukan tanggal.'},
 jaket:{alat:'kromatograf',jenis:'spektrum',jawab:['melati','vanila','angin','bensin'],zat:{melati:['Melati',[[18,.7,2],[41,.35,2.5]]],vanila:['Vanila',[[27,.5,2],[63,.8,2.2]]],sambal:['Sambal bawang',[[24,.7,2],[58,.5,2.5]]],angin:['Minyak angin',[[12,.9,1.6],[35,.55,2]]],bensin:['Bensin',[[52,.6,3],[74,.9,3]]],deterjen:['Deterjen',[[47,.6,2.2],[90,.7,2]]]},syarat:S=>S.sampel.includes('jaket'),belum:'Penanak nasinya siap, sampelnya belum ada. Sisir warkop dengan senter UV, mulai dari barang yang tiap hari dipakai Bowo.',judul:'Kromatografi jaket oranye',ket:'Tiap zat punya puncak sendiri. Nyalakan zat pembanding sampai garis biru mengikuti bentuk sampel.',hasil:'aroma',teknik:'kromatografi gas dengan penanak nasi',arti:'Empat zat menempel di punggung jaket itu. Sumbernya lebih dari satu.',batas:'Uji ini tidak tahu siapa pemakainya, atau kenapa baunya bisa menempel di situ.'}
},
feed:()=>[
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.asli.real',w:'#8a6d00',t:'Detektif pemula WAJIB tahu: ada metode dapat 100 klien/hari tanpa kerja. Kelas sisa 1 kursi (sejak 2021). Cuma Rp250.000!',m:'12 rb suka, 11,9 rb di antaranya akun tanpa foto',b:'Ikut kelas, Rp250.000'},
 {id:'rini',kasus:1,n:'Rini Sambal Bawang',a:'@rini.sambalbawang',w:'#b3322a',t:'Ada yang kenal detektif murah? Suamiku tiap malam bilang lembur dan kirim foto kantor. Tapi parfumnya ganti-ganti, dan ada chat dari "Mbak Sari". Aku bayar Rp1.500.000, uang hasil jualan sambal. Tolong jangan disuruh sabar.',m:'4.821 balasan, 4.700 di antaranya "cerai aja kak"',b:'Ambil kasus ini'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, bisa cariin sepatu aku yang hilang? Budget-nya exposure ya kak. Nanti aku tag, followers aku 312 loh.',m:'2 suka, dua-duanya ibunya',b:'Terima exposure'},
 {id:'sandal',n:'Takmir Masjid Al-Ikhlas',a:'@takmir.alikhlas',w:'#2f6b4f',t:'Pengumuman: CCTV hibah sudah terpasang di rak sandal. Insyaallah mulai sekarang sandal jamaah aman.',m:'87 suka, semuanya mengaminkan',b:'Belum ada kasus',mati:1}
],
terima:{n:'Bu Rini',t:'"Saya kirim semua yang saya punya: foto lemburnya, mutasi rekening yang saya foto waktu dia mandi, dan chat Mbak Sari. Kata netizen dia selingkuh. Saya mau tahu yang sebenarnya."'},
dok:{
 foto:['Foto lembur',G=>`<p class="ket">Dari HP Bu Rini. Kamis, 12 November 2026</p><div class="chat"><div class="g aku">Mas, pulang jam berapa?<small>21.02</small></div><div class="g">Masih lembur, Dek. Nih fotonya.<small>21.04</small></div></div>`+G.foto('img/foto-lembur.jpg','Foto meja kantor yang dikirim Bowo',[['langit','Jendela',0,8,100,33],['Kopinya tinggal ampas. Seperti semangat kerja di hari Senin.','Cangkir',12,70,16,17],['Spreadsheet buram. Kolomnya sepertinya berjudul "sibuk".','Monitor',37,42,33,30],['kalender','Kalender',77,71,20,29],['Tumpukan kertas. Setiap kantor punya, tidak ada yang tahu isinya.','Kertas',0,58,24,23]])],
 bank:['Mutasi rekening',G=>`<p class="ket">Bank Rakyat Jelata, a.n. Bowo. Sentuh baris untuk mencatatnya.</p><div style="position:relative">${BANK.map((b,i)=>G.mutasi(b)+(i===0&&!G.S.bersih?G.coretan:'')).join('')}</div>`],
 sari:['Chat Mbak Sari',G=>`<p class="ket">Difoto dari HP Bowo. Selasa, 10 November 2026.</p>`+G.chat([['Mas, besok jam 7 kayak biasa ya. Aku pakai baju merah.',0,'biasa'],['Siap. Saya di tempat biasa.',1,'biasa'],['Punyaku yang kemarin udah dicuci?',0,'cuci'],['Sudah. Wangi lagi.',1,'cuci'],['Makasih, Mas. Jangan bilang yang lain, nanti pada minta juga.',0,'Rahasia berdua. Menurut netizen, ini sudah cukup untuk labrak.']])],
 klien:['Cerita klien',G=>`<p class="ket">Catatan wawancara Bu Rini.</p>`+G.baris([['"Mas Bowo itu staf administrasi. Kantornya dekat, cuma 9 km. Duduk seharian di ruangan AC."','kantor'],['"Tangannya belang, saya kira dia kebanyakan cuci piring. Ternyata dia tidak pernah cuci piring."','belang'],['"Bau parfumnya juga ganti-ganti. Senin melati, Selasa vanila, Rabu minyak angin."','parfum'],['"Kata tetangga itu pelet. Kata sepupu saya itu jin."','Dua ahli, dua pendapat. Dua-duanya minta mahar.'],['"Dia suka mampir di warkop dekat stasiun, katanya menunggu macet reda. Saya tidak berani ke sana sendiri, nanti dia tahu."','Lokasi warkop tercatat. Kamu bisa ke sana naik motor. Wajahmu belum ia kenal.']])]
},
lokasi:{warkop:{nama:'Warkop dekat stasiun',ket:'Bu Rini bilang Bowo suka mampir di sana',img:'img/warkop.jpg',alt:'Warung kopi pinggir jalan pada malam hujan. Bangkunya kosong, kopinya masih setengah',tugas:'Bowo sedang di kamar mandi belakang. Periksa motornya dan tanya pemilik warkop sebelum ia keluar.',
uv:[['noda',10,57,'Noda berpendar di jaket oranye. Sampelnya masuk kantong plastik, bekas bungkus kerupuk. Uji di lab.',{sampel:'jaket'}],['sidik',72,50,'Sidik jari di meja warkop. Ratusan, dan semuanya berminyak gorengan.'],['noda',60,72,'Noda kopi berbentuk pulau. Indah, tapi bukan barang bukti.']],
zona:[
 ['jaket','Jaket di setang',5.8,44,8,25],['helm','Helm di motor',14.2,54,9,26],['bagasi','Bagasi motor',24,33,15,28],
 ['bangku','Bangku kosong',43.5,62,36,22],['pintu','Pintu kamar mandi',42.5,18,6,39],['bapak','Pemilik warkop',74,14,12,36],['stoples','Stoples camilan',58.5,37,15,9.5],['kopi','Kopi di meja',65,46.8,4.6,7.5],['jalan','Jalan sepi',3,8,28,26]]}},
bensin:()=>30000, naik:'Bensin pulang pergi Rp30.000.',
aksi:{
 bapak,bagasi,
 bangku:G=>G.kabar('Bangkunya basah semua, kecuali satu tempat duduk.'),kopi:G=>G.kabar('Kopinya tinggal setengah dan masih hangat. Peminumnya pasti kembali, jadi jangan lama-lama.'),pintu:G=>G.kabar('Ada guyuran air, lalu suara orang berlatih kalimat. "Capek, Dek. Rapatnya lama." Diulang tiga kali.'),stoples:G=>G.kabar('Kacang, keripik, dan harapan. Semuanya melempem.'),jalan:G=>G.kabar('Jalannya kosong. Tidak ada kantor yang lampunya menyala.')
},
tuju:S=>S.temuan.length<3?'berkas':!S.warkop?'motor':'bebas',
tugas:{berkas:'Periksa berkas Bu Rini. Sentuh apa pun untuk mencatatnya.',motor:'Bowo suka mampir di sebuah warkop. Naik motor dan periksa ke sana.'},
petunjuk:(S,f)=>!f('langit')||!f('kalender')?'Fotonya jangan dilihat mejanya saja. Lihat jendelanya, lihat juga benda kecil di pojok.':!S.warkop?'Duduk di garasi tidak akan ketemu apa-apa. Sana, intai orangnya di warkop. Pulangnya beli galon.':!f('bayang')?'Cangkir di foto itu ada bayangannya. Coba ukur di lab. Setrikanya pindahkan dulu.':!f('oli')||!f('catatan')?'Isi hati laki-laki itu ada di bagasi motornya. Punyamu isinya jas hujan sobek.':!f('gaji')||!f('langganan')?'Mutasinya baca pelan-pelan. Siapa yang rutin mengirim uang, dan siapa yang tidak pernah muncul lagi?':'Selisih kilometer di stiker oli itu dibagi jumlah harinya. Terus Rp75.000 itu dibagi lima. Hitung sendiri ya, aku sedang marah soal galon.',
benar:'Bowo tidak selingkuh, dan tidak berjudi. Ia kena PHK akhir Agustus, sama sepertimu. Sejak itu ia narik ojol 120 km sehari, mandi di warkop, lalu pulang seolah habis lembur. DMP itu Dompet Mitra Pengemudi, dan Mbak Sari penumpang langganannya. Malam berikutnya kamu duduk di sebelahnya. "Tolong, jangan bilang istri saya dulu."',
adegan:'img/warkop-bowo.jpg',
pilihan:G=>[
 ['jujur','Ceritakan semuanya ke Bu Rini malam ini',`Honor ${G.rp(G.honor())}. Klien membayar untuk kebenaran.`],
 ['waktu','Beri Bowo waktu semalam untuk mengaku sendiri',`Honor ${G.rp(G.honor()-300000)}, karena laporanmu terlambat.`],
 ['suap','Minta Bowo membayar supaya kamu diam','Rp2.000.000 dari Bowo. Ia menjual helm dan harga dirinya.']],
akhir:{
 jujur:{j:'Kebenaran sampai duluan',c:'Bu Rini diam lama, lalu tertawa sambil menangis. "Jadi parfum minyak angin itu penumpang?" Besoknya Bowo mengantar pesanan sambal, bukan orang.',b:G=>G.honor(),p:12,i:8,k:[['@cerai.aja.kak','Aku tetap tim cerai sih, tapi oke.'],['@hrd.berhati','Kami turut prihatin. Silakan isi survei kepuasan PHK.'],['@ojol.sejati','Bintang lima buat detektifnya.']]},
 waktu:{j:'Semalam untuk mengaku',c:'Jam 6 pagi Bowo duduk di dapur dan bicara. Bu Rini memukulnya pakai serbet, lalu membuatkan sarapan. Laporanmu datang terlambat, dan tidak ada yang keberatan.',b:G=>G.honor()-300000,p:8,i:18,k:[['@rini.sambalbawang','Dia ngaku sendiri. Makasih ya, Pak/Bu Detektif.'],['@netizen.kecewa','Kok nggak ada labrak-labrakannya? Uang kuota saya balikin.'],['@pakar.rumah.tangga','Ini alasan saya belum menikah tapi sering memberi saran.']]},
 suap:{j:'Detektif juga butuh makan',c:'Bowo membayar dengan uang recehan narik seminggu. Bu Rini menerima laporan "tidak ditemukan kejanggalan". Seorang pejabat menyimpan nomormu: "Orang ini bisa diajak kerja sama."',b:()=>2000000,p:-4,i:-35,k:[['@rini.sambalbawang','Katanya bersih. Kok aku malah makin curiga ya.'],['@anonim_0812','Bakat seperti ini jarang. Boleh minta kartu nama?'],['@coachcuan.asli.real','Nah, ini baru mindset.']]},
 gagal:{j:'Kasus lepas',c:'Bu Rini membawa kasusnya ke dukun. Dukunnya menjawab benar dalam lima menit, tapi tidak mau bilang tahu dari mana. Katanya rahasia perusahaan.',b:()=>0,p:-3,i:0,k:[['@detektif.sofa','Dari awal aku udah tahu, tapi nggak bilang.'],['@dukun.terverifikasi','Buka cabang, terima mantan detektif.'],['@ibumu','Nak, tetangga ada lowongan di minimarket.']]}},
terus:'Kasus berikutnya: 14 sandal kiri di Masjid Al-Ikhlas.'
};
}
