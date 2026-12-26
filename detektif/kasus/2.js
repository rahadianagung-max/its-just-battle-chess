// Kasus 2: 14 sandal kiri
// Kunci logika: jam CCTV 12 menit lebih cepat (iqamah 19.05 menurut jadwal, 19.17 di CCTV).
// Sosok di CCTV jam 19.34 berarti kejadian sebenarnya jam 19.22, saat kultum.
// Jam 19.22: Darmo melayani QRIS, Yudi sedang live, Gunawan tidak ada di saf (foto 19.25).
{
const lagi=(f,G)=>[['Tanya lagi',()=>f(G)],['Cukup, terima kasih',null]];
function sandal(G){G.dialog('Barisan sandal','Sebelas pasang ditinggal di teras, tiga lagi terpaksa dipakai pulang. Semuanya kiri. Seperti rapat yang isinya cuma satu pendapat.',[
 ['Bandingkan sandal dalam satu pasang',()=>{G.catat('baru');sandal(G)}],
 ['Balik dan lihat solnya',()=>{G.catat('stiker');G.hud();sandal(G)}],
 ['Cukup',null]])}
function darmo(G){G.dialog('Pak Darmo, penjual sandal','"Saya tahu Bapak Ibu curiga sama saya. Sandal hilang, tukang sandal di depan. Saya juga bakal curiga."',[
 ['"Bapak untung besar malam ini?"',()=>G.dialog('Pak Darmo','"Orang pulang cuma punya sandal kiri, ya beli. Masa saya tolak? Saya sampai kehabisan nomor 41."',lagi(darmo,G))],
 ['"Bapak jual sandal kiri saja?"',()=>G.dialog('Pak Darmo','"Dagang itu sepasang. Kalau kiri semua, itu bukan dagang. Itu pengadaan."',lagi(darmo,G))],
 ['Tidak jadi',null]])}
function takmir(G){G.dialog('Pak Takmir','"Silakan diperiksa. Sudah saya larang jamaah menyentuh apa pun, kecuali sandal masing-masing."',[
 ['"Siapa yang paling Bapak curigai?"',()=>G.dialog('Pak Takmir','"Saya tidak mau berburuk sangka. Tapi daftarnya ada tiga orang, sudah saya ketik dan saya laminating."',lagi(takmir,G))],
 ['"CCTV-nya bisa dipercaya?"',()=>G.dialog('Pak Takmir','"Gambarnya bisa. Yang lain-lainnya, saya kurang paham. Dari dipasang belum pernah ada yang menyetel."',lagi(takmir,G))],
 ['Tidak jadi',null]])}
KASUS[2]={
judul:'Kasus 2: 14 sandal kiri', ringkas:'14 sandal kiri', honor:2000000,
biaya:[['Uang jajan anak',150000],['Kuota internet',100000],['Iuran RW',50000],['Galon lagi',45000]],
temuan:{
 jadwal:'Menurut jadwal masjid, azan jam 18.55 dan iqamah jam 19.05.',
 cctvjam:'Di rekaman CCTV, azan mulai jam 19.07 dan iqamah jam 19.17.',
 sosok:'CCTV jam 19.34: sosok bersarung dan berpeci memasukkan sandal ke karung.',
 qris:'Pak Darmo menerima pembayaran QRIS jam 19.20, 19.22, dan 19.25.',
 omzet:'Omzet Pak Darmo malam itu naik tiga kali lipat.',
 live:'Yudi siaran langsung tanpa putus jam 19.10 sampai 19.28, 2 km dari masjid.',
 konten:'Bulan lalu Yudi mengunggah video "social experiment" menukar sandal orang.',
 bolong:'Foto kultum jam 19.25: tempat Pak Gunawan di saf depan kosong.',
 kembali:'Foto kultum jam 19.33: Pak Gunawan duduk lagi di saf depan, berkeringat.',
 acara:'Enam menit setelah keluhan pertama, Pak Gunawan mengumumkan sandal gratis, tepat 14 pasang.',
 baru:'Tiap jamaah ditinggali dua sandal kiri: satu miliknya, satu lagi baru dan berwarna biru.',
 stiker:'Di sol sandal kiri yang baru ada bekas stiker "Peduli RW".',
 nota:'Nota pengadaan di posko: 50 pasang sandal, Rp15.000.000. Yang datang 100 sandal, kiri semua.',
 pasangan:'Sandal bantuan di posko berpasangan aneh: kirinya biru baru, kanannya bekas dan beda-beda.'
},
pola:[
 {t:'Sandal diambil pada jam...',o:['19.34, sesuai CCTV','19.22','19.46','19.05, saat iqamah'],j:1,b:['jadwal','cctvjam']},
 {t:'Orang yang alibinya runtuh di jam itu...',o:['Pak Darmo, penjual sandal','Yudi, kreator konten','Pak Gunawan, calon ketua RW'],j:2,b:['bolong']},
 {t:'Ia melakukannya untuk...',o:['Menaikkan penjualan sandal','Konten media sosial','Melengkapi sandal bantuan yang kiri semua','Membalas dendam ke takmir'],j:2,b:['nota','pasangan']}
],
feed:S=>[
 {id:'takmir',kasus:1,n:'Takmir Masjid Al-Ikhlas',a:'@takmir.alikhlas',w:'#2f6b4f',t:'Dicari pelaku yang menukar 14 pasang sandal jamaah dengan sandal kiri semua. Ini bukan maling, ini pesan. Honor Rp2.000.000, patungan 14 korban yang pulangnya pincang.',m:'9.204 suka, trending nomor 3',b:'Ambil kasus ini'},
 {id:'cuan',n:'Coach Cuan',a:'@coachcuan.asli.real',w:'#8a6d00',t:'Banyak yang tanya kenapa saya pindah akun. Itu REBRANDING. Webinar "Detektif Autopilot" tinggal Rp250.000, harga normal Rp249.000.',m:'13 rb suka, akun tanpa foto makin kompak',b:'Ikut webinar, Rp250.000'},
 {id:'rini2',mati:1,n:'Rini Sambal Bawang',a:'@rini.sambalbawang',w:'#b3322a',t:{jujur:'Update: suamiku sekarang antar sambal, bukan orang. Yang butuh detektif, aku rekomendasikan yang kantornya di garasi. Tahan bau galon.',waktu:'Update: Mas Bowo ngaku sendiri sambil nangis di dapur. Sambal terlaris minggu ini rasa Penyesalan. Detektifnya aku rekomendasikan.',suap:'Update: katanya suamiku bersih. Tapi kok helmnya hilang ya? Detektifnya juga susah dihubungi.',gagal:'Update: sudah ketemu jawabannya, dari dukun. Detektifnya baik sih, orangnya sopan.'}[S.arsip[1]?.akhir]||'Sambal baru, level pedasnya setara baca mutasi rekening.',m:'2.310 suka, 600 pesanan',b:'Klien lama'},
 {id:'gratis',n:'Kevin Kolaborasi',a:'@kevin.kolab',w:'#3d5a80',t:'Kak, aku lagi cari sandal kanan. Kalau ketemu kabarin ya. Budget masih exposure, tapi sekarang followers aku 315.',m:'3 suka, ada peningkatan',b:'Terima exposure'}
],
lucu:{cuan:'Webinarnya rekaman kelas yang kemarin. Kas berkurang Rp250.000.',gratis:'Sandal Kevin ada di kaki kirinya, dua-duanya. Popularitas naik 1.'},
terima:{n:'Pak Takmir',t:'"Tersangkanya tiga, alibinya tiga, dan semuanya mengaku tidak tahu. Saya kirim rekaman CCTV, catatan alibi, dan isi grup WA masjid. Tolong pelan-pelan, ini soal kehormatan. Dan soal kaki."'},
dok:{
 takmir:['Cerita takmir',G=>`<p class="ket">Wawancara Pak Takmir. Kejadian Jumat, 13 November 2026. Sentuh kalimat yang penting.</p>`+G.baris([['"Azan Isya jam 18.55, iqamah jam 19.05. Jam digital kami ikut jadwal, tidak pernah meleset."','jadwal'],['"Habis salam ada kultum, 19.15 sampai 19.35. Temanya amanah."','Kultum 20 menit tentang amanah. Ironinya dicatat terpisah.'],['"Jam 19.40 jamaah keluar, sandalnya kiri semua. Empat belas orang pulang jalannya miring."','Empat belas saksi, dan semuanya condong ke kanan.'],['"CCTV-nya hibah tahun lalu. Ada gambarnya saja saya sudah bersyukur."','CCTV hibah. Gambarnya bisa dipercaya. Yang lainnya, bandingkan dulu.'],['"Sandal kanannya kami cari sampai ke atap. Tidak ada."','Berarti dibawa pergi. Orang jarang mencuri sandal kanan untuk dipakai sendiri.']])],
 cctv:['Rekaman CCTV',G=>`<p class="ket">Kamera rak sandal. Jam yang tertulis adalah jam di layar CCTV.</p>`+G.foto('img/cctv.jpg','Gambar CCTV: sosok berpeci membungkuk di rak sandal',[['Rak sandal. Sebelum malam itu, isinya masih punya pasangan.','Rak',0,0,100,100],['sosok','Sosok',30,31,24,54]],'<span class="osd">KAMERA 2   13-11-2026   19:34</span>')+G.baris([['19:07  Muazin berdiri, pengeras suara menyala, azan','cctvjam'],['19:17  Iqamah, jamaah merapikan saf','cctvjam'],['19:34  Sosok berkarung di rak sandal, wajah tidak terlihat','sosok'],['19:52  Jamaah keluar, menunduk, lalu saling pandang','Momen ketika 14 orang sadar bersamaan. Sinematik, tapi bukan bukti.']])],
 alibi:['Alibi tersangka',G=>`<p class="ket">Jam di bagian ini berasal dari server bank dan aplikasi, jadi akurat.</p><h3>Pak Darmo, penjual sandal</h3>`+G.baris([['"Saya di lapak terus sampai tutup setengah delapan."','Pernyataan tersangka. Cocokkan dengan catatan pembayarannya.'],['Catatan QRIS lapak: 19.20, 19.22, 19.25. Setelah itu kosong.','qris'],['Omzet malam itu tiga kali lipat dari biasanya.','omzet']])+`<h3 style="margin-top:16px">Yudi, kreator konten prank</h3>`+G.baris([['"Aku lagi live di warung mie ayam, 2 km dari sana. Cek aja, penontonnya 14."','Empat belas penonton. Angka 14 mulai mencurigakan, tapi ini kebetulan.'],['Rekaman siaran langsung: 19.10 sampai 19.28, tanpa putus.','live'],['Video bulan lalu: "SOCIAL EXPERIMENT Tukar Sandal Orang (DIA NANGIS)"','konten']])+`<h3 style="margin-top:16px">Pak Gunawan, calon ketua RW</h3>`+G.baris([['"Saya di saf depan dari azan sampai kultum bubar. Tanya semua orang."','Semua orang menghadap depan. Coba cari foto dari grup WA.'],['Slogan kampanye: "Dari Kaki untuk Rakyat".','Slogan bukan bukti. Kalau iya, penjara sudah penuh.']])],
 wa:['Grup WA masjid',G=>`<p class="ket">Grup "Info Al-Ikhlas (JANGAN JUALAN)". Sentuh pesan yang penting.</p>`+G.chat([['<b>Admin</b> [foto kultum] Alhamdulillah penuh. Eh, saf depan bolong satu, Pak Gunawan ke mana?<small>19.25</small>',0,'bolong'],['<b>Bu Tuti</b> Mungkin ke belakang. Sekalian, yang mau pesan risol japri ya.<small>19.29</small>',0,'Nama grupnya jelas. Bu Tuti lebih jelas.'],['<b>Admin</b> [foto kultum] Nah, sudah balik. Paling depan, keringatan.<small>19.33</small>',0,'kembali'],['<b>Pak Hasan</b> SANDAL SAYA KIRI SEMUA<small>19.41</small>',0,'Keluhan pertama, jam 19.41. Capslock-nya bisa dimengerti.'],['<b>Mas Eko</b> Saya juga. Ini tanda akhir zaman atau tanda diskon?<small>19.42</small>',0,'Pertanyaan bagus, tapi bukan bukti.'],['<b>Pak Gunawan</b> Tenang, warga. Besok jam 8 pagi saya bagikan 14 pasang sandal gratis. Ada wartawan, mohon berpakaian rapi.<small>19.47</small>',0,'acara']])]
},
lokasi:{
 masjid:{nama:'Teras Masjid Al-Ikhlas',ket:'Tempat kejadian. Sandal kirinya masih di sana',img:'img/masjid.jpg',alt:'Teras masjid kampung pada malam hari dengan sebaris sandal',tugas:'Periksa tempat kejadian dan orang-orangnya.',temuan:['baru','stiker'],
 zona:[['sandal','Barisan sandal di teras',8.6,73.5,70,12.5],['rak','Rak sandal',3.4,22,14.3,48],['kamera','Kamera CCTV',10.8,0,5,9],['takmir','Pak Takmir',51,12.5,8.8,47],['darmo','Pak Darmo dan lapaknya',75,31,24.5,40]]},
 posko:{buka:S=>S.temuan.includes('stiker'),nama:'Posko Peduli RW',ket:'Tempat asal stiker di sol sandal',img:'img/posko.jpg',alt:'Posko RW berisi meja penuh sandal bantuan',tugas:'Posko sedang kosong. Lihat-lihat sebelum ada yang datang.',temuan:['nota','pasangan'],
 zona:[['meja','Meja sandal bantuan',19.8,43,53,17],['nota','Kertas di papan jepit',77.5,51,14,8.5],['hitung','Kalkulator',85.5,59.5,8,5.5],['kardus','Kardus',0,50,14,49],['karung','Karung putih',14.2,62,13,32],['bendera','Bendera',25,10,27.5,24],['tulis','Papan tulis',56,14,17.5,20]]}
},
bensin:S=>['jujur','waktu'].includes(S.arsip[1]?.akhir)?0:20000,
naik:S=>['jujur','waktu'].includes(S.arsip[1]?.akhir)?'Bowo menawarkan mengantar gratis. "Utang budi, Bos. Pakai helm yang wangi."':'Sekali jalan Rp20.000.',
aksi:{
 sandal,darmo,takmir,
 rak:G=>G.kabar('Raknya hampir kosong. Yang tersisa cuma debu dan rasa percaya.'),
 kamera:G=>G.kabar('Kameranya menyala. Jam di layarnya sepertinya mendahului zaman.'),
 meja:G=>G.catat('pasangan'),nota:G=>G.catat('nota'),
 kardus:G=>G.kabar('Sandal baru satu kardus. Kiri. Kiri. Kiri. Yang ini... kiri.'),
 karung:G=>G.kabar('Atasnya beras, bawahnya empat sandal bekas. Kanan semua, menunggu giliran ditata.'),
 hitung:G=>G.kabar('Angka terakhir di kalkulator: 300.000 per pasang. Mungkin solnya bisa internet.'),
 bendera:G=>G.kabar('Bendera merah putih. Satu-satunya yang lurus di ruangan ini.'),
 tulis:G=>G.kabar('Papan tulisnya kosong. Program kerjanya terbaca jelas.')
},
tuju:S=>S.temuan.length<4?'berkas':!S.masjid||S.temuan.includes('stiker')&&!S.posko||!S.temuan.includes('stiker')?'motor':S.temuan.length>=8?'papan':'berkas',
tugas:{berkas:'Baca berkasnya baik-baik. Jam di tiap bukti belum tentu cocok satu sama lain.',motor:'Saatnya ke lapangan. Pilih lokasi yang mau didatangi.'},
petunjuk:(S,f)=>!f('jadwal')||!f('cctvjam')?'Jam dinding kita saja beda sama jam di HP. Masa jam CCTV langsung kamu percaya?':!S.masjid?'Orang kehilangan sandal di masjid, kamu malah duduk di garasi. Sana, lihat sandalnya.':!f('stiker')?'Kalau mau tahu sandal itu punya siapa, lihat bawahnya. Aku selalu begitu kalau kamu beli sepatu, cari harganya.':!S.posko?'Stiker "Peduli RW" itu dari posko depan. Mereka peduli terus tiap mau pemilihan.':!f('bolong')?'Bilangnya di saf depan terus? Grup WA itu tahu segalanya, coba baca.':'Hitung selisih jam CCTV sama jadwal masjid. Terus lihat siapa yang tidak ada di tempatnya.',
benar:'Pak Gunawan memesan 50 pasang sandal bantuan dari keponakannya sendiri. Yang datang 100 sandal kiri. Supaya acara besok tetap jalan, ia keluar di tengah kultum dan menukar 14 sandal kanan jamaah dengan sandal kiri baru. Sekarang ia menarikmu ke pojok. "Kita ini sama-sama melayani masyarakat. Bisa dibicarakan."',
pilihan:G=>[
 ['umum','Bongkar di acara pembagian sandal, di depan wartawan',`Honor ${G.rp(G.honor())}. Popularitasmu bakal melonjak.`],
 ['damai','Serahkan ke takmir untuk musyawarah',`Honor ${G.rp(G.honor())}. Tidak viral, tapi semua orang bisa pulang bersandal.`],
 ['suap','Terima tawarannya jadi konsultan kampanye',G.S.arsip[1]?.akhir==='suap'?'Rp7.500.000. Ia sudah dengar reputasimu dari kasus Bowo.':'Rp5.000.000, dianggarkan sebagai "biaya sosialisasi alas kaki".']],
akhir:{
 umum:{j:'Simulasi kehilangan',c:'Kain penutup dibuka, dan 14 jamaah mengenali sandal kanannya sendiri. Pak Gunawan menyebutnya "simulasi kehilangan demi kewaspadaan warga". Klipnya ditonton dua juta kali. Slogannya diganti jadi "Melangkah Bersama, Satu Kaki Dulu".',b:G=>G.honor(),p:20,i:8,k:[['@pak.hasan','Sandal saya kembali. Kepercayaan saya belum.'],['@timses.gunawan','Beliau hanya ingin menguji CCTV. Hasilnya: kurang.'],['@netizen.jeli','14 sandal saja ketahuan. Yang triliunan kapan?']]},
 damai:{j:'Dijaga ketat',c:'Pak Gunawan mengembalikan 14 sandal kanan satu per satu sambil minta maaf. Hukumannya menjaga rak sandal selama sebulan. Rak itu belum pernah seaman ini, dan ia baru tahu nama-nama tetangganya.',b:G=>G.honor(),p:7,i:16,k:[['@takmir.alikhlas','Selesai baik-baik. Spanduknya kami pakai buat alas sandal.'],['@mas.eko','Dia hafal nomor sepatu saya sekarang. Agak terharu.'],['@netizen.kecewa','Lagi-lagi nggak ada ribut. Kota ini kenapa sih.']]},
 suap:{j:'Pelakunya angin kencang',c:'Siaran persmu menyebut pelakunya "angin kencang dari arah kanan". Pak Gunawan menang telak. Sisa 72 sandal kiri dianggarkan ulang tahun depan, sebagai pengadaan sandal kanan.',b:G=>G.S.arsip[1]?.akhir==='suap'?7500000:5000000,p:3,i:-35,k:[['@bmkg.kw','Kami tidak mencatat angin apa pun malam itu.'],['@takmir.alikhlas','Baik, terima kasih. Mulai besok sandal dibawa masuk saja.'],['@anonim_0812','Rapi. Ada proyek yang lebih besar, bisa ketemu?']]},
 gagal:{j:'Risiko ditanggung masing-masing',c:'Takmir memasang papan "Titip sandal, risiko ditanggung masing-masing". Besoknya Pak Gunawan membagikan 14 pasang sandal gratis, dan para korban heran kenapa sandal kanannya terasa akrab.',b:()=>0,p:-4,i:0,k:[['@pak.darmo.sandal','Saya dituduh, tapi omzet naik. Bingung harus marah atau bersyukur.'],['@pak.hasan','Sandal bantuannya enak. Kanannya sudah empuk.'],['@ibumu','Nak, lowongan di minimarket itu masih ada.']]}
},
terus:'Kasus ketiga sedang disiapkan. Sementara itu, kunci pagar dan sandalmu.'
};
}
