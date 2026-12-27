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
const pic=(g,lazy=true)=>g.images.length?'<img '+(lazy?'loading="lazy"':'')+' decoding="async" alt="" src="products/thumb/'+g.id+'.webp">':svg(g.group==='Pin lưu trữ'?'battery':'cube');
function localGroups(){
 const seen=new Set(data.groups.flatMap(g=>g.models)),map=new Map();
 for(const p of P){
  if(p.brand==='Hiconics'&&seen.has(p.model))continue;
  const group=/all.in.one/i.test(p.type)?'All-in-One':/inverter/i.test(p.type)?'Inverter':/battery|pin/i.test(p.type)?'Pin lưu trữ':/charger/i.test(p.type)?'Trụ sạc':'Phụ kiện';
  const id=p.brand+group;
  if(!map.has(id))map.set(id,{name:p.brand+' · '+group,brand:p.brand,info:'Danh mục kho',group,models:[],specs:[],docs:[],images:[]});
  map.get(id).models.push(String(p.model));
 }
 return [...map.values()];
}
function details(g){
 const h=el('body'),files=data.files;
 h.innerHTML='<div class="p-intro">'+pic(g,false)+'<div><small>'+esc(g.brand||'Hiconics')+' · '+esc(g.group)+'</small><h2 id="p-name">'+esc(g.name)+'</h2>'+esc(g.info)+'</div></div>'+
 (g.models.length?'<h3>Model</h3>'+g.models.map(m=>'<code>'+esc(m)+'</code>').join(''):'')+
 (g.specs.length?'<h3>Thông số kỹ thuật</h3>'+g.specs.map(([k,v])=>'<div class="p-line"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join(''):'')+
 (g.docs.length?'<h3>Tài liệu trên Google Drive</h3>'+g.docs.map(([kind,title,id])=>'<div class="p-line"><span>'+kind+'</span>'+external(files[id][1],title)+'</div>').join(''):'<p>Chưa có tài liệu kỹ thuật khớp mã trong thư mục nguồn.</p>')+
 (g.images.length?'<h3>Ảnh gốc</h3>'+g.images.map((id,i)=>external(id,'Ảnh '+(i+1))).join('　'):'');
 modal.showModal();modal.scrollTop=0;
}
function render(){
 if(!data||page==='warehouse'||page==='solar'||mode===-1)return;
 const isP=page==='products',isM=page==='mkt',all=isP&&!mode,kind=modes[page][mode],hasGroup=isP||(isM&&!mode);
 brand.hidden=!all;
 const chips=el('groups');chips.hidden=!hasGroup;
 chips.innerHTML=['','Inverter','All-in-One','Pin lưu trữ','Trụ sạc','Phụ kiện'].map(k=>'<button data-group="'+k+'" aria-pressed="'+(filter===k)+'">'+(k||'Tất cả')+'</button>').join('');
 const words=q.value.trim().replace(/(\d)\s+(kw)/ig,'$1$2').split(/\s+/);
 const match=t=>words.every(w=>{
  const unit=w.match(/^(\d+(?:[.,]\d+)?)(kwh?)$/i);
  if(!unit)return norm(t).includes(norm(w));
  const amount=Number(unit[1].replace(',','.'));
  return [...t.matchAll(/((?:\d+(?:[.,]\d+)?\s*\/\s*)*\d+(?:[.,]\d+)?)\s*(kwh?)\b/ig)].some(m=>m[2].toLowerCase()===unit[2].toLowerCase()&&m[1].split('/').some(n=>Number(n.replace(',','.'))===amount));
 });
 let cards=[],used=new Set();
 const doc=(name,tag,id,g)=>{if(!id||used.has(id+tag))return;used.add(id+tag);cards.push('<a class="p-doc" href="'+drive(id)+'" target="_blank" rel="noopener">'+(g?pic(g):svg('file'))+'<div><b>'+esc(name)+'</b><span>'+esc(tag)+'</span></div>↗</a>')};
 list=[];
 for(const g of [...data.groups,...(all?localGroups():[])]){
  const label=g.brand||'Hiconics';
  if(hasGroup&&filter&&g.group!==filter||all&&brand.selectedIndex&&label!==brand.value)continue;
  const ratings=g.brand?P.filter(p=>g.models.includes(p.model)).map(p=>['kW','kWh'].map(u=>capacityOf(p,u)?capacityOf(p,u)+' '+u:'').join(' ')):[];
  const general=[label,g.name,g.info,g.group,...g.models,...g.specs.flat(),...ratings].join(' ');
  if(all&&match(general)){
   const i=list.push(g)-1;
   cards.push('<button class="p-card" data-i="'+i+'"><div class="p-img"><small>'+esc(g.group)+'</small>'+pic(g,i>2)+'</div><div class="p-meta"><span>'+esc(label)+' · '+(g.models.length?g.models.length+' model':'Phụ kiện')+'</span><b>'+esc(g.name)+'</b>'+esc(g.info)+'<i>'+svg('arrow')+'</i></div></button>');
  }else if(isP&&!all){
   for(const [k,title,id] of g.docs)if(k===kind&&match(general+' '+title+' '+data.files[id][0]))doc(k==='Catalogue'?title:g.name+' · '+g.info,k==='Catalogue'?'Catalogue quốc tế · PDF':title,data.files[id][1],g);
  }else if(isM&&!mode&&match(general))g.images.forEach((id,i)=>doc(g.name+' · '+g.info,'Ảnh gốc '+(i+1),id,g));
  else if(page==='training'&&mode===2&&match(general))for(const [,title,id] of g.docs)if(title.includes('lắp đặt'))doc(g.name+' · '+g.info,'Hướng dẫn lắp đặt · PDF',data.files[id][1],g);
 }
 const more=isM?[[],[['PowerInfi','MP4','v0'],['PowerX1','MP4','v1']],[['All-in-One RESS','EN · PDF',12],['All-in-One RESS','FR · PDF',13],['PowerX1','EN · PDF',16],['Standalone RESS','EN · PDF',15],['Standalone RESS','FR · PDF',17]]]:page==='training'?[[['PowerInfi','PDF',10],['PowerInfi','PPTX',11],['PowerX1','PDF',14],['HiEco','FR · PDF',36]],[['PowerInfi All-in-One','MP4','v2'],['PowerX1 HV · 3 pha','MP4','v3'],['PowerX1 LV · 1 pha','MP4','v4']],[]]:null;
 if(more)for(const [name,t,id] of more[mode])if(match(name+' '+t))doc(name,t,typeof id==='number'?data.files[id][1]:data.videos[+id.slice(1)]);
 el('count').textContent=cards.length+(all?' nhóm sản phẩm':' tài liệu');
 grid.innerHTML=cards.join('')||'<div class="p-empty">Không có kết quả phù hợp. <button id="p-clear">Xóa bộ lọc</button></div>';
}
async function loadSection(id, name){
 const root=document.getElementById(id);
 if(root.dataset.started)return;
 root.dataset.started='1';root.textContent='Đang tải…';
 try{
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='products/'+name+'.css?v=28d';document.head.append(style);
  const module=await import('./'+name+'.js?v=28d');
  root.replaceChildren();
  module.mount(root,{getData:()=>data,models:()=>P,openProfile:g=>{if(g)details(g)}});
 }catch(err){
  console.error(err);delete root.dataset.started;
  root.innerHTML='<p>Chưa tải được nội dung. <button>Thử lại</button></p>';
  root.querySelector('button').onclick=()=>loadSection(id,name);
 }
}
function header(){
 const titles={products:['Thư viện sản phẩm','Hiconics Solar','Hồ sơ kỹ thuật và tài liệu theo dòng sản phẩm'],mkt:['Tài nguyên MKT','Hiconics Media','Ảnh gốc, video và ấn phẩm truyền thông'],training:['Học điện mặt trời','Đào tạo kỹ thuật','Bài giảng và hướng dẫn lắp đặt Hiconics']};
 const [title,hero,caption]=titles[page];
 el('title').textContent=title;el('hero').textContent=hero;el('caption').textContent=caption;
 el('cta').href=$('.driveSrc').href;
 el('cta').hidden=page==='products'&&!mode&&brand.value==='Midea';
 if(el('cta').hidden)el('hero').textContent='Midea Solar';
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
 else if(page==='solar'){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='solar'));loadSection('solar','calculator')}
 else{document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='products'));mode=page==='training'?-1:0;q.value=filter='';brand.selectedIndex=0;header()}
 window.scrollTo(0,0);
}
async function sync(){
 if(busy||document.hidden)return;
 busy=true;
 try{
 const r=await fetch('products/hiconics.json',{cache:raw?'no-cache':'default'});
 if(!r.ok)throw Error();
 const text=await r.text();if(text===raw)return;
 const next=JSON.parse(text);
 if(!next.groups?.length||next.groups.some(g=>!Number.isInteger(g.id))||
 [...Object.values(next.files).map(f=>f[1]),...next.videos,...next.groups.flatMap(g=>g.images)].some(id=>!/^[a-zA-Z0-9_-]+$/.test(id)))throw Error();
 data=next;raw=text;document.getElementById('solar').dispatchEvent(new Event('solar-data'));render();
 }catch{if(!data)grid.innerHTML='<div class="p-empty">Chưa tải được hồ sơ. <button id="p-retry">Thử lại</button></div>'}
 finally{busy=false}
}
el('tabs').onclick=e=>{const b=e.target.closest('button');if(b){mode=+b.dataset.mode;header()}};
el('groups').onclick=e=>{if(e.target.matches('button')){filter=e.target.dataset.group;render()}};
grid.onclick=e=>{const b=e.target.closest('[data-i]');if(b)details(list[b.dataset.i]);if(e.target.id==='p-clear'){filter=q.value='';brand.selectedIndex=0;header()}if(e.target.id==='p-retry')sync()};
modal.onclick=e=>{if(e.target===modal)modal.close()};
q.oninput=render;
 brand.onchange=()=>{el('hero').textContent=brand.value==='Midea'?'Midea Solar':'Hiconics Solar';el('cta').hidden=brand.value==='Midea';render()};

window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',sync);
setInterval(sync,60000);
route();sync();
})();
