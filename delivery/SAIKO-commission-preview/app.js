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
const $=s=>document.querySelector(s);
const esc=s=>String(s??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
const uid=()=>Math.random().toString(36).slice(2,9);
const code=()=>{const a='ABCDEFGHJKLMNPQRSTUVWXYZ23456789';let c;do{c='SK-'+Array.from({length:5},()=>a[Math.random()*a.length|0]).join('')}while(S&&S.orders.some(o=>o.code===c));return c};
const baht=n=>Number(n||0).toLocaleString('th-TH')+' ฿';
const today=()=>new Date().toLocaleDateString('th-TH',{day:'numeric',month:'short',year:'2-digit'});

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
  shop:{name:'SAIKO commission',desc:'ร้านรับวาดรูปคอมมิชชั่น เลือกแบบงาน ส่งเรฟ แล้วติดตามคิวได้ในเว็บเดียว',fbName:'Mekk Natthanicha',fbUrl:'',ig:'ssaikocms.official',logo:'',open:true,theme:'berry',custom:PALETTE.accent,colors:{},qr:'',payNote:'ชื่อบัญชีและช่องทางโอน (ร้านกรอกในหลังบ้าน)',terms:'ชำระเงินก่อนเริ่มงาน\nแก้ไขภาพร่างได้ 2 ครั้ง\nใช้งานส่วนตัวเท่านั้น หากใช้เชิงพาณิชย์กรุณาแจ้งก่อน',pin:'1234'},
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
/* save a change; undo it if the browser is full */
function commit(fn){
 if(!storageOK){toast('เบราว์เซอร์ปิดการจัดเก็บข้อมูล จึงบันทึกการเปลี่ยนแปลงไม่ได้');return false}
 const before=JSON.stringify(S);
 try{fn(S);localStorage.setItem(KEY,JSON.stringify(S));return true}
 catch(e){
  S=JSON.parse(before);
  if(e&&e.name==='QuotaExceededError')toast('พื้นที่จัดเก็บเต็ม ลองลบรูปหรืองานเก่าก่อนบันทึก');
  else{storageOK=false;toast('บันทึกข้อมูลไม่ได้ โปรดตรวจการตั้งค่าพื้นที่จัดเก็บของเบราว์เซอร์')}
  return false
 }
}
let tt;function toast(m){const t=$('#toast');t.textContent=m;t.hidden=false;clearTimeout(tt);tt=setTimeout(()=>t.hidden=true,3200)}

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
let filter='ทั้งหมด', track='', draft={refs:[],slip:null,type:''}, done='', rating=0, authed=false, tab='orders', openOrder='', editWork='';
const demoTag=x=>x.demo?'<span class="tag">ตัวอย่าง</span>':'';
const active=()=>S.orders.filter(o=>o.status>=0&&o.status<4).reverse().sort((a,b)=>b.status-a.status);
/* a drink that fills one layer per queue step */
function glass(status){
 const c=currentColors(),n=status+1,cols=[c.control,c.accent,c.soft,c.blush,c.strong],x=y=>18+(y-34)*.13;
 let g=`<svg class="glass" viewBox="0 0 100 150" role="img" aria-label="ความคืบหน้า ${Math.max(0,n)} จาก 5 ขั้น"><path d="M62 52L80 6" stroke="${c.strong}" stroke-width="5" stroke-linecap="round"/><path d="M18 34H82L69 134Q68 140 62 140H38Q32 140 31 134Z" fill="${c.surface}"/>`;
 for(let i=0;i<n;i++){const b=138-i*19,t=b-19;g+=`<path d="M${x(t)} ${t}H${100-x(t)}L${100-x(b)} ${b}H${x(b)}Z" fill="${cols[i]}"/>`}
 g+=`<path d="M18 34H82L69 134Q68 140 62 140H38Q32 140 31 134Z" fill="none" stroke="${c.strong}" stroke-width="3" stroke-linejoin="round"/>`;
 if(n>=5)g+=`<path d="M28 38C14 32 12 20 17 16c4-4 8-2 11 0 3-2 8-4 12 0 4 6 1 16-12 22Z" fill="${c.control}" stroke="${c.strong}" stroke-width="2.5"/><path d="M21 16l7 3 7-3-7-6Z" fill="${c.accent}"/>`;
 return g+'</svg>';
}
const tile=w=>`<button class="tile" data-act="work" data-id="${esc(w.id)}"><img src="${esc(w.img)}" alt="${esc(w.title)}"><span>${esc(w.title)} · ${esc(w.cat)}</span></button>`;
const sticker=(id,cls='sweetkitty',loading='lazy')=>`<img class="${cls}" src="assets/sweetkitty/${String(id).padStart(2,'0')}.png" alt="" aria-hidden="true" loading="${loading}">`;
let menuPick='', ostep=0;
const typeArt=t=>t.img?`<img class="crop" src="${esc(t.img)}" alt="${esc(t.name)}">`:crop(t.name);
const dishView=t=>t?`${typeArt(t)}<h3>${esc(t.name)}</h3><div class="big">${baht(t.price)}</div><p class="muted">${t.img?(esc(t.note)||'ภาพตัวอย่างของเมนูนี้'):'กรอบเส้นประคือส่วนของตัวละครที่วาด'}</p><button class="btn" data-act="pick" data-id="${esc(t.id)}">สั่งเมนูนี้</button>`:'';
const menuPanel=t=>`${dishView(t)}${sticker(10,'menu-sweetkitty')}`;
const picked=()=>S.types.find(x=>x.id===draft.type)||S.types[0]||{id:'',name:'-',price:0,note:''};
function bill(){const t=picked(),n=$('#od-name')?.value.trim();return `<h3>ใบออเดอร์</h3><div class="line"><span>เมนู</span><b>${esc(t.name)}</b></div><div class="line"><span>ชื่อ</span><b>${n?esc(n):'-'}</b></div><div class="line"><span>ไฟล์เรฟ</span><b>${draft.refs.length} ไฟล์</b></div><div class="line"><span>สลิป</span><b>${draft.slip?'แนบแล้ว':'ยังไม่แนบ'}</b></div><div class="line"><span>ยอดชำระ</span><b class="big">${baht(t.price)}</b></div>`}
const upBill=()=>{const b=$('#bill');if(b)b.innerHTML=bill()};
function goStep(n){ostep=n;document.querySelectorAll('[data-step]').forEach(e=>e.hidden=+e.dataset.step!==n);document.querySelectorAll('.tabs li').forEach((e,i)=>i===n?e.setAttribute('aria-current','step'):e.removeAttribute('aria-current'));$('.pad').scrollIntoView({block:'start'})}

const V={
home(){const s=S.shop,t=S.types.find(x=>x.id===menuPick)||S.types[0];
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
  <div class="hero-art-card"><div class="hero-art-top"><span>SAIKO’S SWEET CLUB</span><b>NO. 01</b></div>
   <div class="hero-art-window">${s.hero?`<img class="hero-art-img" src="${esc(s.hero)}" alt="ภาพประจำร้าน">`:sticker(1,'hero-art-img','eager')}</div>
   <div class="hero-art-bottom"><span>original art · made with love</span><strong>♡ SAIKO</strong></div></div>
  ${sticker(2,'hero-stage-bow')}${sticker(12,'hero-stage-cherry')}
  <div class="hero-stamp" aria-hidden="true"><b>100%</b><span>made<br>with ♡</span></div>
  <div class="hero-confetti" aria-hidden="true"><i>✦</i><i>♡</i><i>✧</i><i>✦</i><i>·</i><i>♡</i></div>
 </div></div></section>
<div class="ticker" aria-hidden="true"><div><div>${tick}</div><div>${tick}</div></div></div>
<section class="wrap sect" id="menu-showcase"><div class="menu"><div><span class="menu-kicker">✿ THE COMMISSION MENU</span><h2>เมนูวันนี้</h2><p class="muted">กดเลือกเมนูเพื่อดูว่าได้ภาพแบบไหน (ราคาตัวอย่าง)</p>
 ${S.types.map(x=>`<button class="dish" data-act="dish" data-id="${esc(x.id)}" aria-pressed="${x===t}"><span>${esc(x.name)}<i></i><b>${baht(x.price)}</b></span><small>${esc(x.note)}</small></button>`).join('')||empty('ยังไม่มีเมนู')}</div>
 <div class="dish-view" id="dish">${menuPanel(t)}</div></div></section>
<section class="case"><div class="wrap stack"><div class="row between case-heading"><h2>ตู้โชว์ผลงาน</h2>${sticker(14,'case-flower')}<a href="#portfolio">ดูทั้งตู้ ↗</a></div>
 <div class="shelf">${S.works.map(w=>`<button class="arch" data-act="work" data-id="${esc(w.id)}"><img src="${esc(w.img)}" alt="${esc(w.title)}"><span>${esc(w.title)}</span></button>`).join('')||empty('ยังไม่มีผลงาน')}</div></div></section>
<section class="wrap sect how"><div><h2 class="how-title">สั่งยังไง ${sticker(15,'how-berry')}</h2><ol><li>เลือกเมนูที่อยากได้</li><li>บอกบรีฟ แนบเรฟและสลิป</li><li>เช็กคิวด้วยรหัสของตัวเอง</li><li>รับงานแล้วให้คะแนน</li></ol></div>
 <div class="board"><h2 class="board-title">กฎของร้าน ${sticker(2,'board-bow')}</h2><ul>${s.terms.split('\n').filter(Boolean).map(l=>`<li>${esc(l)}</li>`).join('')}</ul></div></section>`},

 portfolio(){const cats=['ทั้งหมด',...new Set(S.works.map(w=>w.cat))];if(!cats.includes(filter))filter='ทั้งหมด';const l=S.works.filter(w=>filter==='ทั้งหมด'||w.cat===filter);return `<div class="portfolio-page stack">
<section class="portfolio-intro"><div><span class="portfolio-kicker">SAIKO STUDIO · ART ARCHIVE</span><h1>ตู้โชว์ผลงาน</h1><p class="muted">เลือกชมลายเส้นและคาแรกเตอร์จากผลงานของร้าน</p></div>${sticker(6,'portfolio-sweetkitty')}<div class="portfolio-count"><strong>${String(S.works.length).padStart(2,'0')}</strong><span>ชิ้นงาน</span></div></section>
<div class="portfolio-tools"><span class="portfolio-label">เลือกหมวดหมู่</span><div class="row portfolio-filters">${cats.map(c=>`<button class="chip" data-act="filter" data-id="${esc(c)}" aria-pressed="${c===filter}">${esc(c)}</button>`).join('')}</div></div>
${l.length?`<div class="mosaic ${l.length===1?'single':''}">${l.map(tile).join('')}</div>`:empty('ยังไม่มีผลงาน ร้านเพิ่มได้จากหลังบ้าน')}
</div>`},

queue(){const o=track&&S.orders.find(x=>x.code===track);const q=active();
const mask=n=>n.startsWith('ตัวอย่าง')?n:[...n].slice(0,2).join('')+'***';
let result='';
if(track&&!o)result='<div class="empty">ไม่พบรหัสนี้ ตรวจตัวอักษรแล้วลองอีกครั้ง</div>';
if(o){const rv=S.reviews.some(r=>r.code===o.code);result=`<div class="trackbox">${glass(o.status)}<div class="receipt stack"><div class="row between"><h3>${esc(o.code)}</h3><span class="pill on">${o.status<0?'ยกเลิก':STEPS[o.status]}</span></div>
<ul class="progress">${STEPS.map((n,i)=>`<li class="${i<=o.status?'f':''} ${i===o.status?'now':''}">${n}</li>`).join('')}</ul>
<div><div class="line"><span>เมนู</span><b>${esc(o.type)}</b></div><div class="line"><span>ยอด</span><b>${baht(o.price)}</b></div><div class="line"><span>การชำระเงิน</span><b>${o.paid?'ยืนยันแล้ว':o.slip?'ร้านกำลังตรวจสลิป':'ยังไม่ได้รับสลิป'}</b></div></div>
${o.note?`<p><strong>ข้อความจากร้าน:</strong> ${esc(o.note)}</p>`:''}
${!o.slip&&!o.paid&&o.status===0?'<label>แนบสลิป<input type="file" accept="image/*" data-up="lateslip"></label>':''}
${o.delivered.length?'<h3>ไฟล์งานจากร้าน</h3>'+thumbs(o.delivered):''}
${o.status===4&&!rv?`<form data-form="review"><h3>ให้สตรอว์เบอร์รีงานนี้</h3><div class="rate" role="group" aria-label="คะแนน">${[1,2,3,4,5].map(n=>`<button type="button" data-act="rate" data-id="${n}" aria-label="${n} ลูก" aria-pressed="${n===rating}">${berry(n<=rating)}</button>`).join('')}</div><label>ชื่อที่แสดง<input id="rv-name" required maxlength="30"></label><label>ความเห็น<textarea id="rv-text" required maxlength="400"></textarea></label><div><button class="btn">ส่งรีวิว</button></div></form>`:''}
${rv?'<p class="muted">ส่งรีวิวของงานนี้แล้ว</p>':''}</div></div>`}
return `<div class="stack" style="gap:32px"><div class="page-title"><div><h1>คิวหลังเคาน์เตอร์</h1><p class="muted">งานคืบหน้าหนึ่งขั้น แก้วก็เติมขึ้นหนึ่งชั้น</p></div>${sticker(12,'page-sweetkitty')}</div>
<form data-form="track" class="search"><input id="tk" aria-label="รหัสคิว" value="${esc(track)}" placeholder="ใส่รหัสคิว เช่น SK-DEMO1" autocomplete="off"><button class="btn">ค้นหา</button></form>${result}
<h2>กำลังทำ ${q.length} แก้ว</h2>
<div class="rail">${q.map((x,i)=>`<div class="receipt"><i></i><h3>คิว ${i+1}</h3>${glass(x.status)}<strong>${esc(mask(x.name))}</strong><p class="muted">${esc(x.type)}</p><span class="pill on">${STEPS[x.status]}</span></div>`).join('')||empty('ยังไม่มีงานในคิว')}</div></div>`},

reviews(){const l=S.reviews.filter(r=>r.approved),avg=l.length?l.reduce((a,r)=>a+r.stars,0)/l.length:0;return `<div class="stack" style="gap:32px"><div class="page-title"><div><h1>กระดานรีวิว</h1></div>${sticker(11,'page-sweetkitty')}</div>
<div class="score"><b>${l.length?avg.toFixed(1):'-'}</b>${stars(Math.floor(avg))}<p class="muted">จาก ${l.length} รีวิว${l.some(r=>r.demo)?' (มีข้อมูลตัวอย่าง)':''}</p>
${[5,4,3,2,1].map(n=>{const c=l.filter(r=>r.stars===n).length;return `<div class="bar"><span>${n} ${berry(true)}</span><i><u style="width:${l.length?c/l.length*100:0}%"></u></i><span>${c}</span></div>`}).join('')}</div>
<p class="muted" style="text-align:center">ให้คะแนนได้ที่หน้า <a href="#queue">คิวงาน</a> ด้วยรหัสคิว หลังจากได้รับงานแล้ว</p>
${l.length?`<div class="notes">${[...l].reverse().map(r=>`<div class="note"><div class="row between">${stars(r.stars)}${demoTag(r)}</div><p>${esc(r.text)}</p><p class="muted">${esc(r.name)} · ${esc(r.created)}</p>${r.reply?`<p><strong>ร้านตอบ:</strong> ${esc(r.reply)}</p>`:''}</div>`).join('')}</div>`:empty('ยังไม่มีรีวิว')}</div>`},

order(){const s=S.shop;
if(done)return `<div class="receipt stack" style="text-align:center;max-width:440px;margin:0 auto"><h2>รับออเดอร์แล้ว</h2><div style="width:110px;margin:0 auto">${glass(0)}</div><p>รหัสคิวของคุณ</p><div class="big" id="newcode">${esc(done)}</div><p class="muted">เก็บรหัสนี้ไว้ติดตามงานและให้คะแนน</p><div class="row" style="justify-content:center"><button class="btn ghost" data-act="copy" data-id="${esc(done)}">คัดลอกรหัส</button><button class="btn" data-act="totrack">ดูสถานะงาน</button><button class="btn ghost" data-act="again">สั่งอีกงาน</button></div></div>`;
 if(!s.open)return '<div class="empty"><h2>ยังไม่เปิดรับคิว</h2><p>ติดตามประกาศเปิดคิวจากช่องทางของร้านได้ด้านล่าง</p></div>';
 if(!S.types.length)return '<div class="empty"><h2>ยังไม่มีเมนูสั่งวาด</h2><p>ร้านเพิ่มเมนูและราคาได้จากหลังบ้าน</p></div>';
const t=picked();draft.type=t.id;ostep=0;
return `<div class="stack"><div class="page-title"><div><h1>สั่งวาดรูป</h1></div>${sticker(5,'page-sweetkitty')}</div><div class="security-notice"><strong>หน้าเว็บตัวอย่าง ห้ามใช้ข้อมูลจริง</strong><p>ข้อมูลและไฟล์ที่แนบจะเก็บไว้ในเบราว์เซอร์นี้เท่านั้น และไม่ส่งถึงร้าน กรุณาอย่าแนบสลิปจริงหรือข้อมูลติดต่อจริง</p></div><div class="pad"><form data-form="order" class="stack" novalidate>
<ol class="tabs"><li aria-current="step">1 เมนู</li><li>2 บรีฟ</li><li>3 จ่ายเงิน</li></ol>
<div class="stack" data-step="0"><div class="picks">${S.types.map(x=>`<label><input type="radio" name="od-type" value="${esc(x.id)}" ${x.id===t.id?'checked':''}>${typeArt(x)}<strong>${esc(x.name)}</strong><span>${baht(x.price)}</span></label>`).join('')}</div><div><button type="button" class="btn" data-act="step" data-id="1">ถัดไป</button></div></div>
<div class="stack" data-step="1" hidden><label>ชื่อเล่น<input id="od-name" maxlength="30"></label><label>ช่องทางติดต่อกลับ (Facebook หรือ IG)<input id="od-contact" maxlength="80"></label><label>บรีฟงาน<textarea id="od-detail" maxlength="1500" placeholder="ตัวละคร ท่าทาง โทนสี สิ่งที่ไม่อยากให้ใส่"></textarea></label>
<label>ภาพเรฟ (สูงสุด 4 รูป รูปละ 15 MB)<input id="od-refs" type="file" accept="image/jpeg,image/png,image/webp,image/gif" multiple data-up="refs"></label><div id="refs-list">${thumbs(draft.refs)}</div><p class="muted">เดโมเก็บรูปไว้ในเบราว์เซอร์นี้เท่านั้น</p>
<div class="row"><button type="button" class="btn ghost" data-act="step" data-id="0">ย้อนกลับ</button><button type="button" class="btn" data-act="step" data-id="2">ถัดไป</button></div></div>
<div class="stack" data-step="2" hidden><img class="qr" src="${esc(s.qr||demoQR())}" alt="QR สำหรับชำระเงิน" data-act="zoom"><p style="white-space:pre-line;text-align:center">${esc(s.payNote)}</p>
<label>แนบสลิป<input id="od-slip" type="file" accept="image/*" data-up="slip"></label><div id="slip-list">${thumbs(draft.slip?[draft.slip]:[])}</div>
<label class="check"><input id="od-ok" type="checkbox">ฉันอ่านและยอมรับกฎของร้านแล้ว</label><details><summary>อ่านกฎของร้าน</summary><p style="white-space:pre-line">${esc(s.terms)}</p></details>
<div class="row"><button type="button" class="btn ghost" data-act="step" data-id="1">ย้อนกลับ</button><button class="btn">ส่งออเดอร์</button></div></div>
</form><aside class="receipt" id="bill">${bill()}</aside></div></div>`},

admin(){if(!authed)return `<form data-form="login" class="card login-card" style="max-width:380px;margin:0 auto"><h2>หลังบ้านร้าน</h2>${sticker(13,'login-sweetkitty')}<label>รหัส PIN<input id="pin" type="password" inputmode="numeric" required></label><p class="muted">PIN เดโม: ${S.shop.pin==='1234'?'1234':'ตามที่ร้านตั้งไว้'}</p><button class="btn">เข้าสู่ระบบ</button></form>`;
const tabs={orders:'ออเดอร์',works:'ผลงาน',reviews:'รีวิว',shop:'ข้อมูลร้าน'};
return `<div class="stack"><div class="row between admin-heading"><h2>หลังบ้านร้าน</h2>${sticker(9,'admin-sparkle')}<button class="btn ghost small" data-act="logout">ออกจากระบบ</button></div>
<div class="row">${Object.entries(tabs).map(([k,v])=>`<button class="chip" data-act="tab" data-id="${k}" aria-pressed="${tab===k}">${v}</button>`).join('')}</div>${A[tab]()}</div>`}
};

const del=(act,id,label='ลบ')=>`<button type="button" class="btn ghost small" data-act="${act}" data-id="${esc(id)}" data-confirm="กดอีกครั้งเพื่อยืนยัน">${label}</button>`;
const A={
orders(){const paid=S.orders.filter(o=>o.paid&&o.status>=0).reduce((a,o)=>a+o.price,0);return `
<div class="stats"><div class="card"><b>${S.orders.filter(o=>o.status===0).length}</b>รอตรวจสลิป</div><div class="card"><b>${active().length}</b>งานในคิว</div><div class="card"><b>${S.orders.filter(o=>o.status===4).length}</b>ส่งแล้ว</div><div class="card"><b>${baht(paid)}</b>ยอดที่ยืนยันแล้ว</div></div>
${[...S.orders].reverse().map(o=>`<div class="card stack"><div class="row between"><div><strong>${esc(o.code)}</strong> · ${esc(o.name)} · ${esc(o.type)} · ${baht(o.price)} ${demoTag(o)}</div><div class="row"><span class="pill">${o.status<0?'ยกเลิก':STEPS[o.status]}</span><button class="btn small" data-act="open" data-id="${esc(o.code)}" aria-expanded="${openOrder===o.code}">${openOrder===o.code?'ปิด':'จัดการ'}</button></div></div>
${openOrder===o.code?`<div class="two"><div class="stack"><p><strong>ติดต่อ:</strong> ${esc(o.contact)}<br><strong>วันที่สั่ง:</strong> ${esc(o.created)}</p><p style="white-space:pre-line">${esc(o.detail)}</p><div><strong>ไฟล์เรฟ</strong>${thumbs(o.refs)||'<p class="muted">ไม่มี</p>'}</div><div><strong>สลิป</strong>${o.slip?thumbs([o.slip]):'<p class="muted">ยังไม่แนบ</p>'}</div></div>
<form data-form="saveorder" data-id="${esc(o.code)}"><label>สถานะ<select id="st">${STEPS.map((v,i)=>`<option value="${i}" ${o.status===i?'selected':''}>${v}</option>`).join('')}<option value="-1" ${o.status<0?'selected':''}>ยกเลิก</option></select></label>
<label style="flex-direction:row;gap:8px"><input type="checkbox" id="pd" style="width:auto" ${o.paid?'checked':''}>ตรวจแล้ว ได้รับเงิน</label>
<label>ข้อความถึงลูกค้า<textarea id="nt">${esc(o.note)}</textarea></label>
<label>อัปโหลดไฟล์ส่งงาน<input type="file" multiple data-up="deliver" data-id="${esc(o.code)}"></label>${thumbs(o.delivered)}
<div class="row"><button class="btn">บันทึก</button>${del('delorder',o.code,'ลบออเดอร์')}</div></form></div>`:''}</div>`).join('')||'<div class="empty">ยังไม่มีออเดอร์</div>'}`},
works(){return `<form data-form="addwork" class="card"><h3>เพิ่มผลงาน</h3><label>ชื่อผลงาน<input id="wk-title" required maxlength="50"></label><label>หมวด<input id="wk-cat" required maxlength="30" list="cats"></label><datalist id="cats">${S.types.map(t=>`<option value="${esc(t.name)}">`).join('')}</datalist><label>รูปภาพ<input id="wk-file" type="file" accept="image/*" required></label><div><button class="btn">เพิ่มผลงาน</button></div></form>
<div class="grid">${S.works.map(w=>`<div class="card work" style="cursor:default"><img src="${esc(w.img)}" alt=""><span><strong>${esc(w.title)}</strong><div class="row"><button type="button" class="btn small" data-act="editwork" data-id="${esc(w.id)}" aria-expanded="${editWork===w.id}">${editWork===w.id?'ปิด':'แก้ไข'}</button>${del('delwork',w.id)}</div></span>${editWork===w.id?`<form data-form="savework" data-id="${esc(w.id)}" style="padding:12px 14px;border-top:1px solid var(--line)"><label>ชื่อผลงาน<input id="ew-title" value="${esc(w.title)}" required maxlength="50"></label><label>หมวด<input id="ew-cat" value="${esc(w.cat)}" required maxlength="30" list="cats"></label><label>เปลี่ยนรูปภาพ<input id="ew-file" type="file" accept="image/*"></label><div class="row"><button class="btn small">บันทึก</button><button type="button" class="btn ghost small" data-act="editwork" data-id="">ยกเลิก</button></div></form>`:''}</div>`).join('')}</div>`},
reviews(){return [...S.reviews].reverse().map(r=>`<form class="card" data-form="reply" data-id="${esc(r.id)}"><div class="row between"><div>${stars(r.stars)} ${esc(r.name)} ${demoTag(r)}</div><span class="pill ${r.approved?'':'on'}">${r.approved?'แสดงอยู่':'รออนุมัติ'}</span></div><p>${esc(r.text)}</p><label>คำตอบจากร้าน<input id="rp-${esc(r.id)}" value="${esc(r.reply)}"></label><div class="row"><button class="btn small">บันทึกคำตอบ</button><button type="button" class="btn ghost small" data-act="approve" data-id="${esc(r.id)}">${r.approved?'ซ่อน':'อนุมัติ'}</button>${del('delreview',r.id)}</div></form>`).join('')||empty('ยังไม่มีรีวิว')},
shop(){const s=S.shop,palette=previewColors||paletteColors(s.theme,s.custom,s.colors),theme=previewTheme||s.theme||'berry',custom=previewCustom||s.custom||PALETTE.accent;const f=(id,l,v,extra='')=>`<label>${l}<input id="${id}" value="${esc(v)}" ${extra}></label>`;return `
<form data-form="shop" class="card"><h3>ข้อมูลร้าน</h3>${f('s-name','ชื่อร้าน',s.name,'required maxlength="40"')}<label>คำแนะนำร้าน<textarea id="s-desc">${esc(s.desc)}</textarea></label>
${f('s-fb','ชื่อ Facebook',s.fbName)}${f('s-fburl','ลิงก์ Facebook (ขึ้นต้น https://)',s.fbUrl,'type="url"')}${f('s-ig','ชื่อ Instagram',s.ig)}
<label>โลโก้<input id="s-logo" type="file" accept="image/*"></label><label>รูปประจำร้านหน้าแรก (ใช้แทนมาสคอตตัวอย่าง)<input id="s-hero" type="file" accept="image/*"></label>${s.hero?'<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-nohero" style="width:auto">กลับไปใช้มาสคอต</label>':''}<label>รูป QR รับเงิน<input id="s-qr" type="file" accept="image/*"></label><label>รายละเอียดการโอน<textarea id="s-pay">${esc(s.payNote)}</textarea></label><label>กฎของร้าน (บรรทัดละข้อ)<textarea id="s-terms">${esc(s.terms)}</textarea></label>
<label style="flex-direction:row;gap:8px"><input type="checkbox" id="s-open" style="width:auto" ${s.open?'checked':''}>เปิดรับคิว</label>
<section class="color-editor" aria-labelledby="color-editor-title"><div class="row between"><div><h3 id="color-editor-title">ออกแบบสีทั้งเว็บ</h3><p class="muted">เลือกธีมตั้งต้น แล้วปรับสีของแต่ละส่วนได้ทันที</p></div><button type="button" class="btn ghost small" data-act="resetcolors">คืนค่าสีธีม</button></div>
<div class="two"><label>ธีมตั้งต้น<select id="s-theme">${Object.entries(allThemes()).map(([k,t])=>`<option value="${k}" ${theme===k?'selected':''}>${t.name}</option>`).join('')}</select></label><label>สีหลักสำหรับธีมกำหนดเอง<input id="s-custom" type="color" value="${esc(custom)}"></label></div>
<div class="color-settings">${COLOR_FIELDS.map(([key,label])=>`<label class="color-field" for="s-color-${key}"><span>${label}</span><input id="s-color-${key}" data-color="${key}" type="color" value="${esc(palette[key])}" aria-label="${label}"></label>`).join('')}</div></section>
${f('s-pin','PIN หลังบ้าน',s.pin,'type="password" required minlength="4" maxlength="12"')}<div><button class="btn">บันทึกข้อมูลร้าน</button></div></form>
<form data-form="types" class="card"><h3>เรตราคาและรูปเมนู</h3>${S.types.map(t=>`<div class="type-item" data-type="${esc(t.id)}">${typeArt(t)}<div class="stack" style="flex:1;gap:8px"><div class="row"><input aria-label="ชื่อแบบงาน" class="tn" value="${esc(t.name)}" placeholder="ชื่อแบบงาน" required style="flex:1 1 120px;width:auto"><input aria-label="ราคา" class="tp" type="number" min="0" value="${esc(t.price)}" placeholder="ราคา" required style="width:100px"><input aria-label="คำอธิบาย" class="td" value="${esc(t.note)}" placeholder="คำอธิบาย" style="flex:2 1 180px;width:auto">${del('deltype',t.id)}</div><div class="row"><label style="flex:1 1 200px">รูปตัวอย่างเมนู<input class="ti" type="file" accept="image/*"></label>${t.img?'<label class="check"><input type="checkbox" class="tc">กลับไปใช้ภาพเส้นประเดิม</label>':''}</div></div></div>`).join('')}<div class="row"><button class="btn">บันทึกราคา</button><button type="button" class="btn ghost" data-act="addtype">เพิ่มแบบงาน</button></div></form>
<div class="card stack"><h3>เริ่มใช้ข้อมูลจริง</h3><p class="muted">ลบผลงาน ออเดอร์ และรีวิวที่เป็นตัวอย่าง ข้อมูลที่ร้านเพิ่มเองยังอยู่ ส่วนเรตราคาและข้อความร้านให้แก้ด้านบน</p><div class="row">${del('cleardemo','x','ลบข้อมูลตัวอย่าง')}${del('reset','x','คืนค่าเดโมทั้งหมด')}</div></div>`}
};

const PAGES={home:'หน้าแรก',portfolio:'ผลงาน',queue:'คิวงาน',reviews:'รีวิว',order:'สั่งวาด',admin:'หลังบ้าน'};
const route=()=>{const h=location.hash.slice(1);return PAGES[h]?h:'home'};
function chrome(){const s=S.shop,r=route(),t=allThemes(),cur=S.shop.theme;
 $('#head').innerHTML=`<a class="brand" href="#home"><span class="logo">${s.logo?`<img src="${esc(s.logo)}" alt="">`:mascot(4)}</span>${esc(s.name)}</a>
 <nav aria-label="เมนูหลัก">${Object.entries(PAGES).map(([k,v])=>`<a href="#${k}" ${k===r?'aria-current="page"':''}>${v}</a>`).join('')}</nav>
 <div class="swatches" role="group" aria-label="เปลี่ยนสีเว็บ">${Object.entries(t).map(([k,v])=>`<button class="sw" data-act="theme" data-id="${k}" aria-pressed="${k===cur}" aria-label="${v.name}" title="${v.name}" style="background:${k==='night'?v.bg:v.accent}"></button>`).join('')}</div>`;
 $('#head .swatches')?.remove();
 const fb=/^https:\/\//.test(s.fbUrl)?`<a href="${esc(s.fbUrl)}" target="_blank" rel="noopener">${esc(s.fbName)}</a>`:esc(s.fbName);
 const ig=s.ig.replace(/^@/,'');
 $('#foot').innerHTML=`<h2>แวะมาคุยกันได้${sticker(2,'footer-bow')}</h2><p>Facebook: ${fb}</p><p>Instagram: ${ig?`<a href="https://www.instagram.com/${encodeURIComponent(ig)}/" target="_blank" rel="noopener">@${esc(ig)}</a>`:'-'}</p>`;
}
function render(){applyTheme();chrome();const r=route();$('#app').innerHTML=r==='home'?V.home():`<div class="wrap page">${V[r]()}</div>`;}
/* re-render but keep scroll position */
const refresh=()=>{const y=scrollY;render();scrollTo(0,y)};
function zoom(src,title){const l=$('#lightbox');l.innerHTML=`<figure><img src="${esc(src)}" alt="${esc(title)}"><figcaption>${esc(title)}</figcaption><button class="btn" data-act="close">ปิด</button></figure>`;l.hidden=false;l.querySelector('button').focus()}

const ACT={
 filter:id=>{filter=id;refresh()},
 dish:id=>{menuPick=id;const panel=$('#dish');if(!panel)return;panel.innerHTML=menuPanel(S.types.find(t=>t.id===id));panel.classList.remove('is-picking');void panel.offsetWidth;panel.classList.add('is-picking');setTimeout(()=>panel.classList.remove('is-picking'),650);document.querySelectorAll('.dish').forEach(b=>b.setAttribute('aria-pressed',b.dataset.id===id))},
 lucky:()=>{if(!S.types.length)return toast('ร้านยังไม่มีเมนูให้สุ่ม');const current=menuPick||S.types[0]?.id,choices=S.types.filter(x=>x.id!==current),list=choices.length?choices:S.types,next=list[Math.floor(Math.random()*list.length)];ACT.dish(next.id);$('#lucky-note').textContent=`วันนี้ดวงเลือก “${next.name}” ${baht(next.price)} ♡`;const stage=$('#hero-stage');if(stage){stage.classList.remove('is-burst');void stage.offsetWidth;stage.classList.add('is-burst');setTimeout(()=>stage.classList.remove('is-burst'),1100)}$('#menu-showcase')?.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion: reduce)').matches?'auto':'smooth',block:'center'})},
 pick:id=>{draft.type=id;done='';location.hash='order'},
 step:id=>{const n=+id;if(n===2&&['#od-name','#od-contact','#od-detail'].some(i=>!$(i).value.trim()))return toast('กรอกชื่อ ช่องทางติดต่อ และบรีฟให้ครบ');goStep(n)},
 work:id=>{const w=S.works.find(x=>x.id===id);if(w)zoom(w.img,w.title)},
 zoom:(_,el)=>zoom(el.src,el.alt),
 close:()=>$('#lightbox').hidden=true,
 rate:id=>{rating=+id;document.querySelectorAll('.rate button').forEach(b=>{b.querySelector('.berry').classList.toggle('f',+b.dataset.id<=rating);b.setAttribute('aria-pressed',+b.dataset.id===rating)})},
 copy:id=>{const fail=()=>toast('คัดลอกไม่ได้ กดค้างที่รหัสเพื่อคัดลอก');try{navigator.clipboard.writeText(id).then(()=>toast('คัดลอกแล้ว'),fail)}catch(e){fail()}},
 totrack:()=>{track=done;done='';location.hash='queue'},
 again:()=>{done='';refresh()},
 tab:id=>{tab=id;refresh()},
 logout:()=>{authed=false;refresh()},
 resetcolors:()=>{previewColors=null;previewTheme=null;previewCustom=null;if(commit(s=>{delete s.shop.colors})){toast('คืนค่าสีธีมแล้ว');refresh()}},
 open:id=>{openOrder=openOrder===id?'':id;refresh()},
 delorder:id=>{if(commit(s=>s.orders=s.orders.filter(o=>o.code!==id))){toast('ลบออเดอร์แล้ว');refresh()}},
 editwork:id=>{editWork=editWork===id?'':id;refresh()},
 delwork:id=>{if(editWork===id)editWork='';commit(s=>s.works=s.works.filter(w=>w.id!==id));refresh()},
 delreview:id=>{commit(s=>s.reviews=s.reviews.filter(r=>r.id!==id));refresh()},
 approve:id=>{commit(s=>{const r=s.reviews.find(r=>r.id===id);r.approved=!r.approved});refresh()},
 addtype:()=>{commit(s=>s.types.push({id:uid(),name:'แบบงานใหม่',price:0,note:'',img:''}));refresh()},
 deltype:id=>{commit(s=>s.types=s.types.filter(t=>t.id!==id));refresh()},
 cleardemo:()=>{commit(s=>{for(const k of['works','orders','reviews'])s[k]=s[k].filter(x=>!x.demo)});toast('ลบข้อมูลตัวอย่างแล้ว');refresh()},
 reset:()=>{if(commit(()=>{S=demo()})){toast('คืนค่าเดโมแล้ว');refresh()}}
};
let busy=0;
const FORM={
 track:()=>{track=$('#tk').value.trim().toUpperCase();rating=0;refresh()},
 review:()=>{if(!rating)return toast('เลือกจำนวนสตรอว์เบอร์รีก่อนส่ง');const name=$('#rv-name').value.trim(),text=$('#rv-text').value.trim();if(!name||!text)return toast('กรอกชื่อและความเห็นก่อนส่ง');
  if(commit(s=>s.reviews.push({id:uid(),code:track,name,stars:rating,text,approved:false,reply:'',created:today()}))){rating=0;toast('ส่งรีวิวแล้ว รอร้านอนุมัติ');refresh()}},
 order:()=>{if(ostep<2)return ACT.step(ostep+1);if(busy)return toast('รอไฟล์โหลดเสร็จก่อน');const name=$('#od-name').value.trim(),contact=$('#od-contact').value.trim(),detail=$('#od-detail').value.trim();if(!name||!contact||!detail)return toast('กรอกชื่อ ช่องทางติดต่อ และบรีฟให้ครบ');
  if(!draft.slip)return toast('แนบสลิปก่อนส่งคำสั่งจ้าง (เดโมใช้รูปใดก็ได้)');
  if(!$('#od-ok').checked)return toast('ติ๊กยอมรับกฎของร้านก่อนส่ง');
  const t=picked(),c=code();
  if(commit(s=>s.orders.push({code:c,name,contact,type:t.name,price:t.price,detail,refs:draft.refs,slip:draft.slip,paid:false,status:0,delivered:[],note:'',created:today()}))){done=c;draft={refs:[],slip:null,type:''};render();scrollTo(0,0)}},
 login:()=>{if($('#pin').value===S.shop.pin){authed=true;refresh()}else toast('PIN ไม่ถูกต้อง')},
 saveorder:f=>{const id=f.dataset.id,st=+$('#st').value,pd=$('#pd').checked,nt=$('#nt').value.trim();
  if(st>0&&!pd)return toast('ติ๊กยืนยันการรับเงินก่อนเลื่อนสถานะ');
  if(commit(s=>Object.assign(s.orders.find(o=>o.code===id),{status:st===0&&pd?1:st,paid:pd,note:nt}))){toast('บันทึกแล้ว');refresh()}},
 addwork:async()=>{const f=$('#wk-file').files[0],title=$('#wk-title').value.trim(),cat=$('#wk-cat').value.trim();if(!f||!title||!cat)return;let img;try{img=await readImage(f)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}
  if(commit(s=>s.works.unshift({id:uid(),title,cat,img}))){toast('เพิ่มผลงานแล้ว');refresh()}},
 savework:async f=>{const id=f.dataset.id,title=$('#ew-title').value.trim(),cat=$('#ew-cat').value.trim(),file=$('#ew-file').files[0];if(!title||!cat)return toast('กรอกชื่อผลงานและหมวดให้ครบ');let img;if(file){try{img=await readImage(file)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}}
  if(commit(s=>{const w=s.works.find(x=>x.id===id);if(!w)return;w.title=title;w.cat=cat;if(img){w.img=img;delete w.demo}})){editWork='';toast('บันทึกผลงานแล้ว');refresh()}},
 reply:f=>{const id=f.dataset.id,v=$('#rp-'+id).value.trim();if(commit(s=>s.reviews.find(r=>r.id===id).reply=v)){toast('บันทึกคำตอบแล้ว');refresh()}},
 shop:async()=>{const v=i=>$(i).value.trim();const colors=Object.fromEntries(COLOR_FIELDS.map(([key])=>[key,$(`#s-color-${key}`).value]));const n={name:v('#s-name'),desc:v('#s-desc'),fbName:v('#s-fb'),fbUrl:v('#s-fburl'),ig:v('#s-ig'),payNote:v('#s-pay'),terms:v('#s-terms'),open:$('#s-open').checked,theme:$('#s-theme').value,custom:$('#s-custom').value,colors,pin:v('#s-pin')};
  try{for(const[i,k,m]of[['#s-logo','logo',240],['#s-qr','qr',700],['#s-hero','hero',800]]){const f=$(i).files[0];if(f)n[k]=await readImage(f,m)}}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}
  if($('#s-nohero')?.checked)n.hero='';
  if(commit(s=>Object.assign(s.shop,n))){previewColors=null;previewTheme=null;previewCustom=null;toast('บันทึกข้อมูลร้านแล้ว');refresh()}},
 types:async()=>{const rows=[];for(const r of document.querySelectorAll('[data-type]')){const id=r.dataset.type,prev=S.types.find(x=>x.id===id);let img=prev?.img||'';if(r.querySelector('.tc')?.checked)img='';const f=r.querySelector('.ti')?.files[0];if(f){try{img=await readImage(f,600)}catch(e){return toast('เปิดรูปไม่ได้ ลองใช้ JPG หรือ PNG')}}rows.push({id,name:r.querySelector('.tn').value.trim(),price:Math.max(0,+r.querySelector('.tp').value||0),note:r.querySelector('.td').value.trim(),img})}if(commit(s=>s.types=rows)){toast('บันทึกราคาแล้ว');refresh()}}
};

let armed=null;
document.addEventListener('click',e=>{let x=e.clientX,y=e.clientY;if(e.detail===0){const box=e.target instanceof Element?e.target.getBoundingClientRect():null;x=box?box.left+box.width/2:innerWidth/2;y=box?box.top+box.height/2:innerHeight/2}const cake=document.createElement('span');cake.className='click-cake';cake.textContent='🍰';cake.setAttribute('aria-hidden','true');cake.style.left=`${x}px`;cake.style.top=`${y}px`;document.body.append(cake);const timer=setTimeout(()=>cake.remove(),1050);cake.addEventListener('animationend',()=>{clearTimeout(timer);cake.remove()},{once:true})},{capture:true});
document.addEventListener('click',e=>{const el=e.target.closest('[data-act]');if(!el){if(e.target.id==='lightbox')ACT.close();return}
 if(el.dataset.confirm&&armed!==el){armed=el;const old=el.textContent;el.textContent=el.dataset.confirm;setTimeout(()=>{if(armed===el){armed=null;el.textContent=old}},3500);return}
 armed=null;ACT[el.dataset.act]?.(el.dataset.id,el)});
document.addEventListener('submit',e=>{e.preventDefault();FORM[e.target.dataset.form]?.(e.target)});
document.addEventListener('change',async e=>{const el=e.target;
 if(el.id==='s-theme'||el.id==='s-custom'||el.dataset.color){if(el.id==='s-custom')$('#s-theme').value='custom';previewTheme=$('#s-theme').value;previewCustom=$('#s-custom').value;previewColors=el.dataset.color?Object.fromEntries(COLOR_FIELDS.map(([key])=>[key,$(`#s-color-${key}`).value])):paletteColors(previewTheme,previewCustom);refresh();return}
 if(el.name==='od-type'){draft.type=el.value;upBill();return}
 const up=el.dataset.up;if(!up||!el.files.length)return;busy++;
 try{const files=await readFiles(el.files,up==='slip'||up==='lateslip'?1:4);
  if(up==='refs'){if(el.files.length>4)toast('เก็บ 4 ไฟล์แรก');draft.refs=files;$('#refs-list').innerHTML=thumbs(files)}
  if(up==='slip'){draft.slip=files[0]?.img?files[0]:null;$('#slip-list').innerHTML=thumbs(draft.slip?[draft.slip]:[])}
  upBill();
  if(up==='lateslip'&&files[0]?.img&&commit(s=>s.orders.find(o=>o.code===track).slip=files[0])){toast('แนบสลิปแล้ว');refresh()}
  if(up==='deliver'&&files.length){const id=el.dataset.id,note=$('#nt').value,st=$('#st').value,pd=$('#pd').checked;
   if(commit(s=>{const o=s.orders.find(o=>o.code===id);o.delivered=[...o.delivered,...files].slice(-6)})){toast('อัปโหลดแล้ว');refresh();$('#nt').value=note;$('#st').value=st;$('#pd').checked=pd}}
 }finally{busy--}});
document.addEventListener('input',e=>{if(e.target.id==='od-name')upBill()});
document.addEventListener('keydown',e=>{if(e.key==='Escape')ACT.close()});
let lastScrollY=scrollY,navFrame=false;
addEventListener('scroll',()=>{if(navFrame)return;navFrame=true;requestAnimationFrame(()=>{const y=scrollY,header=$('header'),delta=y-lastScrollY;if(y<90||delta<-5)header?.classList.remove('nav-hidden');else if(delta>5)header?.classList.add('nav-hidden');lastScrollY=y;navFrame=false})},{passive:true});
addEventListener('hashchange',()=>{ACT.close();if(route()!=='order')draft={refs:[],slip:null,type:''};render();scrollTo(0,0)});
render();
})();
