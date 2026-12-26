// Kasus 1: Lembur jam 9 malam
{
const BANK=[
 ['25/08','GAJI PT MAJU MUNDUR SEJAHTERA','+7.200.000','gaji'],
 ['02/09','SPP SD ANAK','−350.000','Untuk SPP, ia tidak pernah telat. Dicatat dalam hati saja.'],
 ['14/09','MITRA NGEGAS','+86.000','setoran'],
 ['15/09','MITRA NGEGAS','+112.500','setoran'],
 ['25/09','TOKEN LISTRIK','−102.500','Token listrik. Penerangan, tapi bukan pencerahan.'],
 ['03/10','MITRA NGEGAS','+141.000','setoran'],
 ['19/10','TRF KE RINI, "gaji bulan ini"','−3.000.000','Ia tetap mengirim uang belanja. Tabungannya yang menipis.'],
 ['09/11','INDOAPRIL','−23.500','Kopi dan roti. Pelakunya lapar, itu saja.'],
 ['11/11','TRF KE SARI W., "kembalian"','−8.000','kembalian'],
 ['11/11','MITRA NGEGAS','+97.000','setoran']
];
function bapak(G){const {S,dialog,catat}=G,lagi=()=>bapak(G);
 dialog('Pemilik warkop',S.tanya?'"Mau tanya apa lagi? Kopinya belum dibayar, lho."':'"Kopi atau informasi? Dua-duanya tiga ribu."',[
  ['"Bapak itu sering ke sini?"',()=>{S.tanya=1;catat('warkop');dialog('Pemilik warkop','"Tiap malam. Datang pakai jaket oranye, terus ganti kemeja di belakang sebelum pulang. Saya kira model iklan deterjen."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])}],
  ['"Dia pernah datang dengan perempuan?"',()=>{S.tanya=1;dialog('Pemilik warkop','"Sering. Beda-beda. Bapak-bapak juga ada. Turun dari motor, bayar, pergi." Ia mengangkat bahu. "Saya tidak menghakimi."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])}],
  ['"Menurut Bapak, negara ini mau dibawa ke mana?"',()=>dialog('Pemilik warkop','Ia mengelap gelas yang sama selama dua menit. "Kopi saja, ya."',[['Tanya lagi',lagi],['Cukup, terima kasih',null]])],
  ['Tidak jadi',null]]);
}
KASUS[1]={
judul:'Kasus 1: Lembur jam 9 malam', ringkas:'Lembur jam 9 malam', honor:1500000,
biaya:[['SPP anak',350000],['Listrik garasi',150000],['Gas dan galon',45000]],
temuan:{
 langit:'Foto dikirim jam 21.04, tapi langit di jendela siang bolong.',
 kalender:'Kalender meja di foto menunjukkan Agustus. Sekarang November.',
 gaji:'Gaji dari PT Maju Mundur terakhir masuk 25 Agustus.',
 setoran:'Uang kecil masuk berkali-kali dari "Mitra NgeGas".',
 kembalian:'Bowo transfer Rp8.000 ke Sari W., keterangan "kembalian".',
 sari:'Bowo memanggil Sari "Kak", dan Sari menjanjikan bintang lima.',
 belang:'Tangan Bowo belang dan bajunya bau knalpot, padahal mengaku kerja di ruangan AC.',
 parfum:'Bau parfum di jaket Bowo berbeda-beda tiap malam.',
 jaket:'Jaket oranye tersampir di motor Bowo.',
 helm:'Motor Bowo selalu membawa dua helm.',
 kaus:'Di bagasi motor ada kaus basah keringat.',
 warkop:'Kata pemilik warkop, Bowo ganti kemeja di sini tiap malam sebelum pulang.'
},
pola:[
 {t:'Foto "lembur" itu sebenarnya...',o:['Diambil malam itu juga','Foto lama yang dikirim ulang','Buatan AI'],j:1,b:['langit','kalender']},
 {t:'Mbak Sari sebenarnya...',o:['Selingkuhan Bowo','Atasan di kantor','Penumpang Bowo','Penagih pinjol'],j:2,b:['sari','kembalian','helm','parfum']},
 {t:'Yang disembunyikan Bowo...',o:['Ia punya istri kedua','Ia kecanduan judi online','Ia sudah tidak ngantor dan jadi ojol','Ia ikut multi-level marketing'],j:2,b:['gaji','setoran','jaket','warkop','kaus','belang']}
],
feed:()=>[
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.asli.real',w:'#8a6d00',t:'Detektif pemula WAJIB tahu: ada metode dapat 100 klien/hari tanpa kerja. Kelas sisa 1 kursi (sejak 2021). Cuma Rp250.000!',m:'12 rb suka, 11,9 rb di antaranya akun tanpa foto',b:'Ikut kelas, Rp250.000'},
 {id:'rini',kasus:1,n:'Rini Sambal Bawang',a:'@rini.sambalbawang',w:'#b3322a',t:'Ada yang kenal detektif murah? Suamiku tiap malam bilang lembur dan kirim foto kantor. Tapi pulangnya bau knalpot dan ada chat dari "Mbak Sari". Aku bayar Rp1.500.000, uang hasil jualan sambal. Tolong jangan disuruh sabar.',m:'4.821 balasan, 4.700 di antaranya "cerai aja kak"',b:'Ambil kasus ini'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, bisa cariin sepatu aku yang hilang? Budget-nya exposure ya kak. Nanti aku tag, followers aku 312 loh.',m:'2 suka, dua-duanya ibunya',b:'Terima exposure'},
 {id:'sandal',n:'Takmir Masjid Al-Ikhlas',a:'@takmir.alikhlas',w:'#2f6b4f',t:'Dicari pelaku yang menukar 14 pasang sandal jamaah dengan sandal kiri semua. Ini bukan maling, ini pesan.',m:'9.204 suka, trending nomor 3',b:'Selesaikan kasus lain dulu',mati:1}
],
terima:{n:'Bu Rini',t:'"Saya kirim semua yang saya punya: foto lemburnya, mutasi rekening yang saya foto waktu dia mandi, dan chat Mbak Sari. Kata netizen dia selingkuh. Saya mau tahu yang sebenarnya."'},
dok:{
 foto:['Foto lembur',G=>`<p class="ket">Dari HP Bu Rini. Kamis, 12 November 2026</p><div class="chat"><div class="g aku">Mas, pulang jam berapa?<small>21.02</small></div><div class="g">Masih lembur, Dek. Nih fotonya.<small>21.04</small></div></div>`+G.foto('img/foto-lembur.jpg','Foto meja kantor yang dikirim Bowo',[['langit','Jendela',0,8,100,33],['Kopinya tinggal ampas. Seperti semangat kerja di hari Senin.','Cangkir',12,70,16,17],['Spreadsheet buram. Kolomnya sepertinya berjudul "sibuk".','Monitor',37,42,33,30],['kalender','Kalender',77,71,20,29],['Tumpukan kertas. Setiap kantor punya, tidak ada yang tahu isinya.','Kertas',0,58,24,23]])],
 bank:['Mutasi rekening',G=>`<p class="ket">Bank Rakyat Jelata, a.n. Bowo. Sentuh baris yang menurutmu penting.</p><div style="position:relative">${BANK.map((b,i)=>G.mutasi(b)+(i===0&&!G.S.bersih?G.coretan:'')).join('')}</div>`],
 sari:['Chat Mbak Sari',G=>`<p class="ket">Difoto dari HP Bowo. Selasa, 10 November 2026. Sentuh pesan yang janggal.</p>`+G.chat([['Mas, udah di depan? Aku pakai baju merah ya.',0,'Baju merah. Netizen langsung menyimpulkan. Kamu jangan.'],['Siap Kak, saya di lobi.',1,'sari'],['Jangan lupa punyaku yang kemarin ya Mas, biar aman.',0,'"Punyaku yang kemarin" bisa berarti apa saja. Cari buktinya di tempat lain.'],['Aman Kak, sudah saya cuci.',1,'Apa yang dicuci? Jangan menebak dulu.'],['Enak banget tadi, nggak kerasa tau-tau sampai. Nanti aku kasih bintang lima.',0,'sari']])],
 klien:['Cerita klien',G=>`<p class="ket">Catatan wawancara Bu Rini. Sentuh kalimat yang penting.</p>`+G.baris([['"Mas Bowo itu staf administrasi. Duduk seharian di ruangan AC."','Pernyataan klien. Simpan dulu, bandingkan dengan yang lain.'],['"Tapi tangannya belang sampai pergelangan, dan bajunya bau knalpot."','belang'],['"Bau parfumnya juga ganti-ganti. Senin melati, Selasa vanila, Rabu minyak angin."','parfum'],['"Kata tetangga itu pelet. Kata sepupu saya itu jin."','Dua ahli, dua pendapat. Tidak ada yang bisa masuk papan bukti.'],['"Dia suka mampir di warkop dekat stasiun, katanya menunggu macet reda."','Lokasi warkop tercatat. Kamu bisa ke sana naik motor.']])]
},
lokasi:{warkop:{nama:'Warkop dekat stasiun',ket:'Bu Rini bilang Bowo suka mampir di sana',img:'img/warkop.jpg',alt:'Warung kopi pinggir jalan pada malam hujan',tugas:'Amati warkop ini. Sentuh apa pun yang menurutmu janggal.',temuan:['jaket','helm','kaus','warkop'],
zona:[
 ['jaket','Jaket di setang',5.8,44,8,25],['helm','Helm di motor',14.2,54,9,26],['kaus','Bagasi motor',24,33,15,28],
 ['bowo','Pria di bangku',44.5,29.5,17.5,38],['bapak','Pemilik warkop',74,14,12,36],['stoples','Stoples camilan',58.5,37,15,13],['jalan','Jalan sepi',3,8,28,26]]}},
bensin:()=>30000, naik:'Bensin pulang pergi Rp30.000.',
aksi:{
 bapak,
 bowo:G=>G.kabar('Itu Bowo. Kalau kamu sapa sekarang, kasusnya bubar. Amati barang-barangnya saja.'),stoples:G=>G.kabar('Kacang, keripik, dan harapan. Semuanya melempem.'),jalan:G=>G.kabar('Jalannya kosong. Tidak ada kantor yang lampunya menyala.')
},
tuju:S=>S.temuan.length<3?'berkas':!S.warkop?'motor':S.temuan.length>=6?'papan':'berkas',
tugas:{berkas:'Periksa berkas Bu Rini. Sentuh detail yang janggal untuk mencatatnya.',motor:'Bowo sering nongkrong di sebuah warkop. Naik motor dan intai dia.'},
petunjuk:(S,f)=>!f('langit')&&!f('kalender')?'Itu foto katanya jam 9 malam? Coba kamu lihat ke luar jendelanya.':!f('gaji')&&!f('setoran')?'Kalau mau tahu isi hati orang, lihat mutasi rekeningnya. Kamu saja ketahuan beli mainan dari situ.':!S.warkop?'Duduk di garasi tidak akan ketemu apa-apa. Sana, intai orangnya. Pulangnya beli galon.':S.temuan.length<8?'Berkasnya sudah kamu baca semua? Jangan cuma foto. Omongan istrinya juga penting.':'Bukti harus nyambung sama tuduhannya. Jangan seperti kamu waktu menuduh aku menghabiskan kerupuk.',
benar:'Bowo tidak selingkuh. Ia kena PHK akhir Agustus, sama sepertimu. Sejak itu ia narik ojol, ganti kemeja di warkop, lalu pulang seolah habis lembur. Mbak Sari cuma penumpang. Sekarang Bowo menoleh dan melihatmu. "Tolong, jangan bilang istri saya dulu."',
pilihan:G=>[
 ['jujur','Ceritakan semuanya ke Bu Rini malam ini',`Honor ${G.rp(G.honor())}. Klien membayar untuk kebenaran.`],
 ['waktu','Beri Bowo waktu semalam untuk mengaku sendiri',`Honor ${G.rp(G.honor()-300000)}, karena laporanmu terlambat.`],
 ['suap','Minta Bowo membayar supaya kamu diam','Rp2.000.000 dari Bowo. Ia menjual helm dan harga dirinya.']],
akhir:{
 jujur:{j:'Kebenaran sampai duluan',c:'Bu Rini diam lama, lalu tertawa sambil menangis. "Jadi parfum minyak angin itu penumpang?" Besoknya Bowo mengantar pesanan sambal, bukan orang.',b:G=>G.honor(),p:12,i:8,k:[['@cerai.aja.kak','Aku tetap tim cerai sih, tapi oke.'],['@hrd.berhati','Kami turut prihatin. Silakan isi survei kepuasan PHK.'],['@ojol.sejati','Bintang lima buat detektifnya.']]},
 waktu:{j:'Semalam untuk mengaku',c:'Jam 6 pagi Bowo duduk di dapur dan bicara. Bu Rini memukulnya pakai serbet, lalu membuatkan sarapan. Laporanmu datang terlambat, dan tidak ada yang keberatan.',b:G=>G.honor()-300000,p:8,i:18,k:[['@rini.sambalbawang','Dia ngaku sendiri. Makasih ya, Pak/Bu Detektif.'],['@netizen.kecewa','Kok nggak ada labrak-labrakannya? Uang kuota saya balikin.'],['@pakar.rumah.tangga','Ini alasan saya belum menikah tapi sering memberi saran.']]},
 suap:{j:'Detektif juga butuh makan',c:'Bowo membayar dengan uang recehan narik seminggu. Bu Rini menerima laporan "tidak ditemukan kejanggalan". Seorang pejabat menyimpan nomormu: "Orang ini bisa diajak kerja sama."',b:()=>2000000,p:-4,i:-35,k:[['@rini.sambalbawang','Katanya bersih. Kok aku malah makin curiga ya.'],['@anonim_0812','Bakat seperti ini jarang. Boleh minta kartu nama?'],['@coachcuan.asli.real','Nah, ini baru mindset.']]},
 gagal:{j:'Kasus lepas',c:'Bu Rini membawa kasusnya ke dukun. Dukunnya menjawab benar dalam lima menit, karena ia langganan ojol Bowo.',b:()=>0,p:-3,i:0,k:[['@detektif.sofa','Dari awal aku udah tahu, tapi nggak bilang.'],['@dukun.terverifikasi','Buka cabang, terima mantan detektif.'],['@ibumu','Nak, tetangga ada lowongan di minimarket.']]}},
terus:'Kasus berikutnya: 14 sandal kiri di Masjid Al-Ikhlas.'
};
}
