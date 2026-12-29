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
   const im=new Image();im.src=new URL('./'+name+'.webp',import.meta.url);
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
 const pair=stack?(qty>=3?[55,58]:[58,59]):large?[53,54]:
  qty>=4||(!bat&&wp*count>=15000)?[52,55]:qty>=2?[54,53]:[53,54];
 const [logo,crest,house,app,qr,first,second,module,roof,inverter,battery]=await Promise.all([
  ...['brand','crest','house','app','qr',...pair].map(n=>image('solar/'+n)),
  image('module'),image('roof'),photo(inv),photo(bat)
 ]);
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),ink='#092b46',sky='#159bd3',blue='#007cad',muted='#476377',light='#e8f5fb',white='#fff';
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
 g.drawImage(logo,51,15,460,102);
 right('MAIN PARTNER OF',1294,57,22,muted,450,true);
 right('FC BARCELONA',1294,96,34,ink,450,true);
 g.save();g.translate(1325,15);g.scale(.55,.55);
 g.clip(new Path2D('M14 20 L19 10 Q44 18 67 4 Q94 22 123 4 Q145 18 171 10 L177 20 Q152 52 185 95 L177 104 Q180 160 122 173 L94 187 L66 173 Q9 160 13 104 L5 95 Q36 54 14 20Z'));
 g.drawImage(crest,0,0);g.restore();
 const dark='#062e50',ice='#b9e9ff',green='#007761';
 rect(0,135,W,350,dark);crop(house,627,135,861,350,.045);
 rect(627,135,435,350,gradient(627,0,1062,0,[0,dark],[1,'#062e5000']));
 text('ĐIỆN MẶT TRỜI    /    '+site.place.toUpperCase(),66,200,29,ice,true,800);
 text(fmt(kw)+' kWp',60,304,94,white,true,715);
 text(site.purpose+'   ·   Điện '+site.phase+' pha',66,365,33,white,true,700);
 text('Diện tích lắp đặt '+f(site.area)+' m²  /  '+f(site.roof)+' m² mái',66,422,29,ice,false,670);
 const hours=hourly(site.energy),peak=Math.max(...hours);
 round(58,528,854,403,32,gradient(0,528,0,931,[0,'#e4f5ff'],[.7,'#fff7df'],[1,'#fffdf6']),()=>{
  text('Sản lượng trong ngày',89,582,36,ink,true);
  right('MÔ PHỎNG',879,578,21,blue,210,true);
  const base=826,x=t=>111+748*t,y=t=>base-149*Math.sin(Math.PI*t);
  const sun=g.createRadialGradient(485,671,8,485,671,118);
  sun.addColorStop(0,'#ffdb65');sun.addColorStop(1,'#fff4bd00');dot(485,671,118,sun);
  g.beginPath();for(let i=0;i<=100;i++)g.lineTo(x(i/100),y(i/100));
  g.lineWidth=4;g.strokeStyle='#f49b22';g.setLineDash([8,8]);g.stroke();g.setLineDash([]);
  for(let i=0;i<12;i++){
   const h=hours[i+6]/(peak||1)*110;
   round(x(i/12)+5,base-h,52,h,9,gradient(0,base-h,0,base,[0,'#019bcc'],[1,'#aedfee']));
  }
  dot(485,677,34,'#ffffffae');dot(485,677,26,'#ffb416');
  center('11–13h  ·  '+f(peak,2)+' kWh mỗi giờ',485,633,26,ink,true,640);
  for(let i=0;i<=4;i++){
   if(i!==2)dot(x(i/4),y(i/4),7,'#f7a71b');
   center((6+3*i)+'h',x(i/4),860,24,muted,true,80);
  }
  center('Giả định '+fmt(site.sun)+' giờ nắng đỉnh/ngày  ·  Hiệu suất '+fmt(site.pr)+'%',485,906,25,muted,false,800);
 });
 text('Điện tạo ra',956,568,31,muted,true);
 text(f(site.energy)+' kWh/ngày',954,632,51,blue,true,470);
 text('≈ '+f(site.energy*30,1)+' kWh trong 30 ngày',956,678,27,ink,false,470);
 rect(956,707,465,2,'#deebf0');
 text('Nhu cầu sử dụng',956,759,31,muted,true);
 text(f(site.daily)+' kWh/ngày',954,819,48,ink,true,465);
 round(956,848,464,16,8,dark,()=>rect(956,848,464*site.day/100,16,'#ffbf42'));
 text('Ngày '+f(site.day,1)+'%',956,907,26,ink,true,225);
 right('Đêm '+f(100-site.day,1)+'%',1420,907,26,ink,225,true);
 text(manual?'Thiết bị đã chọn':'Thiết bị đề xuất',62,1004,38,ink,true);
 text('Công trình tham khảo',813,1004,36,ink,true,620);
 function device(y,pic,name,code){
  if(pic){
   const scale=Math.min(170/pic[3],129/pic[4]);
   g.drawImage(...pic,149-pic[3]*scale/2,y+65-pic[4]*scale/2,pic[3]*scale,pic[4]*scale);
  }else round(62,y+7,173,116,16,null,()=>crop(y===1030?module:roof,62,y+7,173,116));
  text(name,260,y+52,29,blue,true,525);text(code,260,y+98,31,ink,true,525);
 }
 device(1030,null,'Tấm quang điện',count+' tấm × '+fmt(wp)+' Wp');
 device(1163,inverter,inv?'Biến tần '+inv.brand+'  ·  '+fmt(inv.kw)+' kW':'Biến tần',inv?'1 × '+inv.model:'Cần khảo sát riêng');
 device(1296,battery,stored?'Lưu trữ  ·  '+f(site.battery)+' kWh':'Hòa lưới',bat?qty+' × '+bat.model:stored?'Cần chọn bộ pin phù hợp':'Không dùng pin lưu trữ');
 const wide=pair[0]===52||(!stored&&pair[0]===53);
 for(const [i,pic] of [first,second].entries()){
  const x=813+(wide?0:i*317),y=1034+(wide?195*i:0),w=wide?617:300,h=wide?182:380;
  round(x,y,w,h,19,null,()=>crop(pic,x,y,w,h,stored ? .42 : (i ? .21 : .025)));
 }
 round(58,1446,1372,118,22,light);
 text('Vận hành',85,1495,29,blue,true);
 text(site.backup?'Dự phòng':stored?'Có lưu trữ':'Hòa lưới',85,1535,24,muted);
 function arrow(x){
  g.beginPath();g.moveTo(x,1484);g.lineTo(x+41,1484);g.moveTo(x+30,1474);
  g.lineTo(x+41,1484);g.lineTo(x+30,1494);g.lineWidth=4;g.strokeStyle=blue;g.stroke();
 }
 text('Tấm pin',274,1494,28,ink,true,115);arrow(400);
 text('Biến tần',460,1494,28,ink,true,120);arrow(594);
 text('Tải điện',654,1494,28,ink,true,112);
 text(site.backup?'Pin dự phòng cấp điện cho tải ưu tiên khi mất lưới.':stored?'Điện dư sạc pin để dùng khi thiếu nắng.':'Điện lưới bù phần thiếu và cấp điện ban đêm.',803,1494,26,blue,true,600);
 text((site.clipped?'Mái giới hạn số tấm. ':'')+warning,274,1536,25,muted,false,1126);
 // Grid factor in kg CO2/kWh (1726/BĐKH-PTCBT). EPA equivalent combustion
 // 0.900 kg CO2/lb coal and 60 kg CO2 per urban tree-year.
 const kg=site.annualUse*.6592,aid=site.aid;
 const appUrl='https://ess-eu.hiconics.com/download/iEasy/';
 const links=[[appUrl,1875,220]];
 round(58,1590,1372,aid?141:173,22,'#e5f8f0');
 const impact=(x,value,label)=>{
  text(value,x,1648,38,green,true,305);text(label,x,1687,24,ink,false,312);
 };
 impact(84,f(site.annualUse,0)+' kWh','Điện lưới giảm mỗi năm');
 impact(433,f(kg/1000,2)+' tấn CO₂','Phát thải tránh được');
 impact(781,'≈ '+f(kg/1.984,0)+' kg','Than đốt tương đương');
 impact(1122,'≈ '+f(kg/60,0)+' cây','Hấp thụ trong 1 năm');
 center('Quy đổi ước tính theo điện tự dùng  ·  Lưới Việt Nam 0,6592 kg CO₂/kWh  ·  EPA: 1,984 kg CO₂/kg than, 60 kg CO₂/cây/năm',744,aid?1719:1736,21,green,false,1304);
 if(aid){
  text(aid.title,64,1776,27,blue,true,1060);
  right(aid.source+'  ›',1421,1776,23,blue,290,true);
  text(aid.detail,64,1814,25,ink,false,1358);text(aid.process,64,1850,24,muted,false,1358);
  links.push([aid.url,1740,123]);
 }else{
  text('Trước khi lắp đặt',65,1810,28,ink,true);
  text('Kiểm tra hướng mái, bóng che, công suất tải và điều kiện đấu nối tại công trình.',65,1850,26,muted);
 }
 rect(60,1874,1368,2,'#dce9ed');
 g.drawImage(app,67,1934,119,119);
 text('iEasy+',217,1952,45,ink,true);
 text('Theo dõi dòng điện, sản lượng và cảnh báo',218,2002,29,ink,false,705);
 text('trên điện thoại với thiết bị tương thích.',218,2043,29,muted,false,705);
 right('Tải iEasy+',1196,1967,32,blue,258,true);
 right('Quét hoặc chạm mã',1196,2008,24,muted,263);
 right('iOS  /  Android',1196,2043,23,muted,258);
 g.drawImage(qr,1223,1886);
 const url=URL.createObjectURL(documentPDF([encode()],links)),a=document.createElement('a');
 a.href=url;a.download='Midea-Energy-'+String(kw).replace('.','_')+'kWp.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
// Integrate a daylight half-sine over each hourly interval. The sum equals
// the calculator's daily kWh, based on local peak-sun hours or a user override.
export function hourly(energy){
 const cumulative=h=>.5*(1-Math.cos(Math.PI*Math.min(12,Math.max(0,h-6))/12));
 return Array.from({length:24},(_,i)=>energy*(cumulative(i+1)-cumulative(i)));
}
