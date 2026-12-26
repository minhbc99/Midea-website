(() => {
 const byId=id=>document.getElementById('solar-'+id);
 const grid=byId('grid'), query=byId('query'), brand=byId('brand'), type=byId('type'), modal=byId('detail');
 // Published file IDs from https://www.hiconics-global.com/download.html
 const files={
  "0": "1JQepJzvJw-b8GX6YANSchdg_hj42tRjj",
  "2": "1Obu5MjN1G1WGqFsEFC-UuvigoOW7Ba4t",
  "4": "1LPg_pS3_9E8Dogdg0Qr1oYjymwTIR_Gi",
  "5": "19RVSzQX1czksRp74uxd02eEVUx-2Vvdw",
  "6": "1OPOrYMhGsaPy7bLkMswOv8JRQHKUZ4h_",
  "7": "1JG7BfEQkrIROlMAxkGOLX-uXjWp0mZlO",
  "8": "1o9SjpfyO5m9dKHmhdoDwDDvIqRDrdmau",
  "9": "1UHt8YCgUMQHruM3rPqrQq93BpmFSk7co",
  "13": "1MpNVoVQ1Y4JEPHbFCJMg2uDGl9Wy8vJ5",
  "14": "1Bmd3nJ0sxzofdJkFbcN1TWDUEnj7vQ_3",
  "18": "1yU5iqT0-FJdPgfYfwMa94VMGCXRDPQXK",
  "19": "1yWpVDEulD0jBBaGYxU2Jl1M6b7boiVvS",
  "20": "1NPsyeU-8Ruj4LjP84hys5jURTdV38dFW",
  "21": "1rYtR4BN1nSov2cwnhyhUY_VR1fFZqPYn",
  "22": "1DoM5XoPCQ65oI_GaNvmoU9L1nZDrrUp-",
  "24": "1q4hPaYIWZ_4UWsoHeVDS1AW2R2aEXH34",
  "27": "1-tXcRYkNIBYHOKVkQdaWMv1VXRm_IHH0",
  "31": "1eA5DUfS9lDY2EVoCyxhnJR3wrzB05SGL",
  "32": "1TYSEbnVb-76LbJ5vFqLiwRJQvSdvYPiY",
  "33": "1DCPRVcaxcJtQPFb4mCxzY_aNfpqkBqvv",
  "36": "1nlma9pU-5nA0iNZkYgOoOcJJ5NvwlpDz",
  "37": "1N1TDX6fjUFnZs1jm1kuZZtGdpGz3poQL",
  "38": "1jMcbmydH0IHJUWx2ItixkucF86mUpkwF",
  "41": "17IDGr2Gk79Z49MqUClwLHyxgEc9BNfvy",
  "42": "1hHk-aiR3BOWQfMIstu_8XDT7dP6lHazc",
  "43": "1ZpAic9lqL5DbWB5NAGeAg2W07elaD61k",
  "44": "1xpw4OxAedqR_j-w6ONqayi87TfZ5j0pE",
  "45": "1s8dlwE979wbm2wbeIz8EIQkaRc9_gm3i",
  "48": "1h1v43WBykIsTaXpqx2lb05K-rTEzR83L",
  "49": "1eguZ-HjhWjpwsQ4jPhG4nQ5fGSQt3sJY",
  "50": "1BzI_lEBGfp6PkqSaFZcqIXZBWwQQMcMh",
  "53": "1qm0UkGTFbQOuJukJGAaxikbw1iJT07Hr",
  "54": "1EwyOWKESwtSGDwUkHNtx6zEXdPxMs0WK",
  "55": "1kJnge1MhpOuFK9U8FDmwR55EpvZrDdOf",
  "58": "1kack8SogJx5LjtAPUJOqViHb-ay0L0Hq",
  "59": "1xLzRM8OVGI4fVAIwQA3JPK7Np8wBx6Fl",
  "60": "1YWbbzYdnL41uZbp0IsaAzKj5bIew2ipf",
  "69": "1x9tWhPkQ8zG_mFj05V4dB_X2HdYGcHTe",
  "70": "160M8oktceDok0Jm8st0kIkyOQ2mNbAJq",
  "75": "1f-1isNPOUhglM-KKLKVFIoAzFN4Wxgvg"
};
 const groups=[
  ['hybrid','Inverter Hybrid','Biến tần hybrid',[['Catalogue Standalone ESS',2],['PowerX1 SE · 3 pha 8–14 kW',31],['PowerX1 PRO · 3 pha 15–30 kW',36]]],
  ['aio','All-in-One','Hệ lưu trữ tích hợp',[['Catalogue All-in-One RESS',0],['PowerInfi S · 1 pha',4],['PowerInfi T · 3 pha',6]]],
  ['low','Pin lưu trữ điện áp thấp','Pin LV',[['Catalogue Standalone ESS',2],['PowerPack RE · 5 kWh',48],['PowerPack GE · 16 kWh',53],['PowerPack GP · 16 kWh',58]]],
  ['high','Pin lưu trữ điện áp cao','Pin HV',[['Catalogue All-in-One RESS',0],['PowerInfi DC · 5 kWh',8],['PowerInfi DC · 7 kWh',13]]],
  ['ev','Trụ sạc xe điện','EV Charger',[['Hướng dẫn EVC1.0 · 7–22 kW',69]]],
  ['box','Phụ kiện','Thiết bị phụ trợ',[['Ảnh BackupCore Backup Box',75]]]
 ];
 const category=p=>/all.in.one/i.test(p.type)?'aio':/inverter/i.test(p.type)?'hybrid':/high voltage/i.test(p.type)?'high':/battery|pin/i.test(p.type)?'low':/charger/i.test(p.type)?'ev':'box';
 const norm=s=>String(s).normalize('NFD').replace(/[\u0300-\u036f]/g,'').toLowerCase().replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
 const power=p=>p.capacity||['kW','kWh'].map(u=>{const v=capacityOf(p,u);return v?v+' '+u:''}).join('');
 groups.forEach(([key,name])=>type.add(new Option(name,key)));
 function detail([key,name,desc,docs],rows,documents){
  const body=byId('body');
  body.innerHTML='<h2 id="solar-name">'+name+'</h2>';
  if(documents){
   body.insertAdjacentHTML('beforeend','<p>Hiconics · Tài liệu quốc tế theo dòng sản phẩm</p>');
   for(const [label,id] of docs){
    const url='https://drive.google.com/file/d/'+files[id]+'/view';
    body.insertAdjacentHTML('beforeend','<div class="solar-row"><b>'+label+'</b><a target="_blank" rel="noopener" href="'+url+'">Xem '+(id===75?'ảnh':'PDF')+' ↗</a></div>');
   }
   body.insertAdjacentHTML('beforeend','<p class="solar-source">Đối chiếu mã máy trước khi sử dụng. <a href="https://www.hiconics-global.com/download.html" target="_blank" rel="noopener">Kho tài liệu hãng ↗</a></p>');
  }else{
   for(const p of rows){
    const row=document.createElement('div');row.className='solar-row';
    const model=document.createElement('b'),spec=document.createElement('span');
    model.textContent=p.model;spec.textContent=[p.brand,p.type,power(p),p.grid,p.ip].filter(Boolean).join(' · ');
    row.append(model,spec);body.append(row);
   }
  }
  modal.showModal();modal.scrollTop=0;
 }
 function draw(){
  grid.replaceChildren();let n=0;
  for(const group of groups){
   const [key,name,desc,docs]=group;
   if(type.value&&key!==type.value)continue;
   const rows=P.filter(p=>category(p)===key&&(!brand.value||p.brand===brand.value)&&query.value.trim().split(/\s+/).every(w=>norm([name,desc,p.brand,p.model,p.type,power(p)].join(' ')).includes(norm(w))));
   if(!rows.length)continue;
   n+=rows.length;
   const el=document.createElement('article');
   const specs=[...new Set(rows.filter(p=>key!=='aio'||/inverter/i.test(p.type)).map(power).filter(Boolean))].sort((a,b)=>parseFloat(a)-parseFloat(b));
   const range=specs.length>1?specs[0]+' – '+specs.at(-1):specs[0];
   el.innerHTML='<div><img src="products/'+key+'.webp" alt=""><small>'+rows.length+' mã</small></div><h2>'+name+'</h2><p></p><footer><button>Xem model</button><button>'+(docs[0][1]<3?'Catalogue':'Tư liệu')+' ↗</button></footer>';
   el.querySelector('p').textContent=[...new Set(rows.map(p=>p.brand))].join(' / ')+(range?' · '+range:'');
   el.querySelectorAll('button').forEach((b,i)=>b.onclick=()=>detail(group,rows,i===1));
   grid.append(el);
  }
  byId('total').textContent=n+' mã sản phẩm · '+grid.childElementCount+' nhóm';
  if(!n){
   grid.innerHTML='<div id="solar-empty"><p>Không tìm thấy sản phẩm phù hợp.</p><button id="solar-reset">Xóa bộ lọc</button></div>';
   byId('reset').onclick=()=>{query.value=brand.value=type.value='';draw()};
  }
 }
 query.oninput=brand.onchange=type.onchange=draw;
 modal.onclick=e=>{if(e.target===modal)modal.close()};
 const drive=id=>'https://drive.google.com/file/d/'+files[id]+'/view';
 const dataSheets={
 hybrid:[['PowerX1 · 1 pha 3–12 kW','2-09'],['PowerX1 · 3 pha 15–30 kW','2-12']],
 aio:[['PowerInfi · 1 pha 3–8 kW','0-6'],['PowerInfi · 1 pha 10–12 kW và 3 pha 5–15 kW','0-7'],['PowerInfi · Pin 5 và 7 kWh','0-8']],
 low:[['PowerX1 · Pin dạng rack 5–20 kWh','2-10'],['PowerX1 · Pin xếp chồng 5–20 kWh','2-11']],
 high:[['PowerX1 · Pin 7–168 kWh','2-12'],['PowerX1 · Pin 5–120 kWh','2-13']]
 };
 function links(target,list){
  target.replaceChildren();target.classList.add('resource-list');
  for(const [img,label,format,id] of list){
   const link=document.createElement('a');
   link.href=typeof id==='number'?drive(id):'products/'+id+'.webp';
   link.target='_blank';link.rel='noopener';
   link.innerHTML='<img alt="" src="products/'+img+'.webp"><div>'+label+'<small>'+format+' ↗</small></div>';
   target.append(link);
  }
  if(!list.length)target.textContent='Chưa có tài liệu phù hợp. Hãy thử đổi bộ lọc.';
 }
 let mode=0;
 const controls=document.querySelectorAll('#products .modes button');
 function refresh(){
  grid.classList.remove('resource-list');
  if(!mode){draw();return}
  const list=[];
  for(const [key,name,desc,docs] of groups){
   if(type.value&&key!==type.value)continue;
   const entries=mode===2?(dataSheets[key]||[]):docs.filter(([,id])=>mode===1?id<3:id>3&&id!==75);
   for(const [label,id] of entries){
    if(!norm([name,desc,label,'Hiconics'].join(' ')).includes(norm(query.value)))continue;
    if(!list.some(x=>x[3]===id))list.push([key,label,mode===2?'Hiconics · Bảng thông số':'Hiconics · PDF',id]);
   }
  }
  links(grid,list);
  byId('total').textContent=list.length+' tài liệu · Hiconics';
 }
 controls.forEach((btn,i)=>btn.onclick=()=>{
  mode=i;controls.forEach(x=>x.classList.toggle('selected',x===btn));
  brand.hidden=!!mode;query.value=type.value=brand.value='';
  query.placeholder=mode?'Tìm tên tài liệu, dòng sản phẩm…':'Tìm tên sản phẩm, model, công suất…';
  refresh();
 });
 query.oninput=brand.onchange=type.onchange=refresh;
 function resources(id,sets){
  const section=document.getElementById(id),bar=document.createElement('div'),list=document.createElement('div');
  bar.className='modes';section.append(bar,list);
  for(const [label,rows] of Object.entries(sets)){
   const b=document.createElement('button');b.textContent=label;bar.append(b);
   b.onclick=()=>{for(const x of bar.children)x.classList.toggle('selected',x===b);links(list,rows)};
  }
  bar.firstChild.click();
 }
 resources('mkt',{
 'Hình ảnh':[['hybrid','PowerX1 SE · 3–6 kW','PNG',24],['hybrid','PowerX1 SE · 8–12 kW','PNG',27],['hybrid','PowerX1 PRO · 15–30 kW','PNG',38],['low','PowerPack RE · 5 kWh','PNG',50],['low','PowerPack GE · 16 kWh','PNG',55],['low','PowerPack GP · 16 kWh','PNG',60],['ev','EVC1.0 · 7–22 kW','PNG',70]],
 'Video':[['aio','Giới thiệu PowerInfi','MP4',20],['hybrid','Giới thiệu PowerX1','MP4',42]],
 'Ấn phẩm':[['aio','All-in-One RESS','PDF',22],['hybrid','PowerX1 Standalone ESS','PDF',45]]
 });
 resources('training',{
 'Bài giảng':[['aio','Giới thiệu PowerInfi All-in-One','PDF',18],['aio','Giới thiệu PowerInfi All-in-One','PPTX',19],['hybrid','Giới thiệu PowerX1 Standalone ESS','PDF',41]],
 'Video lắp đặt':[['aio','PowerInfi All-in-One','MP4',21],['hybrid','PowerX1 HV · 3 pha','MP4',43],['hybrid','PowerX1 LV · 1 pha','MP4',44]],
 'Hướng dẫn lắp đặt':groups.flatMap(([key,,,docs])=>docs.filter(([,id])=>id>3&&id<69).map(([label,id])=>[key,label,'PDF',id+1]))
 });
 const menu=[...document.querySelectorAll('.portal a')];
 function route(){
  const hash=location.hash.slice(1);
  const page=['products','mkt','training','warehouse'].includes(hash)?hash:'products';
  document.body.classList.add('portal-ready');
  document.body.classList.toggle('warehouse',page==='warehouse');
  for(const a of menu)if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
  modal.close();
  if(page==='warehouse')document.querySelector('.nav button.active').click();
  else{
   document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!==page));
   if(page==='products')refresh();
  }
  window.scrollTo(0,0);
 }
 window.addEventListener('hashchange',route);route();
})();
