// Render on-device so no customer inputs are sent to a PDF service.
const W=1488,H=2105;
export function pdf(...pages){return documentPDF(pages)}
function documentPDF(pages,source){
 const ops='q 595 0 0 842 0 0 cm /Im Do Q',parts=[],offsets=[0];
 let pos=0;
 function add(s){parts.push(s);pos+=s.length}
 function obj(id,s){offsets.push(pos);add(id+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+pages.length+' >>');
 pages.forEach((jpg,i)=>{
  const id=3+i*3;
  const link=source&&i===0?' /Annots ['+source.map(([url,y,h])=>
   '<< /Type /Annot /Subtype /Link /Rect [24 '+Math.floor((H-y-h)*842/H)+' 571 '+Math.ceil((H-y)*842/H)+'] /Border [0 0 0] /A << /S /URI /URI ('+url.replaceAll('(','%28').replaceAll(')','%29')+') >> >>').join(' ')+']':'';
  obj(id,'<< /Type /Page'+link+' /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');
  offsets.push(pos);add((id+1)+' 0 obj\n<< /Type /XObject /Subtype /Image /Width '+W+' /Height '+H+' /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');
  add(jpg);add('\nendstream\nendobj\n');
  obj(id+2,'<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
 });
 const start=pos;
 add('xref\n0 '+offsets.length+'\n0000000000 65535 f \n');
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size '+offsets.length+' /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:3});
export async function download({site,kit}){
 const {inv,bat,wp,count,qty,manual,warning}=kit;
 const cache=new Map();
 function image(name){
  if(!cache.has(name)){
   const im=new Image();im.src=new URL('./'+name+(name==='solar/partner'?'.jpeg':'.webp'),import.meta.url);
   cache.set(name,im.decode().then(()=>im));
  }
  return cache.get(name);
 }
 async function photo(part){
  const id=part?.g?.id;
  if(!Number.isInteger(id))return;
  // Match the library's five-column cutout sheets, without rasterizing the DOM.
  for(const [name,ids] of [['midea-cutouts',[118,129,130,131,132,133,135,136,137,138,139,140,141,142,143,144,145,146,190]],['equipment',[40,41,42]]]){
   const i=ids.indexOf(id);
   if(i>=0){
    const im=await image(name),s=im.width/5;
    return [im,i%5*s,Math.floor(i/5)*s,s,s];
   }
  }
  const im=await image('thumb/'+id);
  return [im,0,0,im.width,im.height];
 }

 // Photos document form factors only. Do not infer ratings from an installation.
 const stack=[132,9].includes(bat?.g.id),large=bat?.kwh>15;
 const pair=!site.battery?[53,54]:stack?(qty>=3?[55]:[58,59]):
  large?[53,54]:qty>=4?[52]:qty>=2?[54,53]:[53,54];
 const [logo,house,app,qr,photos,module,roof,inverter,battery]=await Promise.all([
  ...['partner','home3d','app','qr'].map(n=>image('solar/'+n)),
  Promise.all(pair.map(n=>image('solar/'+n))),
  image('module'),image('roof'),photo(inv),photo(bat)
 ]);
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),ink='#092b46',sky='#0095da',blue='#007bbd',muted='#416379',light='#edf8ff',white='#fff';
 const encode=()=>Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),s=>s.charCodeAt(0));
 const f=(n,d=2)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d});
 const kw=wp*count/1000,stored=!!site.battery;
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(t,x,y,size,color=ink,bold=false,width=1328,align='left'){
  g.fillStyle=color;g.textAlign=align;g.font=(bold?'bold ':'')+size+'px Arial, sans-serif';g.fillText(t,x,y,width);
 }
 function right(t,x,y,size,color,width,bold=false){text(t,x,y,size,color,bold,width,'right')}
 function crop(im,x,y,w,h,focus=.5){
  const scale=Math.max(w/im.width,h/im.height),sw=w/scale,sh=h/scale;
  g.drawImage(im,(im.width-sw)/2,(im.height-sh)*focus,sw,sh,x,y,w,h);
 }
 const center=(t,x,y,size,color,bold,w)=>text(t,x,y,size,color,bold,w,'center');
 function gradient(x,y,u,v,...stops){
  const a=g.createLinearGradient(x,y,u,v);
  stops.forEach(([at,color])=>a.addColorStop(at,color));return a;
 }
 function round(x,y,w,h,r,fill,draw){
  g.save();g.beginPath();g.roundRect(x,y,w,h,r);g.clip();
  if(fill)rect(x,y,w,h,fill);draw?.();g.restore();
 }
 function dot(x,y,r,color){g.beginPath();g.arc(x,y,r,0,Math.PI*2);g.fillStyle=color;g.fill()}
 rect(0,0,W,H,white);
 const own=site.own,grid=Math.max(0,site.daily-own);
 const share=site.daily>0?Math.min(100,100*own/site.daily):0;
 const ocean=gradient(0,0,865,340,[0,'#0069ac'],[.65,sky],[1,'#18b4e6']);
 rect(0,0,W,366,ocean);
 g.save();g.beginPath();g.rect(0,0,W,366);g.clip();
 for(let i=0;i<3;i++){
  g.beginPath();g.arc(968,547,410+i*68,0,Math.PI*2);g.strokeStyle='#ffffff30';g.lineWidth=2;g.stroke();
 }
 g.restore();
 text('ĐIỆN MẶT TRỜI   /   '+site.place.toUpperCase(),62,76,28,white,true,625);
 text(fmt(kw)+' kWp',57,171,78,white,true,605);
 text(site.purpose+'   ·   Điện '+site.phase+' pha',62,232,32,white,true,620);
 text('Diện tích lắp đặt '+f(site.area)+' m² trên '+f(site.roof)+' m² mái',62,286,28,white,false,615);
 round(714,33,716,300,12,'#f4faff',()=>{
  g.drawImage(house,714,33,451,300);
  rect(1140,33,30,300,gradient(1140,0,1170,0,[0,'#f4faff00'],[1,'#f4faff']));
  function label(x,y,cy,name,value,color){
   g.beginPath();g.moveTo(x,y);g.lineTo(x+36,cy);g.lineTo(1172,cy);
   g.lineWidth=3;g.strokeStyle=color;g.stroke();
   dot(x,y,10,white);dot(x,y,7,color);
   text(name,1190,cy-5,26,muted,false,224);
   text(value,1190,cy+31,30,ink,true,224);
  }
  label(958,101,90,'Tấm pin',fmt(kw)+' kWp',blue);
  label(993,198,184,'Biến tần',inv?fmt(inv.kw)+' kW':'Cần khảo sát',blue);
  label(984,285,278,'Pin lưu trữ',stored?f(site.battery)+' kWh':'Không dùng',stored?blue:muted);
 });
 function stat(x,title,value){
  text(title,x,424,28,muted,false,414);
  text(value,x,481,44,blue,true,416);
 }
 stat(62,'Sản lượng trong 30 ngày',f(site.energy*30,1)+' kWh');
 stat(549,'Đáp ứng nhu cầu điện',f(share,1)+'%');
 stat(1022,'Mua từ lưới trong 30 ngày',f(grid*30,1)+' kWh');
 for(const x of [506,979])rect(x,402,2,87,'#cde6f3');
 // Reflow the middle section only when the user has supplied a complete quote.
 const priced=!!kit.pay;
 g.save();
 if(priced)g.translate(0,-12);
 const hours=hourly(site.energy),peak=Math.max(...hours);
 round(58,527,850,priced?353:395,12,gradient(0,527,0,922,[0,'#e4f6ff'],[1,'#f7fcff']),()=>{
  text('Sản lượng theo giờ',88,581,36,ink,true);
  right('Mô phỏng một ngày',878,579,26,blue,325);
  const base=priced?794:826,x=t=>110+746*t,y=t=>base-(priced?125:151)*Math.sin(Math.PI*t);
  const sun=g.createRadialGradient(483,priced?669:675,12,483,priced?669:675,94);
  sun.addColorStop(0,'#ffe783');sun.addColorStop(1,'#fff5cc00');dot(483,priced?669:675,94,sun);
  g.beginPath();for(let i=0;i<=100;i++)g.lineTo(x(i/100),y(i/100));
  g.lineWidth=3;g.strokeStyle='#ec9c23';g.setLineDash([8,8]);g.stroke();g.setLineDash([]);
  dot(483,priced?669:675,30,'#ffffffbd');dot(483,priced?669:675,23,'#ffb21c');
  for(let i=0;i<12;i++){
   const h=hours[i+6]/(peak||1)*(priced?90:111);
   round(x(i/12)+5,base-h,52,h,4,gradient(0,base-111,0,base,[0,blue],[.55,sky],[1,'#73d3f8']));
  }
  center('11–13h  ·  '+f(peak,2)+' kWh mỗi giờ',483,622,26,ink,true,645);
  for(let i=0;i<=4;i++)center((6+3*i)+'h',x(i/4),base+31,26,muted,true,80);
  center(fmt(site.sun)+' giờ nắng đỉnh/ngày  ·  Hiệu suất hệ thống '+fmt(site.pr)+'%',483,priced?866:899,26,muted,false,799);
 });
 text('Điện dùng mỗi ngày',955,581,36,ink,true,475);
 const row=(name,n,y)=>{
  text(name,955,y,28,muted);right(f(n,2)+' kWh',1428,y,30,ink,210,true);
 };
 if(priced)g.translate(0,-12);
 row('Nhu cầu',site.daily,644);
 row('Hệ thống tạo ra',site.energy,701);
 if(priced)g.translate(0,-12);
 row('Điện tự dùng',own,758);
 row('Mua từ lưới',grid,815);
 if(priced)g.translate(0,-9);
 round(955,846,473,13,4,'#123e64',()=>rect(955,846,473*site.day/100,13,sky));
 text('Ngày '+f(site.day,1)+'%',955,899,26,blue,true,225);
 right('Đêm '+f(100-site.day,1)+'%',1428,899,26,ink,225,true);
 g.restore();g.save();
 if(priced)g.translate(0,-65);
 function heading(x,t){
  rect(x,959,7,34,sky);text(t,x+24,989,36,ink,true,585);
 }
 heading(60,manual?'Thiết bị đã chọn':'Thiết bị đề xuất');
 heading(813,'Công trình tham khảo');
 function device(y,pic,name,code){
  if(priced)y-=Math.round((y-1012)/142)*20;
  if(pic){
   round(62,y,173,priced?112:130,10,"#f4f8fb");
   const scale=Math.min(160/pic[3],(priced?108:122)/pic[4]);
   g.drawImage(...pic,149-pic[3]*scale/2,y+(priced?56:65)-pic[4]*scale/2,pic[3]*scale,pic[4]*scale);
  }else round(62,y+(priced?0:7),173,116,10,null,()=>crop(y===1012?module:roof,62,y+(priced?0:7),173,116));
  text(name,260,y+(priced?44:52),28,muted,false,525);text(code,260,y+(priced?87:98),30,ink,true,525);
 }
 device(1012,null,'Tấm quang điện',count+' tấm × '+fmt(wp)+' Wp');
 device(1154,inverter,inv?'Biến tần '+inv.brand+'  ·  '+fmt(inv.kw)+' kW':'Biến tần',inv?'1 × '+inv.model:'Cần khảo sát riêng');
 device(1296,battery,stored?'Lưu trữ  ·  '+f(site.battery)+' kWh':'Hòa lưới',bat?qty+' × '+bat.model:stored?'Cần chọn bộ pin phù hợp':'Không dùng pin lưu trữ');
 // Manually reviewed equipment bounds (fractions of the original frame).
 // Fit the entire selected area, never crop a photograph to fill a slot.
 const views=stored?{58:[.26,.13,.74,.77],59:[.11,.30,.56,.61]}:
  {53:[.105,.022,.423,.49],54:[.35,.12,.40,.47]};
 const frames=photos.map((pic,i)=>{
  const [x,y,w,h]=views[pair[i]]||[0,0,1,1];
  return [pic,x*pic.width,y*pic.height,w*pic.width,h*pic.height];
 });
 const aspect=frames.map(p=>p[3]/p[4]);
 const gap=18,frameHeight=priced?356:412,h=Math.min(frameHeight,(617-gap*(frames.length-1))/aspect.reduce((a,b)=>a+b));
 let left=813+(617-h*aspect.reduce((a,b)=>a+b)-gap*(frames.length-1))/2;
 frames.forEach((p,i)=>{
  const w=aspect[i]*h,y=1012+(frameHeight-h)/2;
  round(left,y,w,h,10,null,()=>g.drawImage(...p,left,y,w,h));
  left+=w+gap;
 });
 if(priced)g.translate(0,-56);
 round(58,1446,1372,118,12,light);
 text('Vận hành',85,1495,30,blue,true);
 text(site.backup?'Dự phòng':stored?'Có lưu trữ':'Hòa lưới',85,1535,26,muted);
 function arrow(x){
  g.beginPath();g.moveTo(x,1484);g.lineTo(x+41,1484);g.moveTo(x+30,1474);
  g.lineTo(x+41,1484);g.lineTo(x+30,1494);g.lineWidth=4;g.strokeStyle=blue;g.stroke();
 }
 text('Tấm pin',274,1494,30,ink,true,115);arrow(400);
 text('Biến tần',460,1494,30,ink,true,120);arrow(594);
 text('Tải điện',654,1494,30,ink,true,112);
 text(site.backup?'Pin dự phòng cấp điện cho tải ưu tiên khi mất lưới.':stored?'Điện dư sạc pin để dùng khi thiếu nắng.':'Điện lưới bù phần thiếu và cấp điện ban đêm.',803,1494,26,blue,true,600);
 const check=!inv?warning:site.backup?'Cần kiểm tra công suất khởi động và khả năng cấp điện của pin.':
  stored?'Cần kiểm tra điện áp, công suất sạc và khả năng kết nối pin với biến tần.':
  'Hệ thống ngừng cấp điện khi mất lưới.';
 text((site.clipped?'Mái giới hạn số tấm. ':'')+(inv&&!kit.enough?'Cần xác nhận hàng. ':'')+check,274,1536,26,muted,false,1126);
 g.restore();
 if(kit.pay){
  const {total,saving,duration,package:full}=kit.pay;
  const money=v=>Math.round(v).toLocaleString('vi-VN')+' đ';
  const amount=(x,label,value)=>{
   text(label,x,1487,26,muted,false,425);
   text(value,x,1529,34,blue,true,420);
  };
  amount(62,full?'Giá trọn gói':'Tổng giá thiết bị',money(total));
  amount(521,'Tiết kiệm mỗi tháng',money(saving));
  amount(976,'Hoàn vốn đơn giản ước tính',duration);
  text('Tính theo giá đã nhập và mức tiết kiệm hiện tại, chưa tính lãi vay, bảo trì và suy giảm sản lượng.',62,1566,24,muted,false,1360);
 }
 // Grid factor in kg CO2/kWh (1726/BĐKH-PTCBT). EPA equivalent combustion
 // 0.900 kg CO2/lb coal and 60 kg CO2 per urban tree-year.
 const kg=site.annualUse*.6592,aid=site.aid;
 const appUrl='https://ess-eu.hiconics.com/download/iEasy/';
 const links=[[appUrl,1895,206]];
 round(58,1585,1372,148,12,gradient(58,0,1430,0,[0,'#005b9e'],[1,'#007bbd']));
 for(const x of [411,762,1103])rect(x,1611,2,74,'#ffffff55');
 const impact=(x,value,label)=>{
  text(value,x,1640,36,white,true,305);text(label,x,1678,26,white,false,312);
 };
 impact(84,f(site.annualUse,0)+' kWh','Giảm điện lưới mỗi năm');
 impact(433,f(kg/1000,2)+' tấn CO₂','Phát thải tránh được');
 impact(781,'≈ '+f(kg/1.984,0)+' kg','Than đốt tương đương');
 impact(1122,'≈ '+f(kg/60,0)+' cây','Hấp thụ trong 1 năm');
 center('Quy đổi theo năm  ·  Lưới Việt Nam 0,6592 kg CO₂/kWh  ·  EPA: 1,984 kg CO₂/kg than, 60 kg CO₂/cây/năm',744,1716,24,white,false,1304);
 round(58,1754,1372,132,12,light);
 if(aid){
  text(aid.title,85,1792,30,blue,true,1060);
  right(aid.source+'  ›',1403,1792,26,blue,290,true);
  text(aid.detail,85,1830,26,ink,false,1314);text(aid.process,85,1868,26,muted,false,1314);
  links.push([aid.url,1754,132]);
 }else{
  text('Trước khi lắp đặt',65,1810,30,ink,true);
  text('Kiểm tra hướng mái, bóng che, công suất tải và điều kiện đấu nối tại công trình.',65,1850,26,muted);
 }

 // The original Midea / FC Barcelona lockup remains a single image.
 round(58,1908,376,177,10,null,()=>g.drawImage(logo,210,40,870,410,58,1908,376,177));
 g.drawImage(app,486,1941,106,106);
 text('Theo dõi với iEasy+',621,1958,34,ink,true,570);
 text('Xem sản lượng, điện dùng và cảnh báo.',621,2003,27,muted,false,580);
 text('Quét hoặc chạm mã để tải cho iOS và Android.',621,2050,26,blue,true,580);
 g.drawImage(qr,1223,1894);
 const url=URL.createObjectURL(documentPDF([encode()],links)),a=document.createElement('a');
 a.href=url;a.download='Midea-Energy-'+String(kw).replace('.','_')+'kWp.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
// Integrate a daylight half-sine over each hourly interval. The sum equals
// the calculator's daily kWh, based on local peak-sun hours or a user override.
export function hourly(energy){
 const cumulative=h=>.5*(1-Math.cos(Math.PI*Math.min(12,Math.max(0,h-6))/12));
 return Array.from({length:24},(_,i)=>energy*(cumulative(i+1)-cumulative(i)));
}
