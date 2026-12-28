(()=>{
const $=s=>document.querySelector(s), el=id=>$('#p-'+id), q=el('query'),brand=el('brand'),grid=el('grid'),modal=el('modal');
const icons={
 sun:'M12 2v2m0 16v2M2 12h2m16 0h2M5 5l1.5 1.5m11 11L19 19M5 19l1.5-1.5m11-11L19 5M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 cube:'M12 2 2 7v10l10 5 10-5V7L12 2ZM2 7l10 5 10-5M12 12v10M7 4.5l10 5',
 folder:'M3 6q0-2 2-2h5l2 3h7q2 0 2 2v9q0 2-2 2H5q-2 0-2-2ZM3 10h18',
 kho:'M2 21V8l10-5 10 5v13H2ZM6 21V11h12v10M6 15h12M6 18h12',
 lesson:'m2 9 10-5 10 5-10 5L2 9Zm4 2v6q6 5 12 0v-6m4-2v8',
 book:'M12 6Q8 3 2 5v14q6-2 10 1 4-3 10-1V5Q16 3 12 6v14',
 sheet:'M5 3h10l4 4v14H5ZM8 16v-3m4 3V8m4 8v-5',
 file:'M5 2h10l4 4v16H5ZM9 9h6M9 13h6m-6 4h4',
 search:'M17 10a7 7 0 1 1-14 0 7 7 0 1 1 14 0Zm-2 5 6 6',
 image:'M3 3h18v18H3ZM4 17l5-5 4 4 3-3 5 5M16 8a1 1 0 1 1-2 0 1 1 0 1 1 2 0',
 play:'M5 3v18l15-9Z', arrow:'M5 12h14m-6-6 6 6-6 6',battery:'M2 6h17v12H2ZM22 10v4M7 12h7m-3-3v6'};
const svg=k=>'<svg aria-hidden="true" width="21" height="21" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linejoin="round" stroke-linecap="round"><path d="'+icons[k]+'"/></svg>';
const nav=[...document.querySelectorAll('.portal a')];
nav.forEach((a,i)=>a.firstElementChild.innerHTML=svg(['cube','folder','kho','lesson','sun'][i]));
$('.p-search i').innerHTML=svg('search');
const modes={products:['Sản phẩm','Catalogue','Datasheet','Manual'],mkt:['Hình ảnh','Video','Ấn phẩm'],training:['Bài giảng','Video lắp đặt','Hướng dẫn']};
const norm=s=>String(s).toLowerCase().normalize('NFD').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
const drive=id=>'https://drive.google.com/file/d/'+id+'/view';
const external=(id,label)=>'<a target="_blank" rel="noopener" href="'+drive(id)+'">'+esc(label)+' ↗</a>';
let data,page,mode=0,filter='',list=[],raw='',busy=false;
function pic(g,lazy=true){
 const fallback=svg(/Pin|BESS/.test(g.group)?'battery':'cube');
 if(g.segment==='ci'&&(!g.docs.length||g.brand==='KE Energy')){
  const shape=g.group==='Trụ sạc'?'M5 21V4a1 1 0 0 1 1-1h8a1 1 0 0 1 1 1v17M3 21h14M8 6h4v3H8zM11 12l-2 3h2l-2 3M15 11h1a2 2 0 0 1 2 2v3a1.5 1.5 0 0 0 3 0V7l-2-2M19 5v4h2':g.group==='Inverter'?'M4 4h16v15H4zM7 11q2.5-6 5 0t5 0M8 19v2m4-2v2m4-2v2':'M5 2h14v20H5zM8 5h8M8 8h8M13 11l-3 4h3l-2 4';
  return '<svg aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.35" stroke-linecap="round" stroke-linejoin="round"><path d="'+shape+'"/></svg>';
 }
 const src=g.brand&&g.images.length?'https://lh3.googleusercontent.com/d/'+g.images[0]+'=w320':g.brand&&g.docs.length?'https://lh3.googleusercontent.com/d/'+data.files[g.docs[0][2]][1]+'=w240':g.images.length?'products/thumb/'+g.id+'.webp':'';
 return src?'<img '+(lazy?'loading="lazy"':'')+' decoding="async" referrerpolicy="no-referrer" alt="" src="'+src+'">':fallback;
}
document.addEventListener('error',e=>{
 const img=e.target;
 if(img instanceof HTMLImageElement&&img.closest('.p-img,.p-intro,.p-doc'))img.outerHTML=svg('cube');
},true);
let segment='home';
const segmentOf=g=>g.segment||'home';
const brandOf=g=>g.brand||'Hiconics';
const stockKey=(b,m)=>[b,m].map(v=>String(v).trim().toUpperCase()).join('|');
const stockFor=g=>{
 const rows=new Map(P.map(p=>[stockKey(p.brand,p.model),p]));
 return g.models.map(m=>{const p=rows.get(stockKey(g.stockBrand||brandOf(g),m));return [m,p?st(p):null]});
};
function badge(g){
 const rows=stockFor(g),exact=rows.find(([m])=>m.toLowerCase()===q.value.trim().toLowerCase());
 if(exact)return '<span class="qty">'+esc(exact[0])+' · '+(Number.isFinite(exact[1])?'Tồn kho: '+exact[1]:'Chưa có mã trong Kho')+'</span>';
 const known=rows.filter(([,n])=>Number.isFinite(n));
 return known.length?'<span class="qty">Tồn kho: '+known.reduce((a,[,n])=>a+n,0)+(known.length<g.models.length?' · '+known.length+'/'+g.models.length+' mã khớp':'')+'</span>':'<span class="qty muted">Chưa có mã trong Kho</span>';
}
function localGroups(){
 const seen=new Set(data.groups.flatMap(g=>g.models.map(m=>stockKey(brandOf(g),m)))),map=new Map();
 for(const p of P){
  if(seen.has(stockKey(p.brand,p.model)))continue;
  const group=/all.in.one/i.test(p.type)?'All-in-One':/inverter/i.test(p.type)?'Inverter':/battery|pin/i.test(p.type)?'Pin lưu trữ':/charger/i.test(p.type)?'Trụ sạc':'Phụ kiện';
  const brandName=/^(hisense|ke energy)$/i.test(p.brand)?'KE Energy':p.brand;
  const id=brandName+group;
  if(!map.has(id))map.set(id,{name:brandName+' · '+group,brand:brandName,segment:['CLOU','Chilwee','KE Energy'].includes(brandName)?'ci':'home',stockBrand:p.brand,info:'Danh mục kho',group,models:[],specs:[],docs:[],images:[]});
  map.get(id).models.push(String(p.model));
 }
 return [...map.values()];
}
function details(g){
 const h=el('body'),files=data.files;
 h.innerHTML='<div class="p-intro">'+pic(g,false)+'<div><small>'+esc(g.brand||'Hiconics')+' · '+esc(g.group)+'</small><h2 id="p-name">'+esc(g.name)+'</h2>'+esc(g.info)+'</div></div>'+
 (g.models.length?'<h3>Model và tồn kho</h3>'+stockFor(g).map(([m,n])=>'<div class="p-line"><code>'+esc(m)+'</code><b class="qty">'+(Number.isFinite(n)?'Tồn kho: '+n:'Chưa có mã trong Kho')+'</b></div>').join(''):'')+
 (g.specs.length?'<h3>Thông số kỹ thuật</h3>'+g.specs.map(([k,v])=>'<div class="p-line"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join(''):'')+
 (g.docs.length?'<h3>Tài liệu trên Google Drive</h3>'+g.docs.map(([kind,title,id])=>'<div class="p-line"><span>'+esc(kind)+'</span>'+external(files[id][1],title)+'</div>').join(''):'<p>Chưa có tài liệu kỹ thuật khớp mã trong thư mục nguồn.</p>')+
 (g.images.length?'<h3>Ảnh gốc</h3>'+g.images.map((id,i)=>external(id,'Ảnh '+(i+1))).join('　'):'');
 modal.showModal();modal.scrollTop=0;
}
function render(){
 if(!data||page==='warehouse'||page==='solar'||mode===-1)return;
 const isP=page==='products',isM=page==='mkt',all=isP&&!mode,kind=modes[page][mode],hasGroup=isP||(isM&&!mode);
 brand.hidden=!isP;
 const chips=el('groups');chips.hidden=!hasGroup;
 chips.innerHTML=(isP&&segment==='ci'?['','Tủ BESS','Container BESS','Trụ sạc',...(data.groups.some(g=>g.segment==='ci'&&g.group==='Inverter')?['Inverter']:[])]:['','Inverter','All-in-One','Pin lưu trữ','Trụ sạc','Phụ kiện']).map(k=>'<button data-group="'+k+'" aria-pressed="'+(filter===k)+'">'+(k||'Tất cả')+'</button>').join('');
 const words=q.value.trim().replace(/(\d)\s+(kw)/ig,'$1$2').split(/\s+/);
 const match=t=>words.every(w=>{
  const unit=w.match(/^(\d+(?:[.,]\d+)?)(kwh?)$/i);
  if(!unit)return norm(t).includes(norm(w));
  const amount=Number(unit[1].replace(',','.'));
  return [...t.matchAll(/((?:\d+(?:[.,]\d+)?\s*\/\s*)*\d+(?:[.,]\d+)?)\s*(kwh?)\b/ig)].some(m=>m[2].toLowerCase()===unit[2].toLowerCase()&&m[1].split('/').some(n=>Number(n.replace(',','.'))===amount));
 });
 let cards=[],used=new Set();
 const doc=(name,tag,id,g)=>{if(!id||used.has(id))return;used.add(id);cards.push('<a class="p-doc" href="'+drive(id)+'" target="_blank" rel="noopener">'+(g?pic(g):svg('file'))+'<div><b>'+esc(name)+'</b><span>'+esc(tag)+'</span></div>↗</a>')};
 list=[];
 for(const g of [...data.groups,...(all?localGroups():[])]){
  const label=g.brand||'Hiconics';
  if(hasGroup&&filter&&g.group!==filter||isP&&segmentOf(g)!==segment||isP&&brand.selectedIndex&&label!==brand.value)continue;
  const ratings=g.brand?P.filter(p=>p.brand===g.brand&&g.models.includes(p.model)).map(p=>['kW','kWh'].map(u=>capacityOf(p,u)?capacityOf(p,u)+' '+u:'').join(' ')):[];
  const general=[label,g.name,g.info,g.group,...g.models,...g.specs.flat(),...ratings].join(' ');
  if(all&&match(general)){
   const i=list.push(g)-1;
   cards.push('<button class="p-card" data-i="'+i+'"><div class="p-img"><small>'+esc(g.group)+'</small>'+pic(g,i>2)+'</div><div class="p-meta"><span>'+esc(label)+' · '+(g.models.length?g.models.length+' model':'Phụ kiện')+'</span><b>'+esc(g.name)+'</b>'+esc(g.info)+badge(g)+'<i>'+svg('arrow')+'</i></div></button>');
  }else if(isP&&!all){
   for(const [k,title,id] of g.docs)if(k===kind&&match(general+' '+title+' '+data.files[id][0]))doc(k==='Catalogue'?title:(id===7?'Hiconics · MH-BAT 5 kWh · HP / HPE':id===585?'Midea · MEBC2-B5H / B5H-AIO-G':g.name+' · '+g.info),k==='Catalogue'?'Catalogue · PDF':label+' · '+title,data.files[id][1],g);
  }else if(isM&&!mode&&match(general))g.images.forEach((id,i)=>doc(g.name+' · '+g.info,'Ảnh gốc '+(i+1),id,g));
  else if(page==='training'&&mode===2&&match(general))for(const [,title,id] of g.docs)if(/lắp đặt|Hướng dẫn nhanh/.test(title))doc(g.name+' · '+g.info,title,data.files[id][1],g);
 }
 const more=isM?[[],[['Midea PowerNexus','MP4','v10'],['Midea OMNI X','MP4','v7'],['Chilwee · Nhà máy','Tiếng Việt · MP4','v5'],['CLOU · Nhà máy','Tiếng Việt · MP4','v6'],['PowerInfi','MP4','v0'],['PowerX1','MP4','v1']],[['Midea iEasyEnergy','EN · PDF',526],['All-in-One RESS','EN · PDF',12],['All-in-One RESS','FR · PDF',13],['PowerX1','EN · PDF',16],['Standalone RESS','EN · PDF',15],['Standalone RESS','FR · PDF',17]]]:page==='training'?[[['Hiconics PowerInfi G2 · 3–8 kW','Tiếng Việt · PPTX · 30 slide',805],['Midea PowerNexus','EN · PDF',590],['Midea OMNI X','EN · PDF',566],['PowerInfi','PDF',10],['PowerInfi','PPTX',11],['PowerX1','PDF',14],['HiEco','FR · PDF',36]],[['Midea PowerNexus','Bản rút gọn · MP4','v8'],['Midea PowerNexus','Bản đầy đủ · MP4','v9'],['PowerInfi All-in-One','MP4','v2'],['PowerX1 HV · 3 pha','MP4','v3'],['PowerX1 LV · 1 pha','MP4','v4']],[]]:null;
 if(more)for(const [name,t,id] of more[mode])if(match(name+' '+t))doc(name,t,typeof id==='number'?data.files[id][1]:data.videos[+id.slice(1)]);
 el('count').textContent=cards.length+(all?' nhóm sản phẩm · Tồn theo nhóm, chọn thẻ để xem từng mã':' tài liệu');
 grid.innerHTML=cards.join('')||(isP&&mode===2&&brand.value==='Hiconics'&&!q.value?'<div class="p-empty">Chưa có datasheet rời của Hiconics. Anh/chị có thể xem thông số trong mục Catalogue.</div>':'')||(isP&&segment==='ci'&&brand.value==='KE Energy'&&!data.groups.some(g=>g.brand==='KE Energy')?'<div class="p-empty">KE Energy · Chưa có hồ sơ sản phẩm được xác minh.</div>':'')||'<div class="p-empty">Không có kết quả phù hợp. <button id="p-clear">Xóa bộ lọc</button></div>';
}
async function loadSection(id, name){
 const root=document.getElementById(id);
 if(root.dataset.started)return;
 root.dataset.started='1';root.textContent='Đang tải…';
 try{
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='products/'+name+'.css?v=29f';document.head.append(style);
  const module=await import('./'+name+'.js?v=29f');
  root.replaceChildren();
  module.mount(root,{getData:()=>data,models:()=>P,openProfile:g=>{if(g)details(g)}});
 }catch(err){
  console.error(err);delete root.dataset.started;
  root.innerHTML='<p>Chưa tải được nội dung. <button>Thử lại</button></p>';
  root.querySelector('button').onclick=()=>loadSection(id,name);
 }
}
function header(){
 const titles={products:['Thư viện sản phẩm','Hiconics Solar','Hồ sơ kỹ thuật và tài liệu theo dòng sản phẩm'],mkt:['Tài nguyên MKT','Thư viện hình ảnh và video','Ảnh gốc, video và ấn phẩm truyền thông'],training:['Học điện mặt trời','Đào tạo kỹ thuật','Bài giảng và hướng dẫn lắp đặt']};
 const [title,hero,caption]=titles[page];
 el('title').textContent=title;el('hero').textContent=hero;el('caption').textContent=caption;
 el('segments').hidden=page!=='products';
 if(page==='products'){
  for(const button of el('segments').children)button.setAttribute('aria-pressed',button.dataset.segment===segment);
  const selected=brand.value,ci=segment==='ci';
  const brands=ci?['CLOU','Chilwee','KE Energy']:['Midea','Hiconics'];
  brand.replaceChildren(new Option('Tất cả thương hiệu',''),...brands.map(x=>new Option(x,x)));
  brand.value=brands.includes(selected)?selected:'';
  el('hero').textContent=brand.value||(ci?'Công nghiệp & thương mại':'Điện mặt trời dân dụng');
  el('caption').textContent=ci?'Hệ thống lưu trữ năng lượng và biến tần':'Hồ sơ kỹ thuật, tài liệu và tồn kho theo model';
 }
 const keys={products:['cube','book','sheet','file'],mkt:['image','play','book'],training:['lesson','play','file']};
 const learning=page==='training'&&mode===-1;
 $('#learn-root').hidden=!learning;
 for(const node of [$('.p-search'),$('.p-cover'),$('.p-controls'),el('count'),grid])node.hidden=learning;
 if(learning)loadSection('learn-root','learn');
 el('tabs').innerHTML=(page==='training'?'<button data-mode="-1" aria-pressed="'+learning+'"><i>'+svg('book')+'</i>Cơ bản</button>':'')+modes[page].map((s,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'"><i>'+svg(keys[page][i])+'</i>'+s+'</button>').join('');
 render();
}
function route(){
 const next=location.hash.slice(1);
 page=['products','mkt','training','warehouse','solar'].includes(next)?next:'products';
 const kho=page==='warehouse';
 document.body.classList.toggle('warehouse',kho);
 for(const a of nav)if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 modal.close();
 if(kho){window.ensureWarehouse();$('.nav button.active').click()}
 else if(page==='solar'){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='solar'));loadSection('solar','quick')}
 else{document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='products'));mode=page==='training'?-1:0;q.value=filter='';brand.selectedIndex=0;header()}
 window.scrollTo(0,0);
}
async function sync(){
 if(busy||document.hidden)return;
 busy=true;
 try{
 const r=await fetch('products/hiconics.json',{cache:'no-cache'});
 if(!r.ok)throw Error();
 const text=await r.text();if(text===raw)return;
 const next=JSON.parse(text);
 if(!next.groups?.length||next.groups.some(g=>!Number.isInteger(g.id))||
 [...Object.values(next.files).map(f=>f[1]),...next.videos,...next.groups.flatMap(g=>g.images)].some(id=>!/^[a-zA-Z0-9_-]+$/.test(id)))throw Error();
 data=next;raw=text;document.getElementById('solar').dispatchEvent(new Event('solar-data'));render();
 }catch{if(!data)grid.innerHTML='<div class="p-empty">Chưa tải được hồ sơ. <button id="p-retry">Thử lại</button></div>'}
 finally{busy=false}
}
el('tabs').onclick=e=>{const b=e.target.closest('button');if(b){mode=+b.dataset.mode;filter='';header()}};
el('groups').onclick=e=>{if(e.target.matches('button')){filter=e.target.dataset.group;render()}};
grid.onclick=e=>{const b=e.target.closest('[data-i]');if(b)details(list[b.dataset.i]);if(e.target.id==='p-clear'){filter=q.value='';brand.selectedIndex=0;header()}if(e.target.id==='p-retry')sync()};
modal.onclick=e=>{if(e.target===modal)modal.close()};
q.oninput=render;
 brand.onchange=()=>{filter='';header()};
 el('segments').onclick=e=>{
  const b=e.target.closest('[data-segment]');if(!b||segment===b.dataset.segment)return;
  segment=b.dataset.segment;filter=q.value='';brand.selectedIndex=0;mode=0;header()
 };

window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',sync);
setInterval(sync,60000);
route();sync();
})();
