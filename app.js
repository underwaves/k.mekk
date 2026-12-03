(() => {
const KEY='saiko-demo-v1';
const STEPS=['รอตรวจสลิป','รอคิว','ร่างภาพ','ลงสี','ส่งงานแล้ว'];
const PALETTE=Object.freeze({bg:'#fffff2',surface:'#fffff2',soft:'#ffdde7',blush:'#ffe0df',accent:'#ffc2d1',control:'#ffc2d1',ink:'#604653',muted:'#806b74',header:'#fffff2','on-header':'#604653',deep:'#ffe0df','on-deep':'#604653',footer:'#ffdde7','on-footer':'#604653',strong:'#a95673','on-strong':'#604653','on-control':'#604653','on-accent':'#604653',line:'#ffc2d1'});
const THEMES={
 berry:{name:'สตรอว์เบอร์รีลาเต้',...PALETTE},
 peach:{name:'พีชครีม',bg:'#fff8f3',surface:'#fffefa',soft:'#fff0e5',blush:'#f8dfd4',accent:'#f3ab98',control:'#ad5c56',ink:'#4c302e',muted:'#82615d',header:'#fffefa','on-header':'#4c302e',deep:'#884c47','on-deep':'#fffefa',footer:'#884c47','on-footer':'#fffefa',strong:'#ad5c56','on-strong':'#fffefa','on-control':'#fffefa','on-accent':'#4c302e',line:'#ead3ca'},
 lilac:{name:'องุ่นนม',bg:'#fbf8fc',surface:'#fffdfd',soft:'#f3ebf7',blush:'#e9ddec',accent:'#c4a5ce',control:'#795883',ink:'#392d40',muted:'#716079',header:'#fffdfd','on-header':'#392d40',deep:'#65466e','on-deep':'#fffdfd',footer:'#65466e','on-footer':'#fffdfd',strong:'#795883','on-strong':'#fffdfd','on-control':'#fffdfd','on-accent':'#392d40',line:'#dfd0e3'}
};
const COLOR_FIELDS=[['bg','พื้นหลังทั้งเว็บ'],['surface','การ์ดและกล่อง'],['ink','ข้อความหลัก'],['muted','ข้อความรอง'],['header','พื้นหลังเมนูบน'],['on-header','ข้อความเมนูบน'],['deep','ฮีโร่และป้ายเข้ม'],['on-deep','ข้อความบนฮีโร่'],['footer','พื้นหลังส่วนท้าย'],['on-footer','ข้อความส่วนท้าย'],['strong','ลิงก์และเส้นเน้น'],['on-strong','ข้อความบนสีเน้น'],['control','ปุ่มหลัก'],['on-control','ข้อความบนปุ่ม'],['accent','สีตกแต่ง'],['on-accent','ข้อความบนสีตกแต่ง'],['soft','พื้นหลังอ่อน'],['blush','แกลเลอรีและการ์ดรีวิว'],['line','กรอบและตัวคั่น']];
let S=null,storageOK=true,previewColors=null,previewTheme=null,previewCustom=null;
/* Stay fail-closed until the same-origin Worker proves this is a static demo. */
let backendDetected=true,backendReady=false,backendLoaded=false,adminSessionChecked=false,lookupOrder=null;
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='SK-'+Array.from({length:5},()=>a[Math.random()*a.length|0]).join('')}while(S&&S.orders.some(o=>o.code===c));return c};
const baht=n=>Number(n||0).toLocaleString('th-TH')+' ฿';
const today=()=>new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'});
function extractYouTubeId(raw){const s=String(raw??'').trim();if(!s)return '';if(/^[\w-]{11}$/.test(s))return s;try{const u=new URL(s),h=u.hostname.replace(/^www\./i,'').toLowerCase();let v='';if(h==='youtu.be')v=u.pathname.split('/').filter(Boolean)[0]||'';else if(['youtube.com','m.youtube.com','music.youtube.com','youtube-nocookie.com'].includes(h)){v=u.searchParams.get('v')||'';if(!v){const p=u.pathname.split('/').filter(Boolean);if(['embed','shorts','live','v'].includes(p[0]))v=p[1]||''}}return /^[\w-]{11}$/.test(v)?v:''}catch{return ''}}
let ytPlayer=null,ytReady=false,ytApiLoaded=false,bgmDesiredId='',bgmUserPaused=false,bgmNeedsUnlock=false,bgmUnlockArmed=false,justUnlockedAt=0;
function updateBgmUi(playing){const box=$('#bgm'),lbl=$('#bgm-label'),btn=$('#bgm-btn');if(!box||!lbl||!btn)return;box.classList.toggle('is-playing',Boolean(playing));btn.setAttribute('aria-pressed',Boolean(playing));lbl.textContent=bgmNeedsUnlock?'แตะเพื่อเปิดเสียงเพลง ♪':playing?'เพลงร้าน · กำลังเล่น ♪':'พักเพลงไว้ ♪'}
function armBgmUnlock(){if(bgmUnlockArmed)return;bgmUnlockArmed=true;const unlock=()=>{if(!bgmNeedsUnlock||bgmUserPaused||!ytPlayer||!ytReady)return;bgmNeedsUnlock=false;justUnlockedAt=Date.now();try{ytPlayer.unMute();ytPlayer.setVolume(50);ytPlayer.playVideo();updateBgmUi(true)}catch(e){}};for(const ev of['pointerdown','touchstart','click','keydown'])addEventListener(ev,unlock,{capture:true,passive:true})}
function startBgmPlayback(){if(!ytPlayer||!ytReady||!bgmDesiredId||bgmUserPaused)return;try{ytPlayer.setVolume(50);ytPlayer.unMute();ytPlayer.playVideo()}catch(e){}setTimeout(()=>{if(!ytPlayer||bgmUserPaused||!bgmDesiredId)return;const st=ytPlayer.getPlayerState?.(),muted=ytPlayer.isMuted?.();if(st===1&&!muted){bgmNeedsUnlock=false;updateBgmUi(true)}else{bgmNeedsUnlock=true;try{ytPlayer.mute();ytPlayer.playVideo()}catch(e){}updateBgmUi(false);armBgmUnlock()}},650)}
function syncBgm(){const box=$('#bgm');if(!box)return;const ytId=extractYouTubeId(S?.shop?.bgmUrl);if(!ytId){bgmDesiredId='';bgmUserPaused=false;bgmNeedsUnlock=false;try{ytPlayer?.stopVideo?.()}catch(e){}box.hidden=true;box.classList.remove('is-playing');return}if(!$('#bgm-btn'))box.innerHTML=`<button type="button" class="bgm-pill" id="bgm-btn" data-act="togglebgm" aria-label="เปิดหรือปิดเพลงพื้นหลัง" aria-pressed="false"><span class="bgm-disc" aria-hidden="true"><i></i></span><span class="bgm-label" id="bgm-label">กำลังเปิดเพลง ♪</span></button><div class="bgm-yt-host" aria-hidden="true"><div id="bgm-yt"></div></div>`;box.hidden=false;if(ytId===bgmDesiredId&&ytPlayer){updateBgmUi(!bgmUserPaused&&!bgmNeedsUnlock&&ytPlayer.getPlayerState?.()===1);return}bgmDesiredId=ytId;bgmUserPaused=false;bgmNeedsUnlock=false;if(ytPlayer&&ytReady){try{ytPlayer.loadVideoById(ytId)}catch(e){}startBgmPlayback();return}if(!ytApiLoaded){ytApiLoaded=true;window.onYouTubeIframeAPIReady=()=>{if(!bgmDesiredId)return;ytPlayer=new window.YT.Player('bgm-yt',{width:'64',height:'64',videoId:bgmDesiredId,host:'https://www.youtube.com',playerVars:{autoplay:1,controls:0,disablekb:1,fs:0,iv_load_policy:3,loop:1,playlist:bgmDesiredId,playsinline:1,rel:0,origin:location.origin},events:{onReady:e=>{ytReady=true;const ifr=e.target.getIframe?.();if(ifr){ifr.setAttribute('allow','autoplay; encrypted-media');ifr.setAttribute('referrerpolicy','strict-origin-when-cross-origin')}startBgmPlayback()},onStateChange:e=>{if(!bgmDesiredId)return;if(e.data===0&&!bgmUserPaused){try{e.target.seekTo(0);e.target.playVideo()}catch(err){}}if(e.data===1&&!bgmNeedsUnlock)updateBgmUi(true);else if(e.data===2)updateBgmUi(false)}}})};const sc=document.createElement('script');sc.src='https://www.youtube.com/iframe_api';sc.async=true;document.head.append(sc)}}

function currentColors(){return previewColors||paletteColors(S?.shop?.theme||'berry',S?.shop?.custom||PALETTE.accent,S?.shop?.colors||{})}
/* Demo artwork follows the editable shop theme. */
function art(kind,a,b,c=currentColors()){
 const shapes={
  berry:`<path d="M200 330C110 280 90 190 130 155c25-22 52-10 70 4 18-14 45-26 70-4 40 35 20 125-70 175Z" fill="${c.accent}"/><path d="M150 150l50-45 50 45-50 8Z" fill="${c.soft}"/><g fill="${c.surface}"><circle cx="165" cy="205" r="6"/><circle cx="232" cy="200" r="6"/><circle cx="198" cy="245" r="6"/><circle cx="168" cy="275" r="6"/><circle cx="230" cy="268" r="6"/></g>`,
  cat:`<path d="M105 300V140l55 40h80l55-40v160q-95 55-190 0Z" fill="${c.surface}" stroke="${c.strong}" stroke-width="7"/><g fill="${c.strong}"><circle cx="160" cy="235" r="10"/><circle cx="240" cy="235" r="10"/></g><path d="M185 262q15 15 30 0" stroke="${c.strong}" stroke-width="6" fill="none" stroke-linecap="round"/><g fill="${c.blush}"><circle cx="135" cy="265" r="14"/><circle cx="265" cy="265" r="14"/></g>`,
  flower:`<g fill="${c.surface}"><circle cx="200" cy="125" r="50"/><circle cx="272" cy="178" r="50"/><circle cx="245" cy="262" r="50"/><circle cx="155" cy="262" r="50"/><circle cx="128" cy="178" r="50"/></g><circle cx="200" cy="200" r="48" fill="${c.accent}"/>`,
  cake:`<path d="M130 220h140l-22 110h-96Z" fill="${c.blush}" stroke="${c.strong}" stroke-width="6"/><path d="M115 225q-5-60 40-60 5-55 55-50 42 4 42 50 42 2 33 60Z" fill="${c.surface}" stroke="${c.strong}" stroke-width="6"/><circle cx="205" cy="105" r="22" fill="${c.accent}"/>`,
  cloud:`<path d="M115 270a55 55 0 0 1 12-108 78 78 0 0 1 148-6 58 58 0 0 1 8 114Z" fill="${c.surface}" stroke="${c.strong}" stroke-width="6"/><g stroke="${c.accent}" stroke-width="10" stroke-linecap="round"><path d="M150 300l-12 30M205 300l-12 30M260 300l-12 30"/></g>`,
  heart:`<path d="M200 315C95 245 85 170 125 135c30-25 62-12 75 15 13-27 45-40 75-15 40 35 30 110-75 180Z" fill="${c.surface}" stroke="${c.strong}" stroke-width="7"/><path d="M130 185q5-30 35-35" stroke="${c.accent}" stroke-width="12" fill="none" stroke-linecap="round"/>`
 };
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 400 400"><rect width="400" height="400" fill="${a}"/><circle cx="330" cy="70" r="105" fill="${b}"/><circle cx="50" cy="360" r="80" fill="${b}"/>${shapes[kind]}<text x="200" y="378" text-anchor="middle" font-family="sans-serif" font-size="22" fill="${c.ink}">ภาพตัวอย่าง</text></svg>`);
}
function demoQR(c=currentColors()){let r='';for(let y=0;y<15;y++)for(let x=0;x<15;x++)if((x*7+y*11+x*y)%3===0)r+=`<rect x="${x*10+25}" y="${y*10+25}" width="9" height="9"/>`;
 return 'data:image/svg+xml;charset=utf-8,'+encodeURIComponent(`<svg xmlns="http://www.w3.org/2000/svg" viewBox="0 0 200 200"><rect width="200" height="200" fill="${c.surface}"/><g fill="${c.strong}">${r}</g><rect x="15" y="80" width="170" height="40" rx="8" fill="${c.control}"/><text x="100" y="106" text-anchor="middle" font-family="sans-serif" font-size="17" fill="${c['on-control']}">QR ตัวอย่าง ห้ามโอน</text></svg>`)}

function demo(){
const w=(title,cat,k)=>{const c=paletteColors('berry',PALETTE.accent);return{id:uid(),title,cat,img:art(k,c.soft,c.blush,c),demo:true,kind:k}};
 const o=(c,name,type,price,status)=>({code:c,name,contact:'ตัวอย่าง',type,price,detail:'รายละเอียดงานตัวอย่าง',refs:[],slip:null,paid:status>0,status,delivered:[],note:'',created:today(),demo:true});
 const r=(name,stars,text)=>({id:uid(),code:'',name,stars,text,approved:true,reply:'',demo:true,created:today()});
 return {
  shop:{name:'SAIKO commission',desc:'ร้านรับวาดรูปคอมมิชชั่น เลือกแบบงาน ส่งเรฟ แล้วติดตามคิวได้ในเว็บเดียว',fbName:'Mekk Natthanicha',fbUrl:'',ig:'ssaikocms.official',bgmUrl:'',logo:'',open:true,theme:'berry',custom:PALETTE.accent,colors:{},qr:'',payNote:'ชื่อบัญชีและช่องทางโอน (ร้านกรอกในหลังบ้าน)',terms:'ชำระเงินก่อนเริ่มงาน\nแก้ไขภาพร่างได้ 2 ครั้ง\nใช้งานส่วนตัวเท่านั้น หากใช้เชิงพาณิชย์กรุณาแจ้งก่อน',pin:'1234'},
  types:[['ไอคอน',150,'หัวถึงไหล่ พื้นหลังสีเรียบ'],['ชิบิ',180,'ตัวจิ๋วน่ารัก 1 ตัว'],['ครึ่งตัว',250,'ตั้งแต่เอวขึ้นไป ลงสีและเงา'],['เต็มตัว',400,'ทั้งตัว ลงสีและเงา']].map(t=>({id:uid(),name:t[0],price:t[1],note:t[2]})),
  works:[w('สตรอว์เบอร์รี','ไอคอน','berry'),w('แมวขาว','ชิบิ','cat'),w('ดอกไม้','ครึ่งตัว','flower'),w('คัพเค้ก','ชิบิ','cake'),w('เมฆฝน','เต็มตัว','cloud'),w('หัวใจ','ไอคอน','heart')],
  orders:[o('SK-DEMO1','ตัวอย่าง A','ครึ่งตัว',250,4),o('SK-DEMO2','ตัวอย่าง B','ชิบิ',180,3),o('SK-DEMO3','ตัวอย่าง C','เต็มตัว',400,2),o('SK-DEMO4','ตัวอย่าง D','ไอคอน',150,1)],
  reviews:[r('รีวิวตัวอย่าง 1',5,'ข้อความตัวอย่างสำหรับดูการจัดวาง ลูกค้าจริงจะพิมพ์ความเห็นตรงนี้'),r('รีวิวตัวอย่าง 2',4,'ข้อความตัวอย่างที่สอง ร้านตอบกลับได้จากหลังบ้าน')]
 };
}

try{const raw=localStorage.getItem(KEY);if(raw){const p=JSON.parse(raw);if(p&&typeof p==='object'&&p.shop&&typeof p.shop.name==='string'&&typeof p.shop.pin==='string'&&['types','works','orders','reviews'].every(k=>Array.isArray(p[k])))S=p}}catch(e){storageOK=false}
if(!S)S=demo();
/* One-time visual migration: keep all shop content while replacing the old dark theme. */
if(S.shop.designVersion!==2){S.shop.theme='berry';S.shop.custom=PALETTE.accent;S.shop.colors={};S.shop.designVersion=2;try{localStorage.setItem(KEY,JSON.stringify(S))}catch(e){}}
if(!storageOK){const banner=$('#demobar');if(banner)banner.textContent='เบราว์เซอร์ปิดการจัดเก็บข้อมูล จึงบันทึกออเดอร์และการแก้ไขไม่ได้'}
async function api(path,options={}){
 const response=await fetch(path,{credentials:'same-origin',...options,headers:{...(options.headers||{})}});
 let data={};try{data=await response.json()}catch(e){}
 if(!response.ok){const error=new Error(data.error||'เชื่อมต่อระบบไม่สำเร็จ');error.status=response.status;throw error}
 return data
}
/* Save shop settings, prices, and portfolio on the server in live mode. */
async function commit(fn){
 if(!storageOK&&!backendReady){toast('เบราว์เซอร์ปิดการจัดเก็บข้อมูล จึงบันทึกการเปลี่ยนแปลงไม่ได้');return false}
 const before=JSON.stringify(S);
 try{
  fn(S);
  if(backendReady){
   if(!authed)throw new Error('กรุณาเข้าสู่ระบบหลังบ้านก่อนบันทึก');
   const result=await api('/api/admin/state',{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({shop:S.shop,types:S.types,works:S.works})});
   Object.assign(S,result);return true
  }
  localStorage.setItem(KEY,JSON.stringify(S));return true
 }
 catch(e){
  S=JSON.parse(before);
  if(e&&e.name==='QuotaExceededError')toast('พื้นที่จัดเก็บเต็ม ลองลบรูปหรืองานเก่าก่อนบันทึก');
  else if(backendReady)toast(e.message||'บันทึกข้อมูลไม่ได้');
  else{storageOK=false;toast('บันทึกข้อมูลไม่ได้ โปรดตรวจการตั้งค่าพื้นที่จัดเก็บของเบราว์เซอร์')}
  return false
 }
}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}
function reviewConfetti(){if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const symbols=['🍓','♡','✦','✿','🍰','✧'];for(let i=0;i<22;i++){const bit=document.createElement('span');bit.className='review-confetti';bit.textContent=symbols[i%symbols.length];bit.style.setProperty('--x',`${Math.random()*100}vw`);bit.style.setProperty('--delay',`${Math.random()*.35}s`);bit.style.setProperty('--spin',`${Math.random()*80-40}deg`);document.body.append(bit);setTimeout(()=>bit.remove(),1900)}}

/* theme */
const blend=(a,b,p)=>'#'+[1,3,5].map(i=>Math.round(parseInt(a.slice(i,i+2),16)*(1-p)+parseInt(b.slice(i,i+2),16)*p).toString(16).padStart(2,'0')).join('');
function customTheme(c){return{name:'กำหนดสีเอง',bg:blend(c,'#fffaf8',.94),surface:'#fffdfb',soft:blend(c,'#fffaf8',.84),blush:blend(c,'#fffaf8',.74),accent:c,control:blend(c,'#482a3a',.3),ink:'#482a3a',muted:'#805d6c',header:'#fffdfb','on-header':'#482a3a',deep:blend(c,'#482a3a',.36),'on-deep':'#fffaf8',footer:blend(c,'#482a3a',.36),'on-footer':'#fffaf8',strong:blend(c,'#482a3a',.22),'on-strong':'#fffdfb','on-control':'#fffdfb','on-accent':'#482a3a',line:blend(c,'#fffaf8',.68)}}
const allThemes=()=>({...THEMES,custom:customTheme(S?.shop?.custom||PALETTE.accent)});
function paletteColors(theme='berry',custom=PALETTE.accent,overrides={}){const t=theme==='custom'?customTheme(custom):(THEMES[theme]||THEMES.berry),colors={...t};for(const[k,v]of Object.entries(overrides||{}))if(COLOR_FIELDS.some(([key])=>key===k)&&/^#[\da-f]{6}$/i.test(v))colors[k]=v;return colors}
function applyTheme(overrides=previewColors||S?.shop?.colors,theme=previewTheme||S?.shop?.theme||'berry',custom=previewCustom||S?.shop?.custom||PALETTE.accent){const colors=paletteColors(theme,custom,overrides),root=document.documentElement;root.dataset.theme=theme;for(const[k,v]of Object.entries(colors))root.style.setProperty('--'+k,v);root.style.colorScheme='light';if(S?.works)for(const w of S.works)if(w.demo){const kind=w.kind||({'สตรอว์เบอร์รี':'berry','แมวขาว':'cat','ดอกไม้':'flower','คัพเค้ก':'cake','เมฆฝน':'cloud','หัวใจ':'heart'}[w.title]);if(kind){w.kind=kind;w.img=art(kind,colors.soft,colors.blush,colors)}}return colors}

/* files */
const SAFE_IMAGE_TYPES=new Set(['image/jpeg','image/png','image/webp','image/gif']);
function readImage(file,max=900){return new Promise((res,rej)=>{
 if(!file||!SAFE_IMAGE_TYPES.has(file.type.toLowerCase()))return rej(new Error('Unsupported image format'));
 if(file.size>15*1024*1024)return rej(new Error('Image exceeds 15 MB'));
 const fr=new FileReader();fr.onerror=()=>rej(new Error('File could not be read'));fr.onload=()=>{
  const im=new Image();im.onerror=()=>rej(new Error('Image could not be decoded'));im.onload=()=>{
   const k=Math.min(1,max/Math.max(im.width,im.height)),c=document.createElement('canvas');c.width=Math.max(1,im.width*k|0);c.height=Math.max(1,im.height*k|0);
   const x=c.getContext('2d');if(!x)return rej(new Error('Canvas is unavailable'));
   x.fillStyle=currentColors().surface;x.fillRect(0,0,c.width,c.height);x.drawImage(im,0,0,c.width,c.height);
   try{res(c.toDataURL('image/jpeg',.75))}catch(e){rej(e)}
  };im.src=fr.result
 };fr.readAsDataURL(file)
})}
async function readFiles(list,max){const out=[];for(const f of [...list].slice(0,max)){if(f.size>15*1024*1024){toast(f.name+' ใหญ่เกิน 15 MB');continue}let img='';if(f.type.startsWith('image/')){try{img=await readImage(f)}catch(e){toast('เปิดรูป '+f.name+' ไม่ได้ ลองใช้ JPG หรือ PNG')}}out.push({name:f.name,size:f.size,img})}return out}
const thumbs=l=>l&&l.length?`<div class="thumbs">${l.map(f=>`<div class="thumb">${f.img?`<img src="${esc(f.img)}" alt="${esc(f.name)}" data-act="zoom">`:''}${esc(f.name)}</div>`).join('')}</div>`:'';

/* original demo mascot, drawn at the same stages the queue uses */
function mascot(stage,label){
 const c=currentColors();
 const pts=18,cx=100,cy=114,r=60;let body='';
 for(let i=0;i<=pts;i++){const a=i/pts*Math.PI*2,x=(cx+r*Math.cos(a)).toFixed(1),y=(cy+r*Math.sin(a)).toFixed(1);
  if(!i)body=`M${x} ${y}`;else{const m=(i-.5)/pts*Math.PI*2;body+=`Q${(cx+(r+13)*Math.cos(m)).toFixed(1)} ${(cy+(r+13)*Math.sin(m)).toFixed(1)} ${x} ${y}`}}
 const leaf='M100 55C82 28 60 34 54 46C70 46 74 62 88 62C92 70 108 70 112 62C126 62 130 46 146 46C140 34 118 28 100 55Z';
 const open=`<svg viewBox="0 0 200 200" role="img" aria-label="${label||'มาสคอตลิ้นจี่'}">`;
 if(stage<2)return open+`<g fill="none" stroke="${c.line}" stroke-width="2" stroke-dasharray="5 5"><circle cx="100" cy="114" r="64"/>${stage?'<path d="M100 28V188M24 114H176"/><ellipse cx="100" cy="48" rx="40" ry="16"/>':''}</g></svg>`;
 const line=stage===2?c.accent:c.strong;
 const fill=c=>stage===2?'none':c;
 let g=`<g stroke="${line}" stroke-width="${stage===2?2.5:4}" stroke-linejoin="round" stroke-linecap="round" fill="none">
 <path d="M78 172q-4 16-16 14M122 172q4 16 16 14"/>
 <path d="${body}" fill="${fill(c.accent)}"/>
 <ellipse cx="100" cy="119" rx="45" ry="41" fill="${fill(c.surface)}"/>
 <path d="${leaf}" fill="${fill(c.soft)}"/><path d="M100 55q-2-18 10-26"/>
 <path d="M152 140L180 88" stroke-width="${stage===2?3:7}"/><path d="M180 88q-3-18 10-24q8 14-2 28Z" fill="${fill(c.accent)}"/>
 <circle cx="152" cy="139" r="10" fill="${fill(c.accent)}"/><path d="M45 128q-18 2-20-14"/>
 <path d="M91 132q9 10 18 0"/></g>
 <g fill="${line}"><ellipse cx="82" cy="114" rx="5.5" ry="7.5"/><ellipse cx="118" cy="114" rx="5.5" ry="7.5"/></g>`;
 if(stage===2)g+=`<g fill="none" stroke="${c.line}" stroke-width="1.2" stroke-dasharray="4 5"><circle cx="103" cy="111" r="66"/><path d="M100 40V186M40 117H162"/></g>`;
 if(stage>=4)g+=`<path d="M151 146q-22 30-62 24q38 22 66-10Z" fill="${c.strong}"/>
 <g fill="${c.accent}"><ellipse cx="70" cy="130" rx="9" ry="6"/><ellipse cx="130" cy="130" rx="9" ry="6"/></g>
 <g fill="${c.surface}"><circle cx="84" cy="111" r="2.4"/><circle cx="120" cy="111" r="2.4"/></g>
 <path d="M58 88q8-14 22-19" stroke="${c.surface}" stroke-width="7" fill="none" stroke-linecap="round"/>
 <g fill="${c.blush}"><path d="M32 52l4 11 11 4-11 4-4 11-4-11-11-4 11-4Z"/><path d="M170 148l3 8 8 3-8 3-3 8-3-8-8-3 8-3Z"/></g>`;
 return open+g+'</svg>';
}
/* how much of a figure each commission type includes */
function crop(name){
 const c=currentColors();
 const k=/เต็ม/.test(name)?'full':/ครึ่ง/.test(name)?'half':/ชิบิ/.test(name)?'chibi':'head';
 const fig=k==='chibi'?'<circle cx="50" cy="48" r="28"/><path d="M34 100q0-26 16-26t16 26Z"/>':'<circle cx="50" cy="30" r="16"/><path d="M28 78q0-30 22-30t22 30l-8 2-3-12v24l4 24H53l-3-20-3 20H35l4-24V68l-3 12Z"/>';
 const box={head:'18 8 64 56',half:'12 8 76 76',full:'6 6 88 110',chibi:'10 8 80 104'}[k];
 const [x,y,w,h]=box.split(' ');
 return `<svg class="crop" viewBox="0 0 100 122" aria-hidden="true"><g fill="${c.accent}">${fig}</g><rect x="${x}" y="${y}" width="${w}" height="${h}" rx="8" fill="none" stroke="${c.strong}" stroke-width="2.5" stroke-dasharray="6 5"/></svg>`;
}
const berry=f=>`<svg class="berry ${f?'f':''}" viewBox="0 0 24 24" aria-hidden="true"><path d="M12 22C5 18 3 11 5 8c2-3 5-2 7-1 2-1 5-2 7 1 2 3 0 10-7 14ZM8 4l4 3 4-3M12 7V2"/></svg>`;
const empty=t=>`<div class="empty">${mascot(2)}${t}</div>`;
/* views */
const stars=n=>{const count=Math.max(0,Math.min(5,Number(n)||0));return `<span class="stars" role="img" aria-label="${count} จาก 5 ลูก">${[1,2,3,4,5].map(i=>berry(i<=count)).join('')}</span>`};
let filter='ทั้งหมด', portfolioActive='', track='', draft={refs:[],slip:null,type:''}, done='', rating=0, authed=false, tab='orders', openOrder='', editWork='';
const demoTag=x=>x.demo?'<span class="tag">ตัวอย่าง</span>':'';
const active=()=>backendReady?(S.queue||[]):S.orders.filter(o=>o.status>=0&&o.status<4).reverse().sort((a,b)=>b.status-a.status);
/* a drink that fills one layer per queue step */
function glass(status){
 const c=currentColors(),n=Math.max(0,status+1),cols=[c.control,c.accent,c.soft,c.blush,c.strong],x=y=>18+(y-34)*.13;
 let g=`<svg class="glass" viewBox="0 0 100 150" role="img" aria-label="ความคืบหน้า ${n} จาก 5 ขั้น"><path d="M62 52L80 6" stroke="${c.strong}" stroke-width="5.5" stroke-linecap="round"/><path d="M62 52L80 6" stroke="${c.surface}" stroke-width="2" stroke-dasharray="4 5" stroke-linecap="round" opacity=".65"/><path d="M18 34H82L69 134Q68 140 62 140H38Q32 140 31 134Z" fill="${c.surface}"/>`;
 for(let i=0;i<n;i++){const b=138-i*19,t=b-19;g+=`<path d="M${x(t)} ${t}H${100-x(t)}L${100-x(b)} ${b}H${x(b)}Z" fill="${cols[i]}"/>`}
 if(n>0){const topY=138-n*19;g+=`<ellipse cx="50" cy="${topY}" rx="${(50-x(topY)).toFixed(1)}" ry="3.4" fill="${c.surface}" opacity=".55"/><g fill="${c.surface}" opacity=".55"><circle cx="42" cy="128" r="2.3"/><circle cx="56" cy="123" r="1.8"/><circle cx="48" cy="112" r="2.1"/></g>`}
 g+=`<path d="M25 42L35 128" stroke="${c.surface}" stroke-width="3.2" stroke-linecap="round" opacity=".55"/><path d="M18 34H82L69 134Q68 140 62 140H38Q32 140 31 134Z" fill="none" stroke="${c.strong}" stroke-width="3" stroke-linejoin="round"/>`;
 if(n>=5)g+=`<path d="M28 38C14 32 12 20 17 16c4-4 8-2 11 0 3-2 8-4 12 0 4 6 1 16-12 22Z" fill="${c.control}" stroke="${c.strong}" stroke-width="2.5"/><path d="M21 16l7 3 7-3-7-6Z" fill="${c.accent}"/>`;
 return g+'</svg>';
}
const sticker=(id,cls='sweetkitty',loading='lazy')=>`<img class="${cls}" src="assets/sweetkitty/${String(id).padStart(2,'0')}.png" alt="" aria-hidden="true" loading="${loading}">`;
const HERO_CARDS=[{id:1,no:'01',sub:'sweet kitty cake'},{id:4,no:'02',sub:'berry cream parfait'},{id:8,no:'03',sub:'strawberry shortcake'},{id:7,no:'04',sub:'meow swiss roll'},{id:3,no:'05',sub:'berry butter toast'}];
const CLICK_STICKERS=[8,7,12,14,15];
let menuPick='', ostep=0, heroCardIdx=0, clickIdx=0, dragSuppressClick=false;
function heroDeck(s=S.shop){
 const custom=[s.hero,s.hero2,s.hero3];
 if(custom.some(Boolean))return [0,1,2].map(i=>custom[i]?{src:custom[i],no:`0${i+1}`,sub:'original art · tap me ✦',photo:true}:{src:`assets/sweetkitty/${String(HERO_CARDS[i].id).padStart(2,'0')}.png`,no:HERO_CARDS[i].no,sub:`${HERO_CARDS[i].sub} · tap me ✦`,photo:false});
 return HERO_CARDS.map(c=>({src:`assets/sweetkitty/${String(c.id).padStart(2,'0')}.png`,no:c.no,sub:`${c.sub} · tap me ✦`,photo:false}));
}
const typeArt=t=>t.img?`<img class="crop" src="${esc(t.img)}" alt="${esc(t.name)}">`:crop(t.name);
const dishView=t=>t?`${typeArt(t)}<h3>${esc(t.name)}</h3><div class="big">${baht(t.price)}</div><p class="muted">${t.img?(esc(t.note)||'ภาพตัวอย่างของเมนูนี้'):'กรอบเส้นประคือส่วนของตัวละครที่วาด'}</p><button class="btn" data-act="pick" data-id="${esc(t.id)}">สั่งเมนูนี้</button>`:'';
const menuPanel=t=>`${dishView(t)}${sticker(10,'menu-sweetkitty')}`;
const picked=()=>S.types.find(x=>x.id===draft.type)||S.types[0]||{id:'',name:'-',price:0,note:''};
function bill(){const t=picked(),n=$('#od-name')?.value.trim();return `<div class="bill-punch" aria-hidden="true"><i></i><span>ORDER SLIP · ♡ SAIKO</span><i></i></div><div class="bill-head"><h3>ใบออเดอร์</h3></div><div class="line"><span>เมนู</span><b>${esc(t.name)}</b></div><div class="line"><span>ชื่อ</span><b>${n?esc(n):'-'}</b></div><div class="line"><span>ไฟล์เรฟ</span><b>${draft.refs.length} ไฟล์</b></div><div class="line"><span>สลิป</span><b>${draft.slip?'แนบแล้ว':'ยังไม่แนบ'}</b></div><div class="line bill-total-line"><span>ยอดชำระ</span><b class="big">${baht(t.price)}</b></div><div class="bill-foot" aria-hidden="true"><span>SWEET ORDER PAD</span> <b>♡ SAIKO</b></div>`}
const upBill=()=>{const b=$('#bill');if(!b)return;b.innerHTML=bill();b.classList.remove('is-updating');void b.offsetWidth;b.classList.add('is-updating')};
function goStep(n){ostep=n;document.querySelectorAll('[data-step]').forEach(e=>e.hidden=+e.dataset.step!==n);document.querySelectorAll('.tabs li').forEach((e,i)=>i===n?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current'));$('.pad').scrollIntoView({block:'start'})}

const V={
home(){const s=S.shop,t=S.types.find(x=>x.id===menuPick)||S.types[0],deck=heroDeck(s),idx=((heroCardIdx%deck.length)+deck.length)%deck.length,curC=deck[idx],prevC=deck[(idx+deck.length-1)%deck.length],nextC=deck[(idx+1)%deck.length];
const tick=(S.types.length?S.types.map(x=>`<span>${esc(x.name)} ${baht(x.price)}</span><span>✦</span>`):[`<span>${esc(s.name)}</span>`]).join('').repeat(3);
return `
<section class="front"><div class="wrap hero"><div class="stack">
 <div class="hero-kicker"><span aria-hidden="true">✿</span> SAIKO SWEET CLUB · LITTLE ART STUDIO <span aria-hidden="true">✿</span></div>
 <span class="sign">${s.open?'เปิดรับคิว':'ปิดรับคิวชั่วคราว'}</span>
 <h1><span class="word">${esc(s.name.split(' ')[0])}</span><span class="sub">${esc(s.name.split(' ').slice(1).join(' '))}</span></h1><p class="hero-description">${esc(s.desc)}</p>
 <div class="row hero-actions"><a class="btn" href="#order">สั่งวาดรูป <span aria-hidden="true">↗</span></a><a class="btn ghost" href="#queue">เช็กคิวของฉัน</a></div>
 <button class="hero-lucky" data-act="lucky"><span aria-hidden="true">✦</span> สุ่มเมนูให้หน่อย <span aria-hidden="true">↘</span></button>
 <p class="hero-lucky-note" id="lucky-note" aria-live="polite">กดสุ่มหาเมนูที่ใช่ แล้วดูภาพตัวอย่างได้เลย ♡</p>
 <p class="queue-note"><span class="queue-dot" aria-hidden="true"></span>ตอนนี้มีงานในคิว ${active().length} งาน <a href="#queue">เช็กคิวล่าสุด ↗</a></p></div>
 <div class="hero-stage" id="hero-stage"><div class="hero-orbit" aria-hidden="true"></div>
  <button type="button" class="hero-back-card is-left" data-act="flipcard" data-id="-1" aria-label="ดูการ์ดก่อนหน้า"><span>NO. ${prevC.no}</span><img id="hero-back-left" class="${prevC.photo?'is-photo':''}" src="${esc(prevC.src)}" alt="" loading="lazy"></button>
  <button type="button" class="hero-back-card is-right" data-act="flipcard" data-id="1" aria-label="ดูการ์ดถัดไป"><span>NO. ${nextC.no}</span><img id="hero-back-right" class="${nextC.photo?'is-photo':''}" src="${esc(nextC.src)}" alt="" loading="lazy"></button>
  <button type="button" class="hero-art-card" data-act="flipcard" data-id="1" aria-label="แตะเพื่อสับการ์ดหน้าแรก"><div class="hero-art-top"><span>SAIKO’S SWEET CLUB</span><b id="hero-card-no">NO. ${curC.no}</b></div>
   <div class="hero-art-window"><img class="hero-art-img ${curC.photo?'is-photo':''}" id="hero-card-img" src="${esc(curC.src)}" alt="${curC.photo?'ภาพประจำร้าน':''}" loading="eager"><span class="hero-holo" aria-hidden="true"></span></div>
   <div class="hero-art-bottom"><span id="hero-card-sub">${curC.sub}</span><strong>♡ SAIKO</strong></div></button>
  ${sticker(2,'hero-stage-bow')}${sticker(12,'hero-stage-cherry')}
  <div class="hero-stamp" aria-hidden="true"><b>100%</b><span>made<br>with ♡</span></div>
  <div class="hero-confetti" aria-hidden="true"><i>✦</i><i>♡</i><i>✧</i><i>✦</i><i>·</i><i>♡</i></div>
 </div></div></section>
<div class="ticker" aria-hidden="true"><div><div>${tick}</div><div>${tick}</div></div></div>
<section class="wrap sect" id="menu-showcase"><div class="menu"><div><span class="menu-kicker">✿ THE COMMISSION MENU</span><h2>เมนูวันนี้</h2><p class="muted">กดเลือกเมนูเพื่อดูว่าได้ภาพแบบไหน (ราคาตัวอย่าง)</p>
 ${S.types.map((x,i)=>`<button class="dish" data-act="dish" data-id="${esc(x.id)}" aria-pressed="${x===t}"><span><em class="dish-num">${String(i+1).padStart(2,'0')}</em>${esc(x.name)}<i></i><b>${baht(x.price)}</b></span><small>${esc(x.note)}</small></button>`).join('')||empty('ยังไม่มีเมนู')}</div>
 <div class="menu-rings" aria-hidden="true"><i></i><i></i><i></i><i></i><i></i><i></i></div>
 <div class="dish-view" id="dish">${menuPanel(t)}</div></div></section>
<section class="case"><div class="case-awning" aria-hidden="true"></div><div class="wrap stack"><div class="row between case-heading"><h2>ตู้โชว์ผลงาน</h2>${sticker(14,'case-flower')}<a href="#portfolio">ดูทั้งตู้ ↗</a></div>
 <div class="shelf">${S.works.map(w=>`<button class="arch" data-act="work" data-id="${esc(w.id)}"><img src="${esc(w.img)}" alt="${esc(w.title)}"><span>${esc(w.title)}</span></button>`).join('')||empty('ยังไม่มีผลงาน')}</div></div></section>
<section class="wrap sect how"><div><h2 class="how-title">สั่งยังไง ${sticker(15,'how-berry')}</h2><ol><li>เลือกเมนูที่อยากได้</li><li>บอกบรีฟ แนบเรฟและสลิป</li><li>เช็กคิวด้วยรหัสของตัวเอง</li><li>รับงานแล้วให้คะแนน</li></ol></div>
 <div class="board"><h2 class="board-title">กฎของร้าน ${sticker(2,'board-bow')}</h2><ul>${s.terms.split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div></section>`},

 portfolio(){const cats=['ทั้งหมด',...new Set(S.works.map(w=>w.cat))];if(!cats.includes(filter))filter='ทั้งหมด';const l=S.works.filter(w=>filter==='ทั้งหมด'||w.cat===filter);const selected=l.find(w=>w.id===portfolioActive)||l[0]||null;portfolioActive=selected?.id||'';const index=selected?l.indexOf(selected):0;const total=String(l.length).padStart(2,'0');return `<div class="portfolio-page"><section class="portfolio-stage" aria-label="แฟ้มผลงาน SAIKO">
<div class="portfolio-topline"><div class="portfolio-signature"><span class="portfolio-seal" aria-hidden="true">✿</span><span><strong>SAIKO COMMISSION</strong><small>ILLUSTRATION ARCHIVE</small></span></div><div class="portfolio-filters" role="group" aria-label="กรองหมวดผลงาน">${cats.map(c=>`<button type="button" class="portfolio-filter ${c===filter?'is-current':''}" data-act="filter" data-id="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join('')}</div></div>
${selected?`<div class="portfolio-gallery" id="portfolio-gallery" aria-label="เลือกชมผลงานแนวนอน">${l.map((w,i)=>`<button type="button" class="gallery-piece ${w.id===selected.id?'is-active':''}" data-act="selectwork" data-id="${esc(w.id)}" aria-pressed="${w.id===selected.id}" aria-label="เลือกผลงาน ${esc(w.title)} หมวด ${esc(w.cat)}"><img src="${esc(w.img)}" alt="${esc(w.title)}" loading="${i===0?'eager':'lazy'}"><span class="piece-shade"></span><span class="piece-index">${String(i+1).padStart(2,'0')} <i>/</i> ${total}</span><span class="piece-caption"><small>${esc(w.cat)}</small><strong>${esc(w.title)}</strong></span><span class="piece-plus" aria-hidden="true">↗</span></button>`).join('')}</div>
<div class="portfolio-bottomline"><div class="portfolio-current" aria-live="polite"><span class="portfolio-eyebrow">SELECTED ARTWORK · ${String(index+1).padStart(2,'0')} / ${total}</span><h1>${esc(selected.title)}</h1><p>${esc(selected.cat)} · ภาพวาดจาก SAIKO commission</p></div><div class="portfolio-progress" aria-label="ผลงานที่ ${index+1} จาก ${l.length}"><span>${String(index+1).padStart(2,'0')}</span><i><u style="width:${(index+1)/l.length*100}%"></u></i><span>${total}</span></div><div class="portfolio-actions"><button type="button" class="portfolio-arrow" data-act="prevwork" aria-label="ผลงานก่อนหน้า">←</button><button type="button" class="portfolio-arrow" data-act="nextwork" aria-label="ผลงานถัดไป">→</button><button type="button" class="portfolio-open" data-act="work" data-id="${esc(selected.id)}">ดูภาพเต็ม <span aria-hidden="true">↗</span></button></div></div>`:`<div class="portfolio-empty">${sticker(6,'portfolio-empty-art')}<span class="portfolio-eyebrow">SAIKO · SELECTED WORKS</span><h1>ตู้โชว์ผลงาน</h1><p>ร้านเพิ่มผลงานได้จากหลังบ้าน</p></div>`}
<div class="portfolio-hint"><span>ลากหรือปัดเพื่อชมผลงาน</span><span aria-hidden="true">↔</span></div></section></div>`},

queue(){const o=track?(backendReady?(lookupOrder?.code===track?lookupOrder:null):S.orders.find(x=>x.code===track)):null;const q=active();
const mask=n=>backendReady?n:n.startsWith('ตัวอย่าง')?n:[...n].slice(0,2).join('')+'***';
let result='';
if(track&&!o)result='<div class="empty">ไม่พบรหัสนี้ ตรวจตัวอักษรแล้วลองอีกครั้ง</div>';
if(o){const hasReview=backendReady?o.hasReview:S.reviews.some(r=>r.code&&r.code===o.code);result=`<div class="trackbox">${glass(o.status)}<article class="receipt order-receipt stack">
<div class="receipt-header"><div class="receipt-brand">${sticker(2,'receipt-sticker')}<div><span class="receipt-kicker">${esc(S.shop.name)} · SWEET ART STUDIO</span><h2>${o.paid?'ใบเสร็จรับเงิน':'สรุปคำสั่งจ้าง'}</h2><small>${o.created?`วันที่ ${esc(o.created)}`:'ขอบคุณที่เลือกใช้บริการ'}</small></div></div><span class="receipt-stamp ${o.paid?'is-paid':''}">${o.paid?'ชำระแล้ว':'รอตรวจชำระ'}</span></div>
<div class="receipt-code"><div><small>${o.paid?'เลขที่ใบเสร็จ · รหัสคิว':'รหัสคิว'}</small><strong>${esc(o.code)}</strong></div><span class="pill on">${o.status<0?'ยกเลิก':STEPS[o.status]}</span></div>
<ul class="progress">${STEPS.map((n,i)=>`<li class="${i<=o.status?'f':''} ${i===o.status?'now':''}">${n}</li>`).join('')}</ul>
<section class="receipt-details"><div class="receipt-items-head"><span>รายการ</span><span>ราคา</span></div><div class="line"><span>เมนู / ประเภทงาน</span><b>${esc(o.type)}</b></div><div class="receipt-total"><span>ยอดรวมสุทธิ</span><strong>${baht(o.price)}</strong></div><div class="line receipt-payment"><span>การชำระเงิน</span><b>${o.paid?'ยืนยันรับเงินแล้ว':o.slip?'ร้านกำลังตรวจสลิป':'ยังไม่ได้รับสลิป'}</b></div></section>
${o.note?`<p><strong>ข้อความจากร้าน:</strong> ${esc(o.note)}</p>`:''}
${!o.slip&&!o.paid&&o.status===0?'<label>แนบสลิป<input type="file" accept="image/*" data-up="lateslip"></label>':''}
${o.delivered.length?'<h3>ไฟล์งานจากร้าน</h3>'+thumbs(o.delivered):''}
${o.status===4&&!hasReview?'<div class="receipt-review-cta"><span>ได้รับงานแล้วใช่ไหม? ฝากคะแนนให้ร้านได้นะ ♡</span><button type="button" class="btn small" data-act="reviewpage">เขียนรีวิว</button></div>':''}
${hasReview?'<p class="muted receipt-review-sent">รีวิวของออเดอร์นี้แล้ว · ขอบคุณมากนะ ♡</p>':''}<div class="receipt-footer"><span>ขอบคุณที่อุดหนุน ${esc(S.shop.name)}</span><small>MADE WITH LOVE · ♡ SAIKO</small></div></article></div>`}
return `<div class="stack" style="gap:32px"><div class="page-title"><div><h1>คิวหลังเคาน์เตอร์</h1><p class="muted">งานคืบหน้าหนึ่งขั้น แก้วก็เติมขึ้นหนึ่งชั้น</p></div>${sticker(12,'page-sweetkitty')}</div>
<form data-form="track" class="search"><input id="tk" aria-label="รหัสคิว" value="${esc(track)}" placeholder="ใส่รหัสคิว เช่น SK-ABC123" autocomplete="off"><button class="btn">ค้นหา</button></form>${result}
<h2>กำลังทำ ${q.length} แก้ว</h2>
<div class="rail">${q.map((x,i)=>`<div class="receipt"><i></i><h3>คิว ${i+1}</h3>${glass(x.status)}<strong>${esc(mask(x.name))}</strong><p class="muted">${esc(x.type)}</p><span class="pill on">${STEPS[x.status]}</span></div>`).join('')||empty('ยังไม่มีงานในคิว')}</div></div>`},

reviews(){const l=S.reviews.filter(r=>r.approved),avg=l.length?l.reduce((a,r)=>a+r.stars,0)/l.length:0;const reviewPanel=`<form data-form="review" class="card stack review-write-card"><div class="review-card-sparkles" aria-hidden="true">✦　♡　✧</div><h2>ฝากรีวิวงานของเรา</h2><p class="muted" style="text-align:center">แตะสตรอว์เบอร์รีเพื่อให้คะแนน แล้วเล่าความประทับใจได้เลย ♡</p><div class="rate" role="group" aria-label="คะแนน">${[1,2,3,4,5].map(n=>`<button type="button" data-act="rate" data-id="${n}" aria-label="${n} ลูก" aria-pressed="${n===rating}">${berry(n<=rating)}</button>`).join('')}</div><p class="review-rating-hint" id="review-rating-hint" aria-live="polite">${rating?['','ยังพอมีที่ให้หวานขึ้น','น่ารักดี','ประทับใจ','หวานละมุน','หวานเต็มสิบ'][rating]:'แตะสตรอว์เบอร์รีเพื่อให้คะแนน'}</p><label>ชื่อที่แสดง<input id="rv-name" required maxlength="30"></label><label>ความเห็น<textarea id="rv-text" required maxlength="400" placeholder="เล่าความประทับใจที่มีต่องานได้เลย"></textarea></label><div class="review-submit-row"><button class="btn">ส่งรีวิว <span aria-hidden="true">♡</span></button><span>รีวิวจะแสดงบนกระดานทันที ♡</span></div></form>`;return `<div class="stack review-page" style="gap:32px"><div class="page-title"><div><span class="review-eyebrow">A LITTLE LOVE NOTE</span><h1>รีวิวจากลูกค้า</h1><p class="muted">ความรู้สึกดี ๆ จากงานที่ส่งถึงมือแล้ว ♡</p></div>${sticker(11,'page-sweetkitty')}</div>
${reviewPanel}
<div class="score"><b>${l.length?avg.toFixed(1):'-'}</b>${stars(Math.floor(avg))}<p class="muted">จาก ${l.length} รีวิว${l.some(r=>r.demo)?' (มีข้อมูลตัวอย่าง)':''}</p>
${[5,4,3,2,1].map(n=>{const c=l.filter(r=>r.stars===n).length;return `<div class="bar"><span>${n} ${berry(true)}</span><i><u style="width:${l.length?c/l.length*100:0}%"></u></i><span>${c}</span></div>`}).join('')}</div>
${l.length?`<div class="notes">${[...l].reverse().map((r,i)=>`<div class="note review-note" style="--review-index:${i%8}"><div class="row between"><span class="review-note-stars">${stars(r.stars)}</span>${demoTag(r)}</div><p>${esc(r.text)}</p><div class="review-note-author"><span class="review-avatar" aria-hidden="true">${esc([...r.name][0]||'♡')}</span><span><strong>${esc(r.name)}</strong><small>${esc(r.created)}</small></span></div>${r.reply?`<p class="review-reply"><b>SAIKO ตอบกลับ</b><br>${esc(r.reply)}</p>`:''}</div>`).join('')}</div>`:empty('ยังไม่มีรีวิว')}</div>`},

order(){const s=S.shop;
if(done)return `<div class="receipt stack" style="text-align:center;max-width:440px;margin:0 auto"><h2>รับออเดอร์แล้ว</h2><div style="width:110px;margin:0 auto">${glass(0)}</div><p>รหัสคิวของคุณ</p><div class="big" id="newcode">${esc(done)}</div><p class="muted">เก็บรหัสนี้ไว้ติดตามงานและให้คะแนน</p><div class="row" style="justify-content:center"><button class="btn ghost" data-act="copy" data-id="${esc(done)}">คัดลอกรหัส</button><button class="btn" data-act="totrack">ดูสถานะงาน</button><button class="btn ghost" data-act="again">สั่งอีกงาน</button></div></div>`;
 if(!s.open)return '<div class="empty"><h2>ยังไม่เปิดรับคิว</h2><p>ติดตามประกาศเปิดคิวจากช่องทางของร้านได้ด้านล่าง</p></div>';
 if(backendReady&&!s.qr)return '<div class="empty"><h2>ระบบรับออเดอร์กำลังตั้งค่า</h2><p>ร้านจะเปิดรับงานเมื่อเพิ่ม QR และรายละเอียดการชำระเงินแล้ว</p></div>';
 if(!S.types.length)return '<div class="empty"><h2>ยังไม่มีเมนูสั่งวาด</h2><p>ร้านเพิ่มเมนูและราคาได้จากหลังบ้าน</p></div>';
const t=picked();draft.type=t.id;ostep=0;
return `<div class="stack"><div class="page-title"><div><h1>สั่งวาดรูป</h1></div>${sticker(5,'page-sweetkitty')}</div>${backendReady?'':`<div class="security-notice"><strong>หน้าเว็บตัวอย่าง ห้ามใช้ข้อมูลจริง</strong><p>ข้อมูลและไฟล์ที่แนบจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น และไม่ส่งถึงร้าน กรุณาอย่าแนบสลิปจริงหรือข้อมูลติดต่อจริง</p></div>`}<div class="pad"><form data-form="order" class="stack" novalidate>
<ol class="tabs"><li aria-current="step">1 เมนู</li><li>2 บรีฟ</li><li>3 จ่ายเงิน</li></ol>
<div class="stack" data-step="0"><div class="picks">${S.types.map(x=>`<label><input type="radio" name="od-type" value="${esc(x.id)}" ${x.id===t.id?'checked':''}>${typeArt(x)}<strong>${esc(x.name)}</strong><span>${baht(x.price)}</span></label>`).join('')}</div><div><button type="button" class="btn" data-act="step" data-id="1">ถัดไป</button></div></div>
<div class="stack" data-step="1" hidden><label>ชื่อเล่น<input id="od-name" maxlength="30"></label><label>ช่องทางติดต่อกลับ (Facebook หรือ IG)<input id="od-contact" maxlength="80"></label><label>บรีฟงาน<textarea id="od-detail" maxlength="1500" placeholder="ตัวละคร ท่าทาง โทนสี สิ่งที่ไม่อยากให้ใส่"></textarea></label>
<label>ภาพเรฟ (สูงสุด 4 รูป รูปละ 15 MB)<input id="od-refs" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple data-up="refs"></label><div id="refs-list">${thumbs(draft.refs)}</div><p class="muted">ระบบเก็บรูปเป็นไฟล์ส่วนตัว ร้านเท่านั้นที่เปิดภาพเรฟและสลิปได้</p>
<div class="row"><button type="button" class="btn ghost" data-act="step" data-id="0">ย้อนกลับ</button><button type="button" class="btn" data-act="step" data-id="2">ถัดไป</button></div></div>
<div class="stack" data-step="2" hidden><img class="qr" src="${esc(s.qr||demoQR())}" alt="QR สำหรับชำระเงิน" data-act="zoom"><p style="white-space:pre-line;text-align:center">${esc(s.payNote)}</p>
<label>แนบสลิป<input id="od-slip" type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-up="slip"></label><div id="slip-list">${thumbs(draft.slip?[draft.slip]:[])}</div>
<label class="check"><input id="od-ok" type="checkbox">ฉันอ่านกฎร้านและประกาศการใช้ข้อมูลแล้ว</label><details><summary>อ่านกฎของร้าน</summary><p style="white-space:pre-line">${esc(s.terms)}</p></details>${backendReady?`<details><summary>อ่านประกาศการใช้ข้อมูลลูกค้า</summary><p style="white-space:pre-line">${esc(s.privacy||'')}</p></details>`:''}
<div class="row"><button type="button" class="btn ghost" data-act="step" data-id="1">ย้อนกลับ</button><button class="btn">ส่งออเดอร์</button></div></div>
</form><aside class="receipt" id="bill">${bill()}</aside></div></div>`},

admin(){if(backendDetected&&!backendReady)return `<div class="card login-card"><h2>หลังบ้านยังไม่พร้อม</h2><p class="muted">ต้องตั้งค่า D1, R2 และ Cloudflare Worker secrets ก่อน</p></div>`;if(!authed)return `<form data-form="login" class="card login-card" style="max-width:380px;margin:0 auto"><h2>หลังบ้านร้าน</h2>${sticker(13,'login-sweetkitty')}<label>${backendReady?'รหัสผ่านร้าน':'รหัส PIN เดโม'}<input id="${backendReady?'admin-password':'pin'}" type="password" autocomplete="current-password" required></label>${backendReady?'':`<p class="muted">PIN เดโม: 1234 · พรีวิวเท่านั้น</p>`}<button class="btn">เข้าสู่ระบบ</button></form>`;
const tabs={orders:'ออเดอร์',works:'ผลงาน',reviews:'รีวิว',shop:'ข้อมูลร้าน',password:'เปลี่ยนรหัสผ่าน'};
return `<div class="stack"><div class="row between admin-heading"><h2>หลังบ้านร้าน</h2>${sticker(9,'admin-sparkle')}<button class="btn ghost small" data-act="logout">ออกจากระบบ</button></div>
<div class="row">${Object.entries(tabs).map(([k,v])=>`<button class="chip" data-act="tab" data-id="${k}" aria-pressed="${tab===k}">${v}</button>`).join('')}</div>${A[tab]()}</div>`}
};

const del=(act,id,label='ลบ')=>`<button type="button" class="btn ghost small" data-act="${act}" data-id="${esc(id)}" data-confirm="กดอีกครั้งเพื่อยืนยัน">${label}</button>`;
const A={
orders(){const paid=S.orders.filter(o=>o.paid&&o.status>=0).reduce((a,o)=>a+o.price,0),queued=S.orders.filter(o=>o.status>=0&&o.status<4).length;return `
<form data-form="manualorder" class="card stack"><h3>เพิ่มคิวงาน</h3><p class="muted">บันทึกงานที่ลูกค้าสั่งผ่านช่องทางอื่น งานจะเข้ารายการออเดอร์และจัดการคิวได้ทันที</p><div class="two"><label>ชื่อลูกค้า<input id="mn-name" required maxlength="30"></label><label>ช่องทางติดต่อ<input id="mn-contact" required maxlength="80" placeholder="Facebook หรือ Instagram"></label><label>ประเภทงาน<input id="mn-type" required maxlength="60" list="manual-types"></label><label>ราคา (บาท)<input id="mn-price" type="number" min="0" max="10000000" step="1" required></label></div><datalist id="manual-types">${S.types.map(t=>`<option value="${esc(t.name)}">`).join('')}</datalist><label>รายละเอียดงาน<textarea id="mn-detail" maxlength="1500" required placeholder="บรีฟงานหรือข้อตกลงสำคัญ"></textarea></label><label class="check"><input id="mn-paid" type="checkbox">ยืนยันว่าได้รับเงินแล้ว (จะเริ่มที่สถานะรอคิว)</label><div><button class="btn">เพิ่มเข้าคิว</button></div></form>
<div class="stats"><div class="card"><b>${S.orders.filter(o=>o.status===0).length}</b>รอตรวจสลิป</div><div class="card"><b>${queued}</b>งานในคิว</div><div class="card"><b>${S.orders.filter(o=>o.status===4).length}</b>ส่งแล้ว</div><div class="card"><b>${baht(paid)}</b>ยอดที่ยืนยันแล้ว</div></div>
${[...S.orders].reverse().map(o=>`<div class="card stack"><div class="row between"><div><strong>${esc(o.code)}</strong> · ${esc(o.name)} · ${esc(o.type)} · ${baht(o.price)} ${o.manual?'<span class="pill">เพิ่มโดยร้าน</span>':''} ${demoTag(o)}</div><div class="row"><span class="pill">${o.status<0?'ยกเลิก':STEPS[o.status]}</span><button class="btn small" data-act="open" data-id="${esc(o.code)}" aria-expanded="${openOrder===o.code}">${openOrder===o.code?'ปิด':'จัดการ'}</button></div></div>
${openOrder===o.code?`<div class="two"><div class="stack"><p><strong>ติดต่อ:</strong> ${esc(o.contact)}<br><strong>วันที่สั่ง:</strong> ${esc(o.created)}</p><p style="white-space:pre-line">${esc(o.detail)}</p><div><strong>ไฟล์เรฟ</strong>${thumbs(o.refs)||'<p class="muted">ไม่มี</p>'}</div><div><strong>สลิป</strong>${o.slip?thumbs([o.slip]):'<p class="muted">ยังไม่แนบ</p>'}</div></div>
<form data-form="saveorder" data-id="${esc(o.code)}"><label>สถานะ<select id="st">${STEPS.map((v,i)=>`<option value="${i}" ${o.status===i?'selected':''}>${v}</option>`).join('')}<option value="-1" ${o.status<0?'selected':''}>ยกเลิก</option></select></label>
<label style="flex-direction:row;gap:8px"><input type="checkbox" id="pd" style="width:auto" ${o.paid?'checked':''}>ตรวจแล้ว ได้รับเงิน</label>
<label>ข้อความถึงลูกค้า<textarea id="nt">${esc(o.note)}</textarea></label>
<label>อัปโหลดไฟล์ส่งงาน (JPG, PNG, WEBP หรือ GIF)<input type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple data-up="deliver" data-id="${esc(o.code)}"></label>${thumbs(o.delivered)}
<div class="row"><button class="btn">บันทึก</button>${del('delorder',o.code,'ลบออเดอร์')}</div></form></div>`:''}</div>`).join('')||'<div class="empty">ยังไม่มีออเดอร์</div>'}`},
works(){return `<form data-form="addwork" class="card"><h3>เพิ่มผลงาน</h3><label>ชื่อผลงาน<input id="wk-title" required maxlength="50"></label><label>หมวด<input id="wk-cat" required maxlength="30" list="cats"></label><datalist id="cats">${S.types.map(t=>`<option value="${esc(t.name)}">`).join('')}</datalist><label>รูปภาพ<input id="wk-file" type="file" accept="image/*" required></label><div><button class="btn">เพิ่มผลงาน</button></div></form>
<div class="grid">${S.works.map(w=>`<div class="card work" style="cursor:default"><img src="${esc(w.img)}" alt=""><span><strong>${esc(w.title)}</strong><div class="row"><button type="button" class="btn small" data-act="replacework" data-id="${esc(w.id)}">เปลี่ยนรูป</button><input type="file" accept="image/jpeg,image/png,image/webp,image/gif" data-replacework="${esc(w.id)}" hidden><button type="button" class="btn ghost small" data-act="editwork" data-id="${esc(w.id)}" aria-expanded="${editWork===w.id}">${editWork===w.id?'ปิด':'แก้ไข'}</button>${del('delwork',w.id)}</div></span>${editWork===w.id?`<form data-form="savework" data-id="${esc(w.id)}" style="padding:12px 14px;border-top:1px solid var(--line)"><label>ชื่อผลงาน<input id="ew-title" value="${esc(w.title)}" required maxlength="50"></label><label>หมวด<input id="ew-cat" value="${esc(w.cat)}" required maxlength="30" list="cats"></label><label>เปลี่ยนรูปภาพ<input id="ew-file" type="file" accept="image/*"></label><div class="row"><button class="btn small">บันทึก</button><button type="button" class="btn ghost small" data-act="editwork" data-id="">ยกเลิก</button></div></form>`:''}</div>`).join('')}</div>`},
reviews(){return [...S.reviews].reverse().map(r=>`<form class="card" data-form="reply" data-id="${esc(r.id)}"><div class="row between"><div>${stars(r.stars)} ${esc(r.name)} ${demoTag(r)}</div><span class="pill ${r.approved?'':'on'}">${r.approved?'แสดงอยู่':'รออนุมัติ'}</span></div><p>${esc(r.text)}</p><label>คำตอบจากร้าน<input id="rp-${esc(r.id)}" value="${esc(r.reply)}"></label><div class="row"><button class="btn small">บันทึกคำตอบ</button><button type="button" class="btn ghost small" data-act="approve" data-id="${esc(r.id)}">${r.approved?'ซ่อน':'อนุมัติ'}</button>${del('delreview',r.id)}</div></form>`).join('')||empty('ยังไม่มีรีวิว')},
password(){return `<form data-form="password" class="card stack" style="max-width:480px;margin:0 auto"><h3>เปลี่ยนรหัสผ่านหลังบ้าน</h3><p class="muted">รหัสใหม่ต้องยาวอย่างน้อย 16 ตัวอักษร หลังบันทึก ระบบจะออกจากระบบทุกอุปกรณ์</p><label>รหัสผ่านปัจจุบัน<input id="pw-current" type="password" autocomplete="current-password" minlength="1" maxlength="256" required></label><label>รหัสผ่านใหม่<input id="pw-new" type="password" autocomplete="new-password" minlength="16" maxlength="256" required></label><label>ยืนยันรหัสผ่านใหม่<input id="pw-confirm" type="password" autocomplete="new-password" minlength="16" maxlength="256" required></label><div><button class="btn">บันทึกรหัสผ่านใหม่</button></div></form>`},
shop(){const s=S.shop,palette=previewColors||paletteColors(s.theme,s.custom,s.colors),theme=previewTheme||s.theme||'berry',custom=previewCustom||s.custom||PALETTE.accent;const f=(id,l,v,extra='')=>`<label>${l}<input id="${id}" value="${esc(v)}" ${extra}></label>`;return `
<form data-form="shop" class="card"><h3>ข้อมูลร้าน</h3>${f('s-name','ชื่อร้าน',s.name,'required maxlength="40"')}<label>คำแนะนำร้าน<textarea id="s-desc">${esc(s.desc)}</textarea></label>${f('s-banner','ข้อความแถบด้านบน',s.bannerText||'','maxlength="160" placeholder="ข้อความที่แสดงแถบสีชมพูด้านบนของเว็บไซต์"')}
${f('s-fb','ชื่อ Facebook',s.fbName)}${f('s-fburl','ลิงก์ Facebook (ขึ้นต้น https://)',s.fbUrl,'type="url"')}${f('s-ig','ชื่อ Instagram',s.ig)}
${f('s-bgm','เพลงพื้นหลังร้าน (ลิงก์ YouTube · เว้นว่างถ้าไม่เปิดเพลง)',s.bgmUrl||'','type="url" maxlength="300" placeholder="เช่น https://youtu.be/... หรือ https://www.youtube.com/watch?v=..."')}
<label>โลโก้<input id="s-logo" type="file" accept="image/*"></label>
<label>รูปการ์ดหน้าแรก ใบที่ 1 (ใบหน้า)<input id="s-hero" type="file" accept="image/*"></label>${s.hero?'<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-nohero" style="width:auto">ลบรูปใบที่ 1 (ใช้ภาพเดิม)</label>':''}
<label>รูปการ์ดหน้าแรก ใบที่ 2 (ด้านหลังขวา)<input id="s-hero2" type="file" accept="image/*"></label>${s.hero2?'<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-nohero2" style="width:auto">ลบรูปใบที่ 2 (ใช้ภาพเดิม)</label>':''}
<label>รูปการ์ดหน้าแรก ใบที่ 3 (ด้านหลังซ้าย)<input id="s-hero3" type="file" accept="image/*"></label>${s.hero3?'<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-nohero3" style="width:auto">ลบรูปใบที่ 3 (ใช้ภาพเดิม)</label>':''}
<label>รูป QR รับเงิน<input id="s-qr" type="file" accept="image/*"></label><label>รายละเอียดบัญชีและการโอน<textarea id="s-pay">${esc(s.payNote)}</textarea></label><label>กฎของร้าน (บรรทัดละข้อ)<textarea id="s-terms">${esc(s.terms)}</textarea></label>${backendReady?`<label>ประกาศการใช้ข้อมูลลูกค้า<textarea id="s-privacy" maxlength="3000" placeholder="ระบุข้อมูลที่เก็บ วัตถุประสงค์ ผู้ที่เข้าถึง ระยะเวลาเก็บ และช่องทางติดต่อเรื่องข้อมูลส่วนบุคคล">${esc(s.privacy||'')}</textarea></label><p class="muted">ต้องกรอกประกาศนี้ก่อนเปิดรับออเดอร์จริง</p>`:''}
<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-open" style="width:auto" ${s.open?'checked':''}>เปิดรับคิว</label>
<section class="color-editor" aria-labelledby="color-editor-title"><div class="row between"><div><h3 id="color-editor-title">ออกแบบสีทั้งเว็บ</h3><p class="muted">เลือกธีมตั้งต้น แล้วปรับสีของแต่ละส่วนได้ทันที</p></div><button type="button" class="btn ghost small" data-act="resetcolors">คืนค่าสีธีม</button></div>
<div class="two"><label>ธีมตั้งต้น<select id="s-theme">${Object.entries(allThemes()).map(([k,t])=>`<option value="${k}" ${theme===k?'selected':''}>${t.name}</option>`).join('')}</select></label><label>สีหลักสำหรับธีมกำหนดเอง<input id="s-custom" type="color" value="${esc(custom)}"></label></div>
<div class="color-settings">${COLOR_FIELDS.map(([key,label])=>`<label class="color-field" for="s-color-${key}"><span>${label}</span><input id="s-color-${key}" data-color="${key}" type="color" value="${esc(palette[key])}" aria-label="${label}"></label>`).join('')}</div></section>
${backendReady?'<p class="muted">เปลี่ยนรหัสผ่านได้จากแท็บ “เปลี่ยนรหัสผ่าน” ด้านบน</p>':''}<div><button class="btn">บันทึกข้อมูลร้าน</button></div></form>
<form data-form="types" class="card"><h3>เรตราคาและรูปเมนู</h3>${S.types.map(t=>`<div class="type-item" data-type="${esc(t.id)}">${typeArt(t)}<div class="stack" style="flex:1;gap:8px"><div class="row"><input aria-label="ชื่อแบบงาน" class="tn" value="${esc(t.name)}" placeholder="ชื่อแบบงาน" required style="flex:1 1 120px;width:auto"><input aria-label="ราคา" class="tp" type="number" min="0" value="${esc(t.price)}" placeholder="ราคา" required style="width:100px"><input aria-label="คำอธิบาย" class="td" value="${esc(t.note)}" placeholder="คำอธิบาย" style="flex:2 1 180px;width:auto">${del('deltype',t.id)}</div><div class="row"><label style="flex:1 1 200px">รูปตัวอย่างเมนู<input class="ti" type="file" accept="image/*"></label>${t.img?'<label class="check"><input type="checkbox" class="tc">กลับไปใช้ภาพเส้นประเดิม</label>':''}</div></div></div>`).join('')}<div class="row"><button class="btn">บันทึกราคา</button><button type="button" class="btn ghost" data-act="addtype">เพิ่มแบบงาน</button></div></form>
${backendReady?'':`<div class="card stack"><h3>ข้อมูลตัวอย่าง</h3><p class="muted">ลบผลงาน ออเดอร์ และรีวิวตัวอย่างก่อนดูพรีวิว</p><div class="row">${del('cleardemo','x','ลบข้อมูลตัวอย่าง')}${del('reset','x','คืนค่าเดโมทั้งหมด')}</div></div>`}`}
};

const PAGES={home:'หน้าแรก',portfolio:'ผลงาน',queue:'คิวงาน',reviews:'รีวิว',order:'สั่งวาด',admin:'หลังบ้าน'};
const route=()=>{const h=location.hash.slice(1);return PAGES[h]?h:'home'};
function chrome(){const s=S.shop,r=route(),t=allThemes(),cur=S.shop.theme;
 $('#head').innerHTML=`<a class="brand" href="#home"><span class="logo">${s.logo?`<img src="${esc(s.logo)}" alt="">`:mascot(4)}</span>${esc(s.name)}</a>
 <nav aria-label="เมนูหลัก">${Object.entries(PAGES).map(([k,v])=>`<a href="#${k}" ${k===r?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
 <div class="swatches" role="group" aria-label="เปลี่ยนสีเว็บ">${Object.entries(t).map(([k,v])=>`<button class="sw" data-act="theme" data-id="${k}" aria-pressed="${k===cur}" aria-label="${v.name}" title="${v.name}" style="background:${k==='night'?v.bg:v.accent}"></button>`).join('')}</div>`;
 $('#head .swatches')?.remove();
 const fb=/^https:\/\//.test(s.fbUrl)?`<a href="${esc(s.fbUrl)}" target="_blank" rel="noopener noreferrer">${esc(s.fbName)}</a>`:esc(s.fbName);
 const ig=s.ig.replace(/^@/,'');
 $('#foot').innerHTML=`<h2>แวะมาคุยกันได้${sticker(2,'footer-bow')}</h2><p>Facebook: ${fb}</p><p>Instagram: ${ig?`<a href="https://www.instagram.com/${encodeURIComponent(ig)}/" target="_blank" rel="noopener noreferrer">@${esc(ig)}</a>`:'-'}</p>`;
}
function render(){applyTheme();chrome();const r=route();$('#app').classList.toggle('admin-login',r==='admin'&&!authed);$('#app').innerHTML=r==='home'?V.home():r==='portfolio'?V.portfolio():`<div class="wrap page">${V[r]()}</div>`;}
/* re-render but keep scroll position */
const refresh=()=>{const y=scrollY;render();scrollTo(0,y)};
function zoom(src,title){const l=$('#lightbox');l.innerHTML=`<figure><img src="${esc(src)}" alt="${esc(title)}"><figcaption>${esc(title)}</figcaption><button class="btn" data-act="close">ปิด</button></figure>`;l.hidden=false;l.querySelector('button').focus()}
function scrollSelectedWork(restoreFocus=false){requestAnimationFrame(()=>{const item=$('#portfolio-gallery .gallery-piece.is-active');item?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'nearest',inline:'center'});if(restoreFocus)item?.focus({preventScroll:true})})}
function shiftPortfolio(delta,control=''){const list=S.works.filter(w=>filter==='ทั้งหมด'||w.cat===filter);if(!list.length)return;const current=list.findIndex(w=>w.id===portfolioActive);portfolioActive=list[(current+delta+list.length)%list.length].id;refresh();scrollSelectedWork(!['prevwork','nextwork'].includes(control));if(['prevwork','nextwork'].includes(control))requestAnimationFrame(()=>document.querySelector(`[data-act="${control}"]`)?.focus({preventScroll:true}))}

const ACT={
 filter:id=>{filter=id;portfolioActive='';refresh();scrollSelectedWork();requestAnimationFrame(()=>[...document.querySelectorAll('.portfolio-filter')].find(b=>b.dataset.id===id)?.focus({preventScroll:true}))},
 dish:id=>{menuPick=id;const panel=$('#dish');if(!panel)return;panel.innerHTML=menuPanel(S.types.find(t=>t.id===id));panel.classList.remove('is-picking');void panel.offsetWidth;panel.classList.add('is-picking');setTimeout(()=>panel.classList.remove('is-picking'),650);document.querySelectorAll('.dish').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))},
 lucky:()=>{if(!S.types.length)return toast('ร้านยังไม่มีเมนูให้สุ่ม');const current=menuPick||S.types[0]?.id,choices=S.types.filter(x=>x.id!==current),list=choices.length?choices:S.types,next=list[Math.floor(Math.random()*list.length)];ACT.dish(next.id);$('#lucky-note').textContent=`วันนี้ดวงเลือก “${next.name}” ${baht(next.price)} ♡`;const stage=$('#hero-stage');if(stage){stage.classList.remove('is-burst');void stage.offsetWidth;stage.classList.add('is-burst');setTimeout(()=>stage.classList.remove('is-burst'),1100)}$('#menu-showcase')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})},
 flipcard:dir=>{const stage=$('#hero-stage'),deck=heroDeck(),step=Number(dir)||1;heroCardIdx=(heroCardIdx+step+deck.length)%deck.length;const c=deck[heroCardIdx],pv=deck[(heroCardIdx+deck.length-1)%deck.length],nx=deck[(heroCardIdx+1)%deck.length],im=$('#hero-card-img'),no=$('#hero-card-no'),sub=$('#hero-card-sub'),bl=$('#hero-back-left'),br=$('#hero-back-right');if(im){im.src=c.src;im.classList.toggle('is-photo',c.photo)}if(no)no.textContent=`NO. ${c.no}`;if(sub)sub.textContent=c.sub;if(bl){bl.src=pv.src;bl.classList.toggle('is-photo',pv.photo);bl.previousElementSibling.textContent=`NO. ${pv.no}`}if(br){br.src=nx.src;br.classList.toggle('is-photo',nx.photo);br.previousElementSibling.textContent=`NO. ${nx.no}`}if(stage){stage.classList.remove('is-burst');void stage.offsetWidth;stage.classList.add('is-burst');setTimeout(()=>stage.classList.remove('is-burst'),950)}},
 pick:id=>{draft.type=id;done='';location.hash='order'},
 step:id=>{const n=+id;if(n===2&&['#od-name','#od-contact','#od-detail'].some(i=>!$(i).value.trim()))return toast('กรอกชื่อ ช่องทางติดต่อ และบรีฟให้ครบ');goStep(n)},
 work:id=>{const w=S.works.find(x=>x.id===id);if(w)zoom(w.img,w.title)},
 selectwork:id=>{portfolioActive=id;refresh();scrollSelectedWork(true)},
 prevwork:()=>shiftPortfolio(-1,'prevwork'),
 nextwork:()=>shiftPortfolio(1,'nextwork'),
 zoom:(_,el)=>zoom(el.src,el.alt),
 close:()=>$('#lightbox').hidden=true,
 rate:id=>{rating=+id;document.querySelectorAll('.rate button').forEach(b=>{const selected=+b.dataset.id===rating;b.querySelector('.berry').classList.toggle('f',+b.dataset.id<=rating);b.setAttribute('aria-pressed',selected);b.classList.toggle('is-picked',selected)});const hint=$('#review-rating-hint');if(hint)hint.textContent=['','ยังพอมีที่ให้หวานขึ้น','น่ารักดี','ประทับใจ','หวานละมุน','หวานเต็มสิบ'][rating]},
 reviewpage:()=>{rating=0;location.hash='reviews'},
 copy:id=>{const fail=()=>toast('คัดลอกไม่ได้ กดค้างที่รหัสเพื่อคัดลอก');try{navigator.clipboard.writeText(id).then(()=>toast('คัดลอกแล้ว'),fail)}catch(e){fail()}},
 totrack:async()=>{track=done;done='';lookupOrder=null;location.hash='queue';if(backendReady)await lookupByCode(track)},
 again:()=>{done='';refresh()},
 tab:id=>{tab=id;refresh()},
 logout:async()=>{try{if(backendReady)await api('/api/admin/logout',{method:'POST'});authed=false;adminSessionChecked=true;refresh()}catch(e){toast(e.message)}},
 resetcolors:async()=>{previewColors=null;previewTheme=null;previewCustom=null;if(await commit(s=>{delete s.shop.colors})){toast('คืนค่าสีธีมแล้ว');refresh()}},
 open:id=>{openOrder=openOrder===id?'':id;refresh()},
 delorder:async id=>{try{if(backendReady)await api(`/api/admin/orders/${encodeURIComponent(id)}`,{method:'DELETE'});else await commit(s=>s.orders=s.orders.filter(o=>o.code!==id));toast('ลบออเดอร์แล้ว');await reloadAdmin();refresh()}catch(e){toast(e.message)}},
 editwork:id=>{editWork=editWork===id?'':id;refresh()},
 replacework:id=>{[...document.querySelectorAll('[data-replacework]')].find(input=>input.dataset.replacework===id)?.click()},
 delwork:async id=>{if(editWork===id)editWork='';if(await commit(s=>s.works=s.works.filter(w=>w.id!==id))){toast('ลบผลงานแล้ว');refresh()}},
 delreview:async id=>{try{if(backendReady)await api(`/api/admin/reviews/${encodeURIComponent(id)}`,{method:'DELETE'});else await commit(s=>s.reviews=s.reviews.filter(r=>r.id!==id));await reloadAdmin();refresh()}catch(e){toast(e.message)}},
 approve:async id=>{try{if(backendReady){const r=S.reviews.find(r=>r.id===id);await api(`/api/admin/reviews/${encodeURIComponent(id)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({approved:!r.approved,reply:r.reply})})}else await commit(s=>{const r=s.reviews.find(r=>r.id===id);r.approved=!r.approved});await reloadAdmin();refresh()}catch(e){toast(e.message)}},
 addtype:async()=>{if(await commit(s=>s.types.push({id:uid(),name:'แบบงานใหม่',price:0,note:'',img:''})))refresh()},
 deltype:async id=>{if(await commit(s=>s.types=s.types.filter(t=>t.id!==id)))refresh()},
 cleardemo:async()=>{if(backendReady)return;if(await commit(s=>{for(const k of['works','orders','reviews'])s[k]=s[k].filter(x=>!x.demo)})){toast('ลบข้อมูลตัวอย่างแล้ว');refresh()}},
 reset:async()=>{if(backendReady)return;if(await commit(()=>{S=demo()})){syncBgm();toast('คืนค่าเดโมแล้ว');refresh()}},
 togglebgm:()=>{if(!ytPlayer||!ytReady||Date.now()-justUnlockedAt<250)return;if(bgmNeedsUnlock||ytPlayer.isMuted?.()){bgmNeedsUnlock=false;bgmUserPaused=false;try{ytPlayer.unMute();ytPlayer.setVolume(50);ytPlayer.playVideo();updateBgmUi(true)}catch(e){}return}if(ytPlayer.getPlayerState?.()===1){bgmUserPaused=true;ytPlayer.pauseVideo();updateBgmUi(false)}else{bgmUserPaused=false;ytPlayer.unMute();ytPlayer.setVolume(50);ytPlayer.playVideo();updateBgmUi(true)}},
 togglesakura:()=>toggleSakuraEffect()
};
let busy=0;
async function reloadAdmin(){if(!backendReady||!authed)return;const admin=await api('/api/admin/state');Object.assign(S,admin)}
async function lookupByCode(value){try{lookupOrder=await api('/api/lookup',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({code:value})})}catch(e){lookupOrder=null;toast(e.message)}refresh()}
const FORM={
 track:async()=>{track=$('#tk').value.trim().toUpperCase();rating=0;lookupOrder=null;if(backendReady)await lookupByCode(track);else refresh()},
 review:async()=>{if(!rating)return toast('เลือกจำนวนสตรอว์เบอร์รีก่อนส่ง');const name=$('#rv-name').value.trim(),text=$('#rv-text').value.trim();if(!name||!text)return toast('กรอกชื่อและความเห็นก่อนส่ง');
  try{if(backendReady){await api('/api/reviews',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,stars:rating,text})});const state=await api('/api/public/state');S.reviews=state.reviews}else await commit(s=>s.reviews.push({id:uid(),code:'',name,stars:rating,text,approved:true,reply:'',created:today()}));rating=0;toast('ส่งรีวิวเรียบร้อย ขอบคุณมากนะ ♡');refresh();reviewConfetti()}catch(e){toast(e.message)}},
 order:async()=>{if(ostep<2)return ACT.step(ostep+1);if(busy)return toast('รอไฟล์โหลดเสร็จก่อน');const name=$('#od-name').value.trim(),contact=$('#od-contact').value.trim(),detail=$('#od-detail').value.trim();if(!name||!contact||!detail)return toast('กรอกชื่อ ช่องทางติดต่อ และบรีฟให้ครบ');
  if(!$('#od-slip').files[0])return toast('แนบสลิปก่อนส่งคำสั่งจ้าง');
  if(!$('#od-ok').checked)return toast('ติ๊กยอมรับกฎของร้านและประกาศการใช้ข้อมูลก่อนส่ง');
  if(backendDetected&&!backendReady)return toast('ระบบร้านยังตั้งค่าไม่ครบ จึงยังรับออเดอร์ไม่ได้');
  if(backendReady){const form=new FormData();form.set('name',name);form.set('contact',contact);form.set('detail',detail);form.set('typeId',picked().id);form.set('accepted','yes');for(const file of [...$('#od-refs').files].slice(0,4))form.append('refs',file);form.append('slip',$('#od-slip').files[0]);try{const result=await api('/api/orders',{method:'POST',body:form});done=result.code;draft={refs:[],slip:null,type:''};render();scrollTo(0,0)}catch(e){toast(e.message)}return}
  const c=code();
  if(await commit(s=>s.orders.push({code:c,name,contact,type:picked().name,price:picked().price,detail,refs:draft.refs,slip:draft.slip,paid:false,status:0,delivered:[],note:'',created:today()}))){done=c;draft={refs:[],slip:null,type:''};render();scrollTo(0,0)}},
 login:async()=>{const password=$('#admin-password')?.value||$('#pin')?.value||'';try{if(backendReady){await api('/api/admin/login',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({password})});authed=true;adminSessionChecked=true;await reloadAdmin();refresh()}else if(password===S.shop.pin){authed=true;refresh()}else toast('รหัสผ่านไม่ถูกต้อง')}catch(e){toast(e.message)}},
 password:async()=>{const currentPassword=$('#pw-current').value,newPassword=$('#pw-new').value,confirmPassword=$('#pw-confirm').value;if(newPassword.length<16)return toast('รหัสผ่านใหม่ต้องยาวอย่างน้อย 16 ตัวอักษร');if(newPassword!==confirmPassword)return toast('ยืนยันรหัสผ่านใหม่ไม่ตรงกัน');try{await api('/api/admin/password',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({currentPassword,newPassword,confirmPassword})});authed=false;adminSessionChecked=true;tab='orders';refresh();toast('เปลี่ยนรหัสผ่านแล้ว กรุณาเข้าสู่ระบบด้วยรหัสใหม่')}catch(e){toast(e.message)}},
 manualorder:async()=>{const name=$('#mn-name').value.trim(),contact=$('#mn-contact').value.trim(),type=$('#mn-type').value.trim(),price=Number($('#mn-price').value),detail=$('#mn-detail').value.trim(),paid=$('#mn-paid').checked;if(!name||!contact||!type||!detail||!Number.isInteger(price)||price<0)return toast('กรอกข้อมูลคิวงานให้ครบและตรวจราคาอีกครั้ง');try{if(backendReady){const result=await api('/api/admin/orders/manual',{method:'POST',headers:{'Content-Type':'application/json'},body:JSON.stringify({name,contact,type,price,detail,paid})});await reloadAdmin();openOrder=result.code}else{const c=code();S.orders.push({code:c,name,contact,type,price,detail,refs:[],slip:null,paid,status:paid?1:0,delivered:[],note:'',created:today(),manual:true})}toast('เพิ่มคิวงานแล้ว');refresh()}catch(e){toast(e.message)}},
 saveorder:async f=>{const orderId=f.dataset.id,st=+$('#st').value,pd=$('#pd').checked,nt=$('#nt').value.trim();
  if(st>0&&!pd)return toast('ติ๊กยืนยันการรับเงินก่อนเลื่อนสถานะ');
  try{if(backendReady)await api(`/api/admin/orders/${encodeURIComponent(orderId)}`,{method:'PATCH',headers:{'Content-Type':'application/json'},body:JSON.stringify({status:st,paid:pd,note:nt})});else await commit(s=>Object.assign(s.orders.find(o=>o.code===orderId),{status:st===0&&pd?1:st,paid:pd,note:nt}));toast('บันทึกแล้ว');await reloadAdmin();refresh()}catch(e){toast(e.message)}},
 addwork:async()=>{const f=$('#wk-file').files[0],title=$('#wk-title').value.trim(),cat=$('#wk-cat').value.trim();if(!f||!title||!cat)return;let img;try{img=await readImage(f)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}
  if(await commit(s=>s.works.unshift({id:uid(),title,cat,img}))){toast('เพิ่มผลงานแล้ว');refresh()}},
 savework:async f=>{const id=f.dataset.id,title=$('#ew-title').value.trim(),cat=$('#ew-cat').value.trim(),file=$('#ew-file').files[0];if(!title||!cat)return toast('กรอกชื่อผลงานและหมวดให้ครบ');let img;if(file){try{img=await readImage(file)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}}
  if(await commit(s=>{const w=s.works.find(x=>x.id===id);if(!w)return;w.title=title;w.cat=cat;if(img){w.img=img;delete w.demo}})){editWork='';toast('บันทึกผลงานแล้ว');refresh()}},
 reply:async f=>{const id=f.dataset.id,v=$('#rp-'+id).value.trim();try{if(backendReady){const r=S.reviews.find(r=>r.id===id);await api(`/api/admin/reviews/${encodeURIComponent(id)}`,{method:'PUT',headers:{'Content-Type':'application/json'},body:JSON.stringify({approved:r.approved,reply:v})});await reloadAdmin();refresh()}else if(await commit(s=>s.reviews.find(r=>r.id===id).reply=v)){toast('บันทึกคำตอบแล้ว');refresh()}}catch(e){toast(e.message)}},
 shop:async()=>{const v=i=>$(i).value.trim(),rawBgm=v('#s-bgm'),ytId=extractYouTubeId(rawBgm);if(rawBgm&&!ytId)return toast('กรุณาใส่ลิงก์วิดีโอ YouTube ที่ถูกต้อง');const colors=Object.fromEntries(COLOR_FIELDS.map(([key])=>[key,$(`#s-color-${key}`).value]));const n={name:v('#s-name'),desc:v('#s-desc'),bannerText:v('#s-banner'),fbName:v('#s-fb'),fbUrl:v('#s-fburl'),ig:v('#s-ig'),bgmUrl:ytId?`https://www.youtube.com/watch?v=${ytId}`:'',payNote:v('#s-pay'),terms:v('#s-terms'),privacy:backendReady?v('#s-privacy'):(S.shop.privacy||''),open:$('#s-open').checked,theme:$('#s-theme').value,custom:$('#s-custom').value,colors};
  try{for(const[i,k,m]of[['#s-logo','logo',240],['#s-qr','qr',700],['#s-hero','hero',800],['#s-hero2','hero2',800],['#s-hero3','hero3',800]]){const f=$(i)?.files?.[0];if(f)n[k]=await readImage(f,m)}}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}
  if($('#s-nohero')?.checked)n.hero='';
  if($('#s-nohero2')?.checked)n.hero2='';
  if($('#s-nohero3')?.checked)n.hero3='';
  if(await commit(s=>Object.assign(s.shop,n))){previewColors=null;previewTheme=null;previewCustom=null;syncBgm();toast('บันทึกข้อมูลร้านแล้ว');refresh()}},
 types:async()=>{const rows=[];for(const r of document.querySelectorAll('[data-type]')){const id=r.dataset.type,prev=S.types.find(x=>x.id===id);let img=prev?.img||'';if(r.querySelector('.tc')?.checked)img='';const f=r.querySelector('.ti')?.files[0];if(f){try{img=await readImage(f,600)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}}rows.push({id,name:r.querySelector('.tn').value.trim(),price:Math.max(0,+r.querySelector('.tp').value||0),note:r.querySelector('.td').value.trim(),img})}if(await commit(s=>s.types=rows)){toast('บันทึกราคาแล้ว');refresh()}}
};

let armed=null;
document.addEventListener('click',e=>{if(dragSuppressClick){dragSuppressClick=false;e.preventDefault();e.stopPropagation();return}if(e.target instanceof Element&&e.target.closest('input[type="color"],input[type="file"],select,#sakura-toggle,#bgm-btn'))return;let x=e.clientX,y=e.clientY;if(e.detail===0){const box=e.target instanceof Element?e.target.getBoundingClientRect():null;x=box?box.left+box.width/2:innerWidth/2;y=box?box.top+box.height/2:innerHeight/2}const sid=CLICK_STICKERS[clickIdx++%CLICK_STICKERS.length],cake=document.createElement('span');cake.className='click-cake';cake.setAttribute('aria-hidden','true');cake.innerHTML=`<img src="assets/sweetkitty/${String(sid).padStart(2,'0')}.png" alt=""><i>✦</i><i>♡</i>`;cake.style.left=`${x}px`;cake.style.top=`${y}px`;document.body.append(cake);const timer=setTimeout(()=>cake.remove(),1050);cake.addEventListener('animationend',()=>{clearTimeout(timer);cake.remove()},{once:true})},{capture:true});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el){if(e.target.id==='lightbox')ACT.close();return}
 if(el.dataset.confirm&&armed!==el){armed=el;const old=el.textContent;el.textContent=el.dataset.confirm;setTimeout(()=>{if(armed===el){armed=null;el.textContent=old}},3500);return}
 armed=null;Promise.resolve(ACT[el.dataset.act]?.(el.dataset.id,el)).catch(err=>toast(err.message||'ดำเนินการไม่สำเร็จ'))});
document.addEventListener('submit',e=>{e.preventDefault();Promise.resolve(FORM[e.target.dataset.form]?.(e.target)).catch(err=>toast(err.message||'ดำเนินการไม่สำเร็จ'))});
document.addEventListener('change',async e=>{const el=e.target;
 if(el.dataset.replacework&&el.files?.[0]){const id=el.dataset.replacework;busy++;try{const img=await readImage(el.files[0],1200);if(await commit(s=>{const w=s.works.find(x=>x.id===id);if(w){w.img=img;w.demo=false;delete w.kind}})){toast('เปลี่ยนรูปผลงานแล้ว');refresh()}}catch(err){toast('เปลี่ยนรูปไม่ได้ กรุณาเลือกรูป JPG, PNG, WEBP หรือ GIF ขนาดไม่เกิน 15 MB')}finally{busy--}return}
 if(el.id==='s-theme'||el.id==='s-custom'||el.dataset.color){if(el.id==='s-custom')$('#s-theme').value='custom';previewTheme=$('#s-theme').value;previewCustom=$('#s-custom').value;previewColors=el.dataset.color?Object.fromEntries(COLOR_FIELDS.map(([key])=>[key,$(`#s-color-${key}`).value])):paletteColors(previewTheme,previewCustom);refresh();return}
 if(el.name==='od-type'){draft.type=el.value;upBill();return}
 const up=el.dataset.up;if(!up||!el.files.length)return;busy++;
 try{if(up==='deliver'&&backendReady){if(el.files.length>6)return toast('ส่งไฟล์ได้ไม่เกิน 6 รูปต่อครั้ง');const id=el.dataset.id,note=$('#nt').value,st=$('#st').value,pd=$('#pd').checked,form=new FormData();for(const f of [...el.files])form.append('files',f);try{await api(`/api/admin/orders/${encodeURIComponent(id)}/deliveries`,{method:'POST',body:form});await reloadAdmin();refresh();$('#nt').value=note;$('#st').value=st;$('#pd').checked=pd;toast('อัปโหลดไฟล์ส่งงานแล้ว')}catch(err){toast(err.message)}return}
  const files=await readFiles(el.files,up==='slip'||up==='lateslip'?1:4);
  if(up==='refs'){if(el.files.length>4)toast('เก็บ 4 ไฟล์แรก');draft.refs=files;$('#refs-list').innerHTML=thumbs(files)}
  if(up==='slip'){draft.slip=files[0]?.img?files[0]:null;$('#slip-list').innerHTML=thumbs(draft.slip?[draft.slip]:[])}
  upBill();
  if(up==='lateslip'&&files[0]?.img&&await commit(s=>s.orders.find(o=>o.code===track).slip=files[0])){toast('แนบสลิปแล้ว');refresh()}
  if(up==='deliver'&&files.length){const id=el.dataset.id,note=$('#nt').value,st=$('#st').value,pd=$('#pd').checked;
   if(await commit(s=>{const o=s.orders.find(o=>o.code===id);o.delivered=[...o.delivered,...files].slice(-6)})){toast('อัปโหลดแล้ว');refresh();$('#nt').value=note;$('#st').value=st;$('#pd').checked=pd}}
 }finally{busy--}});
document.addEventListener('input',e=>{if(e.target.id==='od-name')upBill()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')ACT.close();if(route()==='portfolio'&&e.target.closest?.('.portfolio-page')&&(e.key==='ArrowLeft'||e.key==='ArrowRight')){e.preventDefault();shiftPortfolio(e.key==='ArrowRight'?1:-1,e.target.closest('[data-act]')?.dataset.act||'')}});
let lastScrollY=scrollY,navFrame=false;
addEventListener('scroll',()=>{if(navFrame)return;navFrame=true;requestAnimationFrame(()=>{const y=scrollY,header=$('header'),awning=$('.awning'),delta=y-lastScrollY,max=Math.max(1,document.documentElement.scrollHeight-innerHeight);header?.style.setProperty('--scroll-pct',Math.min(1,Math.max(0,y/max)).toFixed(4));if(y<90||delta<-5){header?.classList.remove('nav-hidden');awning?.classList.remove('nav-hidden')}else if(delta>5){header?.classList.add('nav-hidden');awning?.classList.add('nav-hidden')}lastScrollY=y;navFrame=false})},{passive:true});
document.addEventListener('pointermove',e=>{if(matchMedia('(prefers-reduced-motion: reduce)').matches)return;const stage=e.target instanceof Element?e.target.closest('#hero-stage'):null;if(!stage)return;const r=stage.getBoundingClientRect(),px=(e.clientX-r.left)/Math.max(1,r.width),py=(e.clientY-r.top)/Math.max(1,r.height);stage.style.setProperty('--rx',`${((.5-py)*11).toFixed(2)}deg`);stage.style.setProperty('--ry',`${((px-.5)*13).toFixed(2)}deg`);stage.style.setProperty('--gx',`${(px*100).toFixed(1)}%`);stage.style.setProperty('--gy',`${(py*100).toFixed(1)}%`)},{passive:true});
document.addEventListener('pointerout',e=>{const stage=e.target instanceof Element?e.target.closest('#hero-stage'):null;if(stage&&!stage.contains(e.relatedTarget)){stage.style.removeProperty('--rx');stage.style.removeProperty('--ry')}},{passive:true});
(()=>{let trackEl=null,startX=0,startLeft=0,moved=false;document.addEventListener('mousedown',e=>{if(e.button!==0)return;const el=e.target instanceof Element?e.target.closest('.portfolio-gallery,.shelf'):null;if(!el)return;trackEl=el;startX=e.clientX;startLeft=el.scrollLeft;moved=false;el.classList.add('is-dragging')});addEventListener('mousemove',e=>{if(!trackEl)return;const dx=e.clientX-startX;if(Math.abs(dx)>6){moved=true;dragSuppressClick=true}trackEl.scrollLeft=startLeft-dx});addEventListener('mouseup',()=>{if(!trackEl)return;trackEl.classList.remove('is-dragging');trackEl=null;if(moved)setTimeout(()=>{dragSuppressClick=false},60)})})();
addEventListener('hashchange',()=>{ACT.close();if(route()!=='order')draft={refs:[],slip:null,type:''};const app=$('#app');app?.classList.remove('route-arrive');void app?.offsetWidth;app?.classList.add('route-arrive');render();scrollTo(0,0);setTimeout(()=>app?.classList.remove('route-arrive'),620);if(route()==='admin')void ensureAdminSession()});
async function ensureAdminSession(){if(!backendReady||adminSessionChecked)return;adminSessionChecked=true;try{const session=await api('/api/admin/session');if(session.authenticated){authed=true;await reloadAdmin();refresh()}}catch(e){adminSessionChecked=true}}
function lockUnavailable(message){const d=demo();backendDetected=true;backendReady=false;backendLoaded=false;adminSessionChecked=false;authed=false;S={...d,shop:{...d.shop,open:false,qr:'',payNote:'ข้อมูลเดโม่ · รอเจ้าของร้านใส่ช่องทางรับเงินจริง',terms:'ข้อมูลเดโม่ · รอเจ้าของร้านระบุเงื่อนไขก่อนเปิดรับงาน',privacy:'ข้อมูลเดโม่ · รอเจ้าของร้านระบุนโยบายความเป็นส่วนตัว',pin:''},types:d.types.map(t=>({...t,note:`ราคาเดโม่ · ${t.note}`})),works:d.works,orders:[],reviews:[],queue:[]};const banner=$('#demobar');if(banner)banner.textContent='โหมดเดโม่ · ราคาและผลงานตัวอย่าง · ปิดรับออเดอร์จนกว่าเจ้าของร้านตั้งค่าจริง'}
async function boot(){render();try{const health=await api('/api/health');backendDetected=true;if(!health.ready){lockUnavailable('ระบบร้านยังตั้งค่าไม่ครบ · ปิดรับออเดอร์ไว้ก่อน');render();syncBgm();return}const state=await api('/api/public/state');backendReady=Boolean(state.ready);backendLoaded=true;S=state;const banner=$('#demobar');if(banner)banner.textContent=S.shop.bannerText||'ระบบออนไลน์ · ออเดอร์และไฟล์จัดเก็บผ่าน Cloudflare อย่างปลอดภัย';render();syncBgm();await ensureAdminSession()}catch(e){if(e.status===404){backendDetected=false;backendReady=false;backendLoaded=false;render();syncBgm();return}lockUnavailable('เชื่อมต่อระบบร้านไม่ได้ · ปิดรับออเดอร์ไว้ชั่วคราว');render();syncBgm()}}
/* Offscreen-prerendered HTML5 Canvas Sakura Petals (60fps Delta-time) */
let toggleSakuraEffect=()=>{};
(()=>{
 const SK_KEY='saiko-sakura',canvas=$('#sakura-canvas'),btn=$('#sakura-toggle');
 if(!canvas||!btn)return;
 const ctx=canvas.getContext('2d',{alpha:true});if(!ctx)return;
 let enabled=!matchMedia('(prefers-reduced-motion: reduce)').matches;
 try{const saved=localStorage.getItem(SK_KEY);if(saved==='0'||saved==='1')enabled=saved==='1'}catch(e){}
 let vw=0,vh=0,dpr=1,sprites=[],petals=[],rafId=0,lastTs=0;
 function makeSprite(size,aspect){
  const pad=10,dim=Math.ceil((size+pad*2)*dpr);
  const off=typeof OffscreenCanvas!=='undefined'?new OffscreenCanvas(dim,dim):Object.assign(document.createElement('canvas'),{width:dim,height:dim});
  const c=off.getContext('2d');c.scale(dpr,dpr);
  const cx=size/2+pad,cy=size/2+pad,rx=size*.27*aspect,ry=size*.46;
  const g=c.createLinearGradient(cx,cy-ry,cx,cy+ry);
  g.addColorStop(0,'#FFF0F4');g.addColorStop(.52,'#FFD4E0');g.addColorStop(1,'#FFB7C5');
  c.shadowColor='rgba(255,183,197,0.62)';c.shadowBlur=7*dpr;c.fillStyle=g;
  c.beginPath();
  c.moveTo(cx,cy-ry+2);
  c.bezierCurveTo(cx+rx*.46,cy-ry-1.4,cx+rx*1.22,cy-ry*.34,cx+rx,cy+ry*.18);
  c.bezierCurveTo(cx+rx*.78,cy+ry*.76,cx+rx*.26,cy+ry,cx,cy+ry);
  c.bezierCurveTo(cx-rx*.26,cy+ry,cx-rx*.78,cy+ry*.76,cx-rx,cy+ry*.18);
  c.bezierCurveTo(cx-rx*1.22,cy-ry*.34,cx-rx*.46,cy-ry-1.4,cx,cy-ry+2);
  c.closePath();c.fill();
  return {img:off,size:size+pad*2};
 }
 const targetCount=()=>innerWidth<=768?12:20;
 function spawn(randomY=false){
  return {
   x:Math.random()*Math.max(320,vw),
   y:randomY?Math.random()*Math.max(400,vh*.9):-24-Math.random()*90,
   vy:24+Math.random()*22,
   drift:-6+Math.random()*13,
   swayAmp:14+Math.random()*22,
   swayFreq:.9+Math.random()*1.1,
   swayPhase:Math.random()*Math.PI*2,
   rot:Math.random()*Math.PI*2,
   rotSpeed:(.35+Math.random()*.75)*(Math.random()<.5?-1:1),
   flutter:Math.random()*Math.PI*2,
   flutterSpeed:1.2+Math.random()*1.4,
   alpha:.68+Math.random()*.26,
   sp:Math.floor(Math.random()*3)
  };
 }
 function syncCanvas(){
  const nextDpr=Math.min(devicePixelRatio||1,2);
  vw=innerWidth;vh=innerHeight;
  if(nextDpr!==dpr||!sprites.length){dpr=nextDpr;sprites=[makeSprite(15,.92),makeSprite(19,1),makeSprite(23,1.08)]}
  canvas.width=Math.max(1,Math.floor(vw*dpr));
  canvas.height=Math.max(1,Math.floor(vh*dpr));
  ctx.setTransform(dpr,0,0,dpr,0,0);
  const want=targetCount();
  while(petals.length<want)petals.push(spawn(true));
  if(petals.length>want)petals.length=want;
  canvas.dataset.petals=String(petals.length);
 }
 function syncBtn(){
  btn.setAttribute('aria-pressed',String(enabled));
  btn.classList.toggle('is-off',!enabled);
  canvas.hidden=!enabled;
 }
 function frame(now){
  if(!enabled||document.hidden){rafId=0;return}
  const dt=lastTs?Math.min(.05,Math.max(.001,(now-lastTs)/1000)):1/60;
  lastTs=now;
  ctx.clearRect(0,0,vw,vh);
  const fadeStart=vh*.68,fadeEnd=vh*.95;
  for(const p of petals){
   p.swayPhase+=p.swayFreq*dt;
   p.flutter+=p.flutterSpeed*dt;
   p.x+=(p.drift+Math.sin(p.swayPhase)*p.swayAmp)*dt;
   p.y+=p.vy*dt;
   p.rot+=p.rotSpeed*dt;
   if(p.x<-40)p.x=vw+35;else if(p.x>vw+40)p.x=-35;
   if(p.y>=fadeEnd){Object.assign(p,spawn(false));continue}
   const fadeIn=Math.min(1,Math.max(0,(p.y+28)/(vh*.08+28)));
   const fadeOut=p.y<=fadeStart?1:Math.max(0,1-(p.y-fadeStart)/Math.max(1,fadeEnd-fadeStart));
   const a=p.alpha*fadeIn*fadeOut;
   if(a<=.01)continue;
   const s=sprites[p.sp],half=s.size/2,tilt=.68+.32*Math.cos(p.flutter);
   ctx.save();
   ctx.globalAlpha=a;
   ctx.translate(p.x,p.y);
   ctx.rotate(p.rot);
   ctx.scale(tilt,1);
   ctx.drawImage(s.img,-half,-half,s.size,s.size);
   ctx.restore();
  }
  rafId=requestAnimationFrame(frame);
 }
 function startLoop(){if(!enabled||rafId||document.hidden)return;lastTs=0;rafId=requestAnimationFrame(frame)}
 function stopLoop(){if(rafId){cancelAnimationFrame(rafId);rafId=0}ctx.clearRect(0,0,vw,vh)}
 toggleSakuraEffect=()=>{enabled=!enabled;try{localStorage.setItem(SK_KEY,enabled?'1':'0')}catch(e){}syncBtn();if(enabled){syncCanvas();startLoop()}else stopLoop()};
 let resizeQueued=false;
 addEventListener('resize',()=>{if(resizeQueued)return;resizeQueued=true;requestAnimationFrame(()=>{resizeQueued=false;syncCanvas();if(!enabled)ctx.clearRect(0,0,vw,vh)})},{passive:true});
 document.addEventListener('visibilitychange',()=>{if(document.hidden){if(rafId){cancelAnimationFrame(rafId);rafId=0}}else if(enabled)startLoop()});
 syncCanvas();syncBtn();if(enabled)startLoop();
})();
void boot();
})();
