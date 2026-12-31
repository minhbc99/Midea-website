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
const productSheets=[
 ['midea-cutouts',4,[118,129,130,131,132,133,135,136,137,138,139,140,141,142,143,144,145,146,190]],
 ['equipment',5,[40,41,42,201,202,203,204,211,212,213,214,215,216,217,221,301,303,304,305,311,320]]
];
// These rows share the same illustration in the manufacturer's lineup.
const sharedPhoto={222:221,223:221,302:301,306:305,312:311,313:311,314:311,315:311};
function pic(g,lazy=true){
 for(const [sheet,rows,ids] of productSheets){
  const i=ids.indexOf(sharedPhoto[g.id]||g.id);
  if(i>=0)return '<span aria-hidden="true" class="unit-photo '+sheet+'" style="background-position:'+i%5*25+'% '+Math.floor(i/5)*100/(rows-1)+'%"></span>';
 }
 if(!g.brand&&g.images?.length)return '<img '+(lazy?'loading="lazy"':'')+' decoding="async" alt="" src="products/thumb/'+g.id+'.webp">';
 return svg(/Pin|BESS/.test(g.group)?'battery':'cube');
}
window.productArt=g=>pic(g,false);
function book(key){
 const i=[33,34,500,501,502,503,504,505,709,712].indexOf(key);
 const wide=key===706||key===800;
 if(!wide&&i<0)return svg('book');
 const pos=wide?'':' style="background-position:'+i%5*25+'% '+Math.floor(i/5)*100+'%"';
 return '<div class="shelf" aria-hidden="true"><div class="volume'+(wide?' landscape':'')+'"><div class="jacket"'+pos+'></div></div></div>';
}
document.addEventListener('error',e=>{
 const img=e.target;
 if(img instanceof HTMLImageElement&&img.closest('.p-img,.p-intro,.p-doc'))img.outerHTML=svg('cube');
},true);
let segment='home';
const segmentOf=g=>g.segment||'home';
const brandOf=g=>g.brand||'Hiconics';
const brandRank=g=>brandOf(g)==='Midea'?0:brandOf(g)==='Hiconics'?1:2;
const solarCabinets=new Map([
 [201,'Tích hợp Solar (module MPPT)'],
 [214,'Tích hợp Hybrid inverter 50 kW · Hỗ trợ Solar'],
 [217,'Tích hợp Hybrid inverter 80 kW · Hỗ trợ Solar']
]);
const cabinetNote=g=>g.group!=='Tủ BESS'?'':solarCabinets.get(g.id)||'Tủ lưu trữ độc lập (standalone)';
function cabinetLabel(g){
 const note=cabinetNote(g);
 return note?'<span class="cabinet-note'+(solarCabinets.has(g.id)?' with-solar':'')+'">'+note+'</span>':'';
}
// Artwork is keyed by the linked Drive file, so edited lists never inherit another image by position.
const marketingIds=`
19sCNsFPdwug6foUIehjOCWRNf32SDmwJ
1WmNZTnFkMN2s1iURWc2VqTXlT-1j_b9w
1QQS6T9oqNrLJRiEv5fVFcBQs_iqonFg8
1UQzK7VV1OpcA-KUyZ2dAgI3vfGcj7y_C
1V8cTIqkqsJ18P567Ew0ngecdaiLQyVX3
1MwckM_euyp7do34bIlWHeZSBH109FI69
1shefkF5ILIS27oDGy7JmVZc5qfdJb3LS
1BflsdtzidN8VNJ6SDKMNXSHc9CnWUnub
1mU6NRLkxswRjiU06VdDYRJvkdaUH0N0C
1mwE4sNGUYNzGFLzIHonIr6I8JXf6nEZU
1VgnHRbOSbTeqseTwvdLvSFeBGzsY6Pot
1GIIq-EELdKyx4faMmkRXska3tYGW7xS2
1-rZe3DskujVWoi_NRBvrY5dE2WDGXhsj
1-qwVWCjsINosbCy6JWhEKnXV64yTAA9R
1u9ZsdbZ-egGw0n0_ssiWJ2Cdk3dZ4Q53
14uHT37l8XA5v44n7-Yxv1DjX_ucquBt-
1XhHiaP-nJKx_lG8RMf_9__UAAVjcZvnu
1_YNwL2Kq7MW1DJbJKvKb9v_fvOg8pS7e
1KeOdaey8OHUnRJSxwhNQ35u0bz0mhubB
1AHWrGLyJXNQIWefbMciGBUzEGxQMJh4d
1lgmDmWKcsJej4pAkqDzTQx6UPpyhePJv
1OH3r1bzEbA8UDP9O2GCgAis9y9EfUuQd
11Os3FNSRdK0sPu0g2qows6FkFc0gH89l
1G0HNUBx9lII1xtE-PvSCKnBvBMBSLMer
179LZDd3UbsDiX6QY1AZBY5mi9RdbxGzp
1rVCsucIF7N-rTA14lsMz0-3BcGjqsOyX
12fRLUoZ-8cFM6DyReqLkJFpzOhZvujHU
14CbKjvIP2xNPe00JKXo80IxVs8ovxLN4
1OjcmXzbjJcSsKjqysaMWD8ntslYsoONi
1i6qOlODT9Q4Veb9W3NIJHSz4D8Rt6Fol
1386tJwnS00CKAvZNA8rbnZxYWB7qV6BD
1MH0tJf94RouWbK0mesdNiRDjEAcPEPmN
15baHxWfkMyrNfGi6QL8naWjjyTkBpTsR
1wmCw8PsDbmo0bXY4otWPCJX24uBk5Cmy
1o0lSpf2o7rEFenumvYnmhZFK7OtPrHSg
1MyD4IfDEZiFuMxF7pxx2PeVr4Z5cqAwd
1CEllvCAHPNgSVTV0Hjhu59s9MGYOvESP
1Mf7GjVTVSsuUUUoYwzPUHf1mm4fPV99Q
1YV2jFGR4XSgX1twgOC_NQLc5Brk0hb1c
1-gg3f_saNgVJylhYAlw5THX2OAixbq6g
1IUV7H5vFM5Fw363DMd-r3wVw9gm5M65N
1L982PQ8kWJAcA70Y0T0Ix4c3gWMnp-IC
1boaVDN-O9uZXgYLb90HtNB73GTBTfWT5
1EChIhxmN-DCZDFU_mO56HsSqpFI_15oJ
1KAcvYdhkPsXFaEcIXfYL7vKWDeMmjW1B
1MpoCD9fFm44BkSwxTskeGBsVrb-eT_MU
1N_dlXweQ0DgcZCoOjk16o9SELMQqILLv
1GsfCI0Q7z1XXMFIwyeNQE90SO5s9Hu0W
1KpXURl-ydkeVGMh62EPdHARdEVey88ep
1VAFIGvhJqKxZitoq8o17JgWtqGWCGNfs
1lbnbmEZo8z4hO-fu69aV1vyQ3bPVf0Cl
1qk1cNmNYyPUL1ojixtJ0ilzxvqgsGfEy
1E5l-QDSJy5fvi0zGOTI8Udgd5OZTgaDh
1aKnGk5U9L5SSsoWm2Eul3YDNhj5A-tI-
1KsS5uqpmwR6N9sw_ftCODV1n628HTiqu
10ISKylwnH8UUYW-hui1dNtlCIDB8m-F-
1OSberRp_Eu6BhW57EXmX3LhhwbT4pn-z
1Z8Y4O56dXKab6MlJQypsdIqAUZ8f4q2V
1ncZZxGWBL_v0RcF_MFoanwd3m6OuCW-v
1wt8jGnkMAVu00r-ERSI92hESWiG71-lW
1U76utg7LVKGk9PP_6al2Ka5r1S8pXVXk
1hUxwazUDO2GjYhWmaL_SBO5TasxFa4Be
1-0HGC5nLSLv7xpg92MfOSJ3m_2doGfz7
1BcjENYtHgP1ij8zda7pyVrBC41m1WTxp
1gxTNVPrYp5fe5WqvJM0lkVYFy6OBr8af
1gv2_eZxklFgPAlnSX0a4HJQGHfoG_xU9
1cRQNG-O2XKkcoXAqScZESJwa81KDX4UT
1FMpys-Fh0T1hERFmlocHkgPM1Iu22jUp
1NrkMykFAtUQzcs-LfcqbTa8oX7wqgsbg
1mfOP2faHP0eLqDPmrHoxH2KTtY_0jiGj
19_isnwwvNFGUME5ZnyUTHbhax64FpHq6
1OL7LQXKVO-lSftvTsjxPSfyNi3l0UtM1
1m8BsusLuP5jkbKLZAHmKjBv_CwdjCphS
1xzxJ7bLykkx3t63z-0dtdRqSHCFB0Ly-
1NWWT71xq2Ura4HTOSvKL81Uk959o1LCN
1hUrk-ekcEeSGXyw0j132TZO0VMjl5bbX
1Os_Fnz9yptoutLQyka-fcVbKJKp0Wfdl
1r1q1AjBAvIGQPxjGra-KnaHPdiLKJ4nO
13mWq3-NoPnChPpjlWY9wKdLKTxof5zes
1k5-TRcvMk0KLcm6RtJYh2qVb6r0xso1a
1wa0KVzIer97AgNrQmbXJXQgykSLTtlFx
1YWIoaeRq-FPTqMN-EGJ6PBfN2F0_MONq
1EjbDbE7TfWUKTdrrHvq9OZ9eEtdrEMbM
1erZarmEsJrmIElq1HjIkjckrG0Hl1PPH
1aYjF_r8_LCB_5xEWGvDvVMn_zqU2gSMJ
1EHMgv1TcP575e_bCym5BrPhi_tgFNtne
1SPyhxIdEeyWZ3TkdHKMo18G5cGgTsIee
1I9w7C3wNqc9x6ETayoM7rvkASOaRePGU
1TlrZm2uD60eVkvnIgdYcRE2L1Q3GHAeQ
1cRqDucOLDOrYylPAz_TG51nnc6td5ch9
1HRAJ1z9OguCiQYQ-V5xMfPWEOWY2xUGM
1VDZLdlynzTqhNKDbbkdFGGrd6t6XHYfY
1Cl55AQDnoSoHnuQBCV5LeedbFnFd-H9f
1WGno09tB-6keClK8PPEul3_9qsPD6VBy
1_fhHbpVuDGD5TOvCKTbTLhogPKqhWrkZ
1YvNwvwky_doPoO5CNOz8WJgIW4fKhyfr
`.trim().split(/\s+/);
function gallery(g){
 const photos=[...new Set(g.images)].map((id,i)=>{
  const idx=marketingIds.indexOf(id);
  const art=idx<0?svg('image'):'<span class="marketing-thumb" style="background-position:'+idx%12*100/11+'% '+Math.floor(idx/12)*100/7+'%"></span>';
  return '<a href="'+drive(id)+'" target="_blank" rel="noopener" aria-label="Mở ảnh gốc '+(i+1)+' của '+esc(brandOf(g)+' '+g.name)+' trên Drive">'+art+'Ảnh '+(i+1)+' ↗</a>';
 });
 const extra=photos.length-3;
 return '<article class="marketing-card"><small>'+esc(brandOf(g)+' · '+g.group)+'</small><h3>'+esc(g.name)+'</h3><div>'+esc(g.info)+'</div><div class="photo-list">'+photos.slice(0,3).join('')+'</div>'+
 (extra>0?'<details><summary>'+extra+' ảnh khác</summary><div class="photo-list">'+photos.slice(3).join('')+'</div></details>':'')+'</article>';
}
const stockKey=(b,m)=>[b,m].map(v=>String(v).trim().toUpperCase()).join('|');
const stockFor=g=>{
 const rows=new Map(P.map(p=>[stockKey(p.brand,p.model),p]));
 return g.models.map(m=>{const p=rows.get(stockKey(g.stockBrand||brandOf(g),m));return [m,p?st(p):null]});
};
const available=n=>Number.isFinite(n)&&n>0;
function badge(g){
 const rows=stockFor(g),exact=rows.find(([m])=>m.toLowerCase()===warehouseCode(q.value.trim()).toLowerCase());
 const total=(exact?[exact]:rows).reduce((a,[,n])=>a+(available(n)?n:0),0);
 return total?'<span class="qty">'+(exact?esc(exact[0])+' · ':'')+'Tồn kho: '+total+'</span>':'';
}
let currentGroup;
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
// Language comes from reviewed document labels, never from a model or filename.
const isVietnamese=([,title])=>title.split('·').some(part=>['tiengviet','vi','vn','vie'].includes(norm(part)));
function productDocs(g){
 return g.docs.filter(d=>d[0]!=='Catalogue'||isVietnamese(d))
  .sort((a,b)=>Number(isVietnamese(b))-Number(isVietnamese(a)));
}
function details(g){
 const docs=productDocs(g);
 currentGroup=g;
 const h=el('body'),files=data.files;
 h.innerHTML='<div class="p-intro">'+pic(g,false)+'<div><small>'+esc(g.brand||'Hiconics')+' · '+esc(g.group)+'</small><h2 id="p-name">'+esc(g.name)+'</h2>'+esc(g.info)+cabinetLabel(g)+'</div></div>'+
 (g.models.length?'<h3>Model</h3>'+stockFor(g).map(([m,n])=>'<div class="p-line"><code>'+esc(m)+'</code>'+(available(n)?'<b class="qty">Tồn kho: '+n+'</b>':'')+'</div>').join(''):'')+
 (g.specs.length?'<h3>Thông số kỹ thuật</h3>'+g.specs.map(([k,v])=>'<div class="p-line"><span>'+esc(k)+'</span><b>'+esc(v)+'</b></div>').join(''):'')+
 (docs.length?'<h3>Tài liệu trên Google Drive</h3>'+docs.map(([kind,title,id])=>'<div class="p-line"><span>'+esc(kind)+'</span>'+external(files[id][1],title)+'</div>').join(''):'<p>Chưa có tài liệu kỹ thuật khớp mã trong thư mục nguồn.</p>')+
 (g.images.length?'<h3>Ảnh gốc</h3>'+g.images.map((id,i)=>external(id,'Ảnh '+(i+1))).join('　'):'');
 if(!modal.open){modal.showModal();modal.scrollTop=0;}
}
function render(){
 if(!data||page==='warehouse'||page==='solar'||mode===-1)return;
 const isP=page==='products',isM=page==='mkt',all=isP&&!mode,kind=modes[page][mode],hasGroup=isP||(isM&&!mode);
 brand.hidden=!isP;
 const chips=el('groups');chips.hidden=!hasGroup;
 chips.innerHTML=(isP&&segment==='ci'?['','Tủ BESS','Container BESS','Trụ sạc',...(data.groups.some(g=>g.segment==='ci'&&g.group==='Inverter')?['Inverter']:[])]:['','Inverter','All-in-One','Pin lưu trữ','Trụ sạc','Phụ kiện']).map(k=>'<button data-group="'+k+'" aria-pressed="'+(filter===k)+'">'+(k||'Tất cả')+'</button>').join('');
 const query=searchParts(q.value),{ratings,match}=query;
 let matchedModels=0;
 let cards=[],used=new Set(),lastBrand;
 const doc=(name,tag,id,g,key)=>{if(!id||used.has(id))return;used.add(id);cards.push('<a class="p-doc'+(key?' catalogue-card':'')+'" href="'+drive(id)+'" target="_blank" rel="noopener">'+(key?book(key):g?pic(g):svg('file'))+'<div><b>'+esc(name)+'</b><span>'+esc(tag)+'</span></div>'+svg('arrow')+'</a>')};
 list=[];
 const knownCodes=new Set(data.groups.flatMap(g=>g.models));
 const groups=[...data.groups,...(all?localGroups():[])].sort((a,b)=>brandRank(a)-brandRank(b));
 for(let g of groups){
  const label=g.brand||'Hiconics';
  if(hasGroup&&filter&&g.group!==filter||isP&&segmentOf(g)!==segment||isP&&brand.selectedIndex&&label!==brand.value)continue;
  if(!query.brand(label))continue;
  if(ratings.length){
   // Do not advertise a warehouse-only alias under another brand's verified profile.
   const models=g.models.filter(m=>(g.id!=null||!knownCodes.has(m))&&matchesRating(m,g,ratings));
   if(!models.length)continue;
   g={...g,models};
  }
  const general=[label,g.name,g.info,g.group,cabinetNote(g),g.id===214?'ESSB 100':'',...g.models,...g.specs.flat()].join(' ');
  if(all&&match(general)){
   matchedModels+=g.models.length;
   const i=list.push(g)-1;
   cards.push('<button class="p-card"'+(lastBrand&&lastBrand!==label?' style="grid-column-start:1"':'')+' data-i="'+i+'"><div class="p-img"><small>'+esc(g.group)+'</small>'+pic(g,i>2)+'</div><div class="p-meta"><span>'+esc(label)+' · '+(g.models.length?g.models.length+' model':'Phụ kiện')+'</span><b>'+esc(g.name)+'</b>'+(ratings.length?'<strong class="hit-model">'+g.models.map(esc).join('<br>')+'</strong>':'')+esc(g.info)+cabinetLabel(g)+badge(g)+'<i>'+svg('arrow')+'</i></div></button>');
   lastBrand=label;
  }else if(isP&&!all){
   for(const [k,title,id] of productDocs(g))if(k===kind&&match(general+' '+title+' '+data.files[id][0]))doc(k==='Catalogue'?title:(id===7?'Hiconics · MH-BAT 5 kWh · HP / HPE':id===585?'Midea · MEBC2-B5H / B5H-AIO-G':g.name+' · '+g.info),k==='Catalogue'?'Catalogue · PDF':label+' · '+title,data.files[id][1],g,k==='Catalogue'?id:null);
  }else if(isM&&!mode&&g.images.length&&match(general))cards.push(gallery(g));
  else if(page==='training'&&mode===2&&match(general))for(const [,title,id] of g.docs)if(/lắp đặt|Hướng dẫn nhanh/.test(title))doc(g.name+' · '+g.info,title,data.files[id][1],g);
 }
 const more=isM?[[],[['Midea PowerNexus','MP4','v10'],['Midea OMNI X','MP4','v7'],['Chilwee · Nhà máy','Tiếng Việt · MP4','v5'],['CLOU · Nhà máy','Tiếng Việt · MP4','v6'],['PowerInfi','MP4','v0'],['PowerX1','MP4','v1']],[['Midea iEasyEnergy','EN · PDF',526],['All-in-One RESS','EN · PDF',12],['All-in-One RESS','FR · PDF',13],['PowerX1','EN · PDF',16],['Standalone RESS','EN · PDF',15],['Standalone RESS','FR · PDF',17]]]:page==='training'?[[['Hiconics PowerInfi G2 · 3–8 kW','Tiếng Việt · PPTX · 30 slide',805],['Midea PowerNexus','EN · PDF',590],['Midea OMNI X','EN · PDF',566],['PowerInfi','PDF',10],['PowerInfi','PPTX',11],['PowerX1','PDF',14],['HiEco','FR · PDF',36]],[['Midea PowerNexus','Bản rút gọn · MP4','v8'],['Midea PowerNexus','Bản đầy đủ · MP4','v9'],['PowerInfi All-in-One','MP4','v2'],['PowerX1 HV · 3 pha','MP4','v3'],['PowerX1 LV · 1 pha','MP4','v4']],[]]:null;
 if(more)for(const [name,t,id] of more[mode])if(query.brands.every(b=>norm(name).includes(b))&&(!ratings.length||ratings.every(([n,u])=>new RegExp('(^|[^0-9.,–-])'+String(n).replace('.','[.,]')+'\\s*'+u+'\\b','i').test(name+' '+t)))&&match(name+' '+t))doc(name,t,typeof id==='number'?data.files[id][1]:data.videos[+id.slice(1)]);
 el('count').textContent=all&&ratings.length?matchedModels+' model phù hợp · Tồn kho theo mã tìm được':cards.length+(isP&&mode===1?' catalogue tiếng Việt':all?' nhóm sản phẩm · Tồn theo nhóm, chọn thẻ để xem từng mã':isM&&!mode?' nhóm sản phẩm · Chọn ảnh để mở bản gốc trên Drive':' tài liệu');
 grid.innerHTML=cards.join('')||(isP&&mode===1&&!q.value&&!filter?'<div class="p-empty">Chưa có catalogue tiếng Việt cho lựa chọn này.</div>':'')||(isP&&mode===2&&brand.value==='Hiconics'&&!q.value?'<div class="p-empty">Chưa có datasheet rời của Hiconics. Anh/chị có thể xem thông số trong mục Catalogue.</div>':'')||(isP&&segment==='ci'&&brand.value==='KE Energy'&&!data.groups.some(g=>g.brand==='KE Energy')?'<div class="p-empty">KE Energy · Chưa có hồ sơ sản phẩm được xác minh.</div>':'')||'<div class="p-empty">Không có kết quả phù hợp. <button id="p-clear">Xóa bộ lọc</button></div>';
}
async function loadSection(id, name){
 const root=document.getElementById(id);
 if(root.dataset.started)return;
 root.dataset.started='1';root.textContent='Đang tải…';
 try{
  const style=document.createElement('link');
  style.rel='stylesheet';style.href='products/'+name+'.css?v=39a';document.head.append(style);
  const module=await import('./'+name+'.js?v=39a');
  root.replaceChildren();
  module.mount(root,{pic,stockFor,getData:()=>data,models:()=>P,openProfile:g=>{if(g)details(g)}});
 }catch(err){
  console.error(err);delete root.dataset.started;
  root.innerHTML='<p>Chưa tải được nội dung. <button>Thử lại</button></p>';
  root.querySelector('button').onclick=()=>loadSection(id,name);
 }
}
function header(){
 const titles={products:['Thư viện sản phẩm','Midea Energy','Hồ sơ kỹ thuật và tài liệu theo dòng sản phẩm'],mkt:['Tài nguyên MKT','Thư viện hình ảnh và video','Ảnh gốc, video và ấn phẩm truyền thông'],training:['Học điện mặt trời','Đào tạo kỹ thuật','Bài giảng và hướng dẫn lắp đặt']};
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
 el('hint').hidden=page!=='products';
 for(const node of [$('.search-box'),$('.p-cover'),$('.p-controls'),el('count'),grid])node.hidden=learning;
 if(learning)loadSection('learn-root','learn');
 el('tabs').innerHTML=(page==='training'?'<button data-mode="-1" aria-pressed="'+learning+'"><i>'+svg('book')+'</i>Cơ bản</button>':'')+modes[page].map((s,i)=>'<button data-mode="'+i+'" aria-pressed="'+(mode===i)+'"><i>'+svg(keys[page][i])+'</i>'+s+'</button>').join('');
 render();
}
function route(){
 previousMode=null;
 const next=location.hash.slice(1);
 page=['products','mkt','training','warehouse','solar'].includes(next)?next:'products';
 const kho=page==='warehouse';
 document.body.classList.toggle('warehouse',kho);
 for(const a of nav)if(a.hash==='#'+page)a.setAttribute('aria-current','page');else a.removeAttribute('aria-current');
 modal.close();
 if(kho){window.ensureWarehouse();$('.nav button.active').click()}
 else if(page==='solar'){document.querySelectorAll('.page').forEach(p=>p.classList.toggle('hidden',p.id!=='solar'));if($('#solar').dataset.started)$('#solar').dispatchEvent(new Event('solar-data'));else loadSection('solar','quick')}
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
el('tabs').onclick=e=>{const b=e.target.closest('button');if(b){if(previousMode!==null)q.value='';previousMode=null;mode=+b.dataset.mode;filter='';header()}};
el('groups').onclick=e=>{if(e.target.matches('button')){filter=e.target.dataset.group;render()}};
grid.onclick=e=>{const b=e.target.closest('[data-i]');if(b)details(list[b.dataset.i]);if(e.target.id==='p-clear'){mode=previousMode??mode;previousMode=null;filter=q.value='';brand.selectedIndex=0;header()}if(e.target.id==='p-retry')sync()};
modal.onclick=e=>{if(e.target===modal)modal.close()};
let previousMode=null;
q.oninput=()=>{
 if(page==='products'){
  const query=searchParts(q.value),{doc}=query;
  if(query.brands.length&&brand.value&&!query.brand(brand.value)){brand.selectedIndex=0;header()}
  if(doc){
   previousMode??=mode;mode=doc;filter='';header();return;
  }
  if(previousMode!==null){mode=previousMode;previousMode=null;header();return}
 }
 render();
};
 brand.onchange=()=>{filter='';header()};
 el('segments').onclick=e=>{
  const b=e.target.closest('[data-segment]');if(!b||segment===b.dataset.segment)return;
  previousMode=null;segment=b.dataset.segment;filter=q.value='';brand.selectedIndex=0;mode=0;header()
 };

window.addEventListener('warehouse-data',()=>{
 $('#solar').dispatchEvent(new Event('solar-data'));
 if(page==='products'){
  render();
  if(modal.open&&currentGroup)details(currentGroup);
 }
});
window.addEventListener('hashchange',route);
document.addEventListener('visibilitychange',sync);
setInterval(sync,60000);
route();sync();
})();
