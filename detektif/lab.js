// Lab forensik: lima alat yang dioperasikan pemain sendiri. Isi tiap uji ada di kasus/N.js (bagian `uji`).
{
const acak=s=>()=>{s|=0;s=s+0x6D2B79F5|0;let t=Math.imul(s^s>>>15,1|s);t=t+Math.imul(t^t>>>7,61|t)^t;return((t^t>>>14)>>>0)/4294967296};
const lengket=(f,w,h)=>{const c=document.createElement('canvas');c.width=w;c.height=h;f(c.getContext('2d'),w,h);return c};
const jamnya=m=>Math.floor(m/60)+'.'+String(m%60).padStart(2,'0');
const W=560,H=360;

/* sidik jari: garis papiler dari medan fase, tiap minutiae adalah satu cabang garis */
function sidik(benih,kotor){const r=acak(benih),cx=W/2+(r()-.5)*70,cy=H*.44+(r()-.5)*50,w=13+r()*3,miring=(r()-.5)*.5,lingkar=benih%2,g=[r()*6,r()*6],m=Array.from({length:7},()=>[W*.28+r()*W*.44,H*.12+r()*H*.76,r()<.5?1:-1]),z=acak(benih+99);
 return lengket((c)=>{const d=c.createImageData(W,H),noda=Array.from({length:kotor?9:0},()=>[W*.25+z()*W*.5,H*z(),14+z()*26]);
  for(let y=0;y<H;y++)for(let x=0;x<W;x++){const ex=(x-W/2)/(W*.29),ey=(y-H/2)/(H*.49),e=ex*ex+ey*ey;if(e>1)continue;
   const dx=x-cx-miring*(y-cy),dy=y-cy,jarak=lingkar||dy<0?Math.hypot(dx*1.2,dy):Math.abs(dx*1.2);
   let f=jarak/w*6.283+1.5*Math.sin(x*.017+g[0])+1.3*Math.sin(y*.021+g[1]);for(const q of m)f+=q[2]*Math.atan2(y-q[1],x-q[0]);
   let a=Math.max(0,Math.min(1,Math.cos(f)*1.8+.35))*Math.min(1,(1-e)*5);if(kotor){a*=.72+z()*.5;for(const n of noda)a*=Math.min(1,.15+Math.hypot(x-n[0],y-n[1])/n[2]*.85)}
   const i=(y*W+x)*4;d.data[i]=kotor?90:235;d.data[i+1]=kotor?255:238;d.data[i+2]=kotor?190:225;d.data[i+3]=Math.min(255,a*255)}
  c.putImageData(d,0,0)},W,H)}

/* tulisan tangan: kata yang sama, kebiasaan tangan yang berbeda */
const KATA=[[0,.3],[0,.8],[.05,1],[.12,.8],[.13,.3],[.14,.9],[.19,1],[.26,.5],[.26,1.3],[.19,1.5],[.18,1.25],[.33,.9],[.42,.55],[.36,.6],[.35,.9],[.41,1],[.46,.6],[.47,.95],[.53,.6],[.54,1],[.58,.62],[.64,.58],[.65,.95],[.71,.9],[.79,.55],[.73,.6],[.73,.9],[.79,.95],[.83,.55],[.83,1.4],[.74,1.55],[.76,1.25],[1,.75]];
function tulisan(benih,kotor){const r=acak(benih),mi=(r()-.5)*.34,ti=.72+r()*.55,na=(r()-.5)*.34,go=[.008+r()*.02,9+r()*14,r()*6],ek=(r()-.5)*.5;
 return lengket(c=>{c.lineJoin=c.lineCap='round';c.strokeStyle=kotor?'#5affbe':'#ebeee1';c.lineWidth=5;
  const P=KATA.map(([x,y],i)=>[W*(.13+.7*(x+(.9-y)*mi+go[0]*Math.sin(i*go[1]))),H*(.47+((y-.9)*ti+na*(x-.5)+(i===KATA.length-1?ek:0))*.44)]);
  c.beginPath();c.moveTo(...P[0]);for(let i=1;i<P.length-1;i++)c.quadraticCurveTo(...P[i],(P[i][0]+P[i+1][0])/2,(P[i][1]+P[i+1][1])/2);c.lineTo(...P.at(-1));c.stroke();
  if(kotor){const z=acak(5);c.globalCompositeOperation='destination-out';for(let i=0;i<900;i++)c.fillRect(z()*W,z()*H,2,2)}},W,H)}

const puncak=(L,x)=>L.reduce((a,[p,t,l])=>a+t*Math.exp(-((x-p)**2)/(2*l*l)),0);
const suara=t=>{const i=Math.floor(t*12),n=acak(i*7+3)();const a=t>=1135&&t<1139?.55+.45*Math.sin((t-1135)*4.2)**2:t>=1145&&t<1146.4?.8:t>1147?.1:.06;return a*(.35+.65*n)};

/* tiap alat: susun(u,el) memasang kendali, mengembalikan {gambar(c), cek()} */
const ALAT={
 bayangan(u,el,ulang){
  const im=new Image();let m=1260;im.onload=ulang;im.src=u.foto;
  el.innerHTML=`<label>Jam simulasi matahari<b class="baca">21.00</b><input type="range" min="360" max="1290" step="10" value="1260"></label><p class="info"></p>`;
  const info=el.querySelector('.info');
  el.querySelector('input').oninput=e=>{m=+e.target.value;el.querySelector('.baca').textContent=jamnya(m);ulang()};
  return{gambar(c){if(im.complete&&im.naturalWidth)c.drawImage(im,0,720,560,360,0,0,W,H);const h=m/60,el2=90-Math.abs(h-12)*15;
    if(el2<4){c.fillStyle='rgba(2,8,24,.72)';c.fillRect(0,0,W,H);info.textContent='Matahari sudah terbenam. Pada jam ini cangkirnya tidak mungkin punya bayangan setajam itu.';return}
    const s=(155.9+(h-10.5)*15)*Math.PI/180,p=157*Math.min(2.8,Math.tan((90-el2)*Math.PI/180)/Math.tan(22.5*Math.PI/180)),dx=Math.cos(s)*p,dy=Math.sin(s)*p,L=[245,182],R=[355,187];
    c.fillStyle='rgba(255,150,30,.42)';c.strokeStyle='#ffb03a';c.lineWidth=2.5;c.setLineDash([8,5]);c.beginPath();c.moveTo(...L);c.lineTo(L[0]+dx,L[1]+dy);c.lineTo(R[0]+dx,R[1]+dy);c.lineTo(...R);c.closePath();c.fill();c.stroke();c.setLineDash([]);
    info.textContent='Bayangan jingga adalah simulasi. Bayangan gelap adalah yang tertangkap di foto.'},
   cek:()=>Math.abs(m-u.jawab)<=20,salah:()=>'Bayangan simulasi belum menutup bayangan aslinya.'}},
 spektrum(u,el,ulang){
  const ada=new Set(),S=u.jawab.flatMap(k=>u.zat[k][1]);
  el.innerHTML=`<p class="info">Zat pembanding:</p><div class="zat">${Object.entries(u.zat).map(([k,v])=>`<button data-zat="${k}" aria-pressed="false">${v[0]}</button>`).join('')}</div>`;
  el.querySelectorAll('[data-zat]').forEach(b=>b.onclick=()=>{const k=b.dataset.zat;ada.has(k)?ada.delete(k):ada.add(k);b.setAttribute('aria-pressed',ada.has(k));ulang()});
  const Y=v=>H-34-v*(H-80);
  return{gambar(c){c.strokeStyle='rgba(120,200,220,.16)';c.lineWidth=1;for(let i=1;i<10;i++){c.beginPath();c.moveTo(W*i/10,0);c.lineTo(W*i/10,H-34);c.stroke()}
    c.beginPath();c.moveTo(0,H-34);for(let x=0;x<=W;x++)c.lineTo(x,Y(puncak(S,x/W*100)+.012*Math.sin(x*1.7)));c.lineTo(W,H-34);c.fillStyle='rgba(255,176,58,.38)';c.fill();c.strokeStyle='#ffb03a';c.lineWidth=2;c.stroke();
    const M=[...ada].flatMap(k=>u.zat[k][1]);c.beginPath();for(let x=0;x<=W;x++)c[x?'lineTo':'moveTo'](x,Y(puncak(M,x/W*100)));c.strokeStyle='#5fe6ff';c.lineWidth=2.5;c.stroke();
    c.font='600 15px Barlow,sans-serif';c.fillStyle='#ffb03a';c.fillText('Sampel',10,H-11);c.fillStyle='#5fe6ff';c.fillText('Campuran pembanding',78,H-11)},
   cek:()=>ada.size===u.jawab.length&&u.jawab.every(k=>ada.has(k)),salah:()=>'Garis biru belum mengikuti semua puncak sampel. Ada zat yang kurang atau berlebih.'}},
 gelombang(u,el,ulang){
  let s=0;el.innerHTML=`<label>Mundurkan jam CCTV<b class="baca">0 menit</b><input type="range" min="0" max="20" step="1" value="0"></label><p class="info">Atas: azan dan iqamah dari HP jamaah, jamnya ikut internet. Bawah: suara di rekaman CCTV.</p>`;
  el.querySelector('input').oninput=e=>{s=+e.target.value;el.querySelector('.baca').textContent=s+' menit';ulang()};
  return{gambar(c){const a=1130,b=1161,X=t=>(t-a)/(b-a)*W;c.font='600 14px Barlow,sans-serif';for(let t=a;t<=b;t+=5){c.fillStyle='rgba(120,200,220,.2)';c.fillRect(X(t),0,1,H-24);c.fillStyle='#9fc6cf';c.fillText(jamnya(t),Math.min(X(t)+3,W-38),H-7)}
    for(const [y,w,g] of [[90,'#ffb03a',0],[245,'#5fe6ff',1]]){c.fillStyle=w;for(let x=0;x<W;x+=3){const t=a+x/W*(b-a),v=suara(g?t+s-u.jawab:t)*66;c.fillRect(x,y-v,2,v*2)}}},
   cek:()=>s===u.jawab,salah:()=>'Kedua gelombang belum jatuh di waktu yang sama.'}},
 banding(u,el,ulang){
  const buat=u.jenis==='tulisan'?tulisan:sidik,sampel=buat(u.calon[u.jawab][1],1),P=u.calon.map(c=>buat(c[1],0));let k=0,x=.5;
  el.innerHTML=`<p class="info">Pembanding:</p><div class="zat">${u.calon.map((c,i)=>`<button data-calon="${i}" aria-pressed="${!i}">${c[0]}</button>`).join('')}</div><label>Geser garis tengah<input type="range" min="15" max="85" value="50"></label>`;
  el.querySelectorAll('[data-calon]').forEach(b=>b.onclick=()=>{k=+b.dataset.calon;el.querySelectorAll('[data-calon]').forEach(q=>q.setAttribute('aria-pressed',q===b));ulang()});
  el.querySelector('input').oninput=e=>{x=e.target.value/100;ulang()};
  return{gambar(c){const p=Math.round(W*x);c.drawImage(sampel,0,0,p,H,0,0,p,H);c.drawImage(P[k],p,0,W-p,H,p,0,W-p,H);c.fillStyle='#ff5a4a';c.fillRect(p-1,0,2,H);c.font='600 14px Barlow,sans-serif';c.fillStyle='#5affbe';c.fillText('Sampel',10,20);c.fillStyle='#ebeee1';c.textAlign='right';c.fillText(u.calon[k][0],W-10,20);c.textAlign='left'},
   cek:()=>k===u.jawab,salah:()=>`Garisnya patah di tengah. Sampel ini bukan milik ${u.calon[k][0]}.`}},
 arsir(u,el,ulang){
  // grafit menempel di permukaan kertas, bekas tekanan pulpen tetap pucat
  let pilih=-1;const z=acak(17),kv=document.querySelector('.meja canvas'),grafit=lengket(()=>{},W,H),g=grafit.getContext('2d'),tekan=lengket(c=>{
    c.font='italic 600 66px Barlow,sans-serif';c.fillStyle='rgba(0,0,0,.86)';
    u.teks.forEach((t,i)=>{let x=92;for(const h of t){c.save();c.translate(x,98+i*100+(z()-.5)*7);c.rotate((z()-.5)*.13);c.fillText(h,0,0);c.restore();x+=c.measureText(h).width+3}});
    c.fillStyle='rgba(0,0,0,.4)';for(let i=0;i<9000;i++)c.fillRect(z()*W,z()*H,1.6,1.6)},W,H);
  const gosok=(x,y)=>{g.strokeStyle='rgba(58,60,68,.5)';g.lineWidth=3;for(let i=-5;i<6;i++){g.beginPath();g.moveTo(x-26+i*4,y+24);g.lineTo(x+18+i*4,y-24);g.stroke()}};
  kv.style.touchAction='none';kv.style.cursor='crosshair';
  let L=null;const titik=e=>[e.offsetX/kv.clientWidth*W,e.offsetY/kv.clientHeight*H];
  kv.onpointerdown=e=>{L=titik(e);gosok(...L);ulang()};kv.onpointerup=kv.onpointercancel=()=>L=null;
  kv.onpointermove=e=>{if(!L)return;const q=titik(e),n=Math.max(1,Math.round(Math.hypot(q[0]-L[0],q[1]-L[1])/12));for(let i=1;i<=n;i++)gosok(L[0]+(q[0]-L[0])*i/n,L[1]+(q[1]-L[1])*i/n);L=q;ulang()};
  el.innerHTML=`<div class="zat satu"><button data-arsir>Arsir seluruh kertas</button></div><div class="zat satu">${u.opsi.map((o,i)=>`<button data-baca="${i}" aria-pressed="false">${o}</button>`).join('')}</div>`;
  el.querySelector('[data-arsir]').onclick=()=>{g.lineWidth=4;for(let x=-H;x<W+20;x+=3.2){g.strokeStyle=`rgba(58,60,68,${.45+z()*.4})`;g.beginPath();g.moveTo(x+z()*6,H+4);g.lineTo(x+H*.9+z()*6,-4);g.stroke()}ulang()};
  el.querySelectorAll('[data-baca]').forEach(b=>b.onclick=()=>{pilih=+b.dataset.baca;el.querySelectorAll('[data-baca]').forEach(q=>q.setAttribute('aria-pressed',q===b))});
  const lapis=lengket(()=>{},W,H),l=lapis.getContext('2d');
  return{gambar(c){c.fillStyle='#e6e0cf';c.fillRect(0,0,W,H);c.fillStyle='rgba(70,110,170,.22)';for(let y=60;y<H;y+=50)c.fillRect(0,y,W,1.5);
    l.globalCompositeOperation='source-over';l.clearRect(0,0,W,H);l.drawImage(grafit,0,0);l.globalCompositeOperation='destination-out';l.drawImage(tekan,0,0);c.drawImage(lapis,0,0)},
   cek:()=>pilih===u.jawab,salah:()=>pilih<0?'Belum ada bacaan yang dipilih.':'Bacaan itu tidak cocok dengan bekas di kertasnya.'}}
};
const pasang={bayangan:'bayangan',spektrum:'spektrum',gelombang:'gelombang',sidik:'banding',tulisan:'banding',arsir:'arsir'};

function laporan(u,G){
 G.panel(`${G.kepala('Laporan lab')}<div class="isi lapor"><p class="ket">Lab Forensik ${G.esc(G.S.nama)}, meja setrika. Teknik: ${u.teknik}.</p><p class="cap">${u.cap||'Teridentifikasi'}</p><h3>Hasil</h3><p>${G.T(u.hasil)}</p><h3>Artinya</h3><p>${u.arti}</p><h3>Batasnya</h3><p>${u.batas}</p><p><button class="btn" data-a="tutup">Kembali ke lab</button></p></div>`);
}
function uji(u,G){
 G.diam();if(G.S.temuan.includes(u.hasil))return laporan(u,G);
 G.panel(`${G.kepala(u.judul)}<div class="meja"><canvas width="${W}" height="${H}" role="img" aria-label="${u.judul}"></canvas><div class="kendali"><p>${u.ket}</p><div class="alat"></div><p class="pesan" role="status"></p><button class="btn" data-uji>Kunci hasil</button></div></div>`,1);
 const c=document.querySelector('.meja canvas').getContext('2d'),el=document.querySelector('.alat');let a;
 const ulang=()=>{if(!a)return;c.fillStyle='#061318';c.fillRect(0,0,W,H);a.gambar(c)};
 a=ALAT[pasang[u.jenis]](u,el,ulang);ulang();
 document.querySelector('[data-uji]').onclick=()=>{if(a.cek()){G.catat(u.hasil);laporan(u,G)}else{G.S.uang-=50000;G.simpan();G.hud();document.querySelector('.pesan').textContent=a.salah()+' Reagennya terbuang, Rp50.000.'}};
}
window.LAB={
 lokasi:{nama:'Lab',img:'img/lab.jpg',alt:'Lab forensik darurat di atas meja setrika: mikroskop mainan, penanak nasi dengan tabung reaksi, lampu meja, dan radio kaset',tugas:'Pilih alatnya. Salah menyimpulkan hasil uji membuang reagen Rp50.000.',potong:.4,
  zona:[['mikroskop','Mikroskop pembanding',5.5,33,26.5,25],['kromatograf','Kromatograf',31.5,34,19,23],['cahaya','Meja cahaya',56.5,28,17,33],['audio','Penyelaras suara',75.5,34,21,25],['lampu','Lampu UV',1,0,19,10],['kantong','Kantong barang bukti',37.5,7,25,33],['keranjang','Keranjang cucian',26,73,20,24]]},
 label:{mikroskop:'Mikroskop',kromatograf:'Kromatograf',cahaya:'Meja cahaya',audio:'Audio'},
 aksi:{lampu:'Lampu pemeriksa uang palsu. Bawa senternya ke lokasi untuk mencari jejak yang tidak terlihat.',kantong:'Sandal, sendok, kunci. Barang bukti dari kasus rumah tangga yang belum terpecahkan.',keranjang:'Cucian. Bukti yang ini akan musnah hari Minggu.'},
 kosong:{mikroskop:'Mikroskop hadiah ulang tahun anakmu, pembesaran 40 kali. Di kasus ini belum ada yang perlu dibandingkan.',kromatograf:'Penanak nasi yang dimodifikasi. Memisahkan zat, dan masih bisa menanak. Belum ada sampel untuk kasus ini.',cahaya:'Lampu belajar dan busur derajat. Tidak ada foto yang perlu diukur di kasus ini.',audio:'Radio kaset bekas mertua. Tidak ada rekaman yang perlu diselaraskan di kasus ini.'},
 pakai(alat,G,daftar){const u=Object.values(daftar||{}).find(u=>u.alat===alat);if(this.aksi[alat])return G.kabar(this.aksi[alat]);if(!u)return G.kabar(this.kosong[alat]);if(!G.S.temuan.includes(u.hasil)&&!u.syarat(G.S))return G.kabar(u.belum);uji(u,G)}
};
}
