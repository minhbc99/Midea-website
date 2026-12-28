// Render on-device so no customer inputs are sent to a PDF service.
const W=1488,H=2105;
export function pdf(...pages){
 const ops='q 595 0 0 842 0 0 cm /Im Do Q',parts=[],offsets=[0];
 let pos=0;
 function add(s){parts.push(s);pos+=s.length}
 function obj(id,s){offsets.push(pos);add(id+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids ['+pages.map((_,i)=>(3+i*3)+' 0 R').join(' ')+'] /Count '+pages.length+' >>');
 pages.forEach((jpg,i)=>{
  const id=3+i*3;
  obj(id,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im '+(id+1)+' 0 R >> >> /Contents '+(id+2)+' 0 R >>');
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
export async function download({headline,rows,notes,percent,curve=[],avg,top,kit}){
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
 const [house,inverter,battery]=await Promise.all([image('home').catch(()=>null),photo(inv),photo(bat)]);
 const c=document.createElement('canvas');c.width=W;c.height=H;
 const g=c.getContext('2d'),navy='#0b3048',green='#00786e',teal='#57e2cb',orange='#ffc056',muted='#456479',pale='#eef6f9',white='#fff';
 const encode=()=>Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),s=>s.charCodeAt(0));
 function box(x,y,w,h,color,r=0){
  g.fillStyle=color;
  if(!r||!g.roundRect){g.fillRect(x,y,w,h);return}
  g.beginPath();g.roundRect(x,y,w,h,r);g.fill();
 }
 function text(t,x,y,size,color=navy,bold=false,width=1328,align='left'){
  g.fillStyle=color;g.textAlign=align;g.font=(bold?'bold ':'')+size+'px Arial, sans-serif';g.fillText(t,x,y,width);
 }
 function footer(n){
  box(80,1990,1328,2,'#d6e6ef');
  text('mideaenergy.io.vn',80,2050,29,green,true);
  text('PHƯƠNG ÁN SƠ BỘ      /      0'+n+'   –   02',1408,2050,25,muted,true,600,'right');
 }
 function head(){
  text('MIDEA ENERGY     /     ĐIỆN MẶT TRỜI',80,81,29,teal,true);
  text(new Date().toLocaleDateString('vi-VN'),1408,81,29,white,false,300,'right');
 }
 // Page 1. Payback is only shown when provided by the estimator.
 box(0,0,W,H,white);box(0,0,W,438,navy);
 if(house){
  const height=884*house.height/house.width;
  g.drawImage(house,604,438-height,884,height);
  const shade=g.createLinearGradient(610,0,1070,0);
  shade.addColorStop(0,navy);shade.addColorStop(1,'rgba(11,48,72,0)');
  box(604,0,884,438,shade);
 }
 head();
 text('Tiết kiệm điện ước tính',80,173,37,white);
 text(headline,80,270,78,white,true,795);
 text('Giảm khoảng '+percent+' tiền điện',80,352,37,orange,true,736);
 [12,10,11].forEach((i,j)=>{
  const x=80+j*450;
  box(x,478,428,156,j?pale:'#dcf7ef',24);
  text(rows[i][0],x+25,534,30,muted,false,378);
  text(rows[i][1],x+25,594,41,j?navy:green,true,378);
 });
 text('Nhu cầu và hiệu quả dự kiến',80,718,43,navy,true);
 [0,1,2,3,4,5,8,9,13,14].forEach((i,j)=>{
  const y=786+j*57;
  if(j%2===0)box(80,y-40,1328,57,pale);
  text(rows[i][0],104,y,30,muted,false,490);
  text(rows[i][1],1384,y,30,navy,true,750,'right');
 });
 if(curve.length>1){
  text('Tiết kiệm lũy kế theo năm  (triệu đồng)',80,1402,35,navy,true);
  if(avg)text('Vốn bình quân   '+fmt(avg)+' triệu đ',1408,1402,29,'#a45400',true,550,'right');
  const y=v=>1634-v/top*177,n=curve.length-1,x=i=>208+i/n*1160;
  for(const v of [0,.5,1]){
   box(208,y(v*top),1160,2,'#dae5e8');
   text(fmt(Math.round(top*v*10)/10),186,y(top*v)+9,25,muted,false,112,'right');
  }
  if(avg)box(208,y(avg),1160,5,orange);
  g.beginPath();
  curve.forEach((v,i)=>{
   g.lineTo(x(i),y(v));
   if(i===n||i%4===0&&i<n-1)text(i,x(i),1673,25,muted,false,60,'center');
  });
  g.lineWidth=7;g.strokeStyle=green;g.stroke();
 }else{
  const share=Math.min(100,Math.max(0,parseFloat(String(percent).replace(',','.'))||0));
  text('Tiền điện mỗi tháng so với hiện tại',80,1410,37,navy,true);
  ['Trước khi lắp','Sau khi lắp'].forEach((title,j)=>{
   const y=1460+100*j,p=j?100-share:100;
   text(title,80,y+38,31,muted);
   box(375,y,885,54,pale,12);
   if(p)box(375,y,885*p/100,54,j?green:navy,12);
   text(fmt(Math.round(p*10)/10)+'%',1408,y+38,31,navy,true,135,'right');
  });
 }
 text('Giả định và giới hạn',80,1741,33,green,true);
 function wrap(items,width,size){
  g.font=size+'px Arial, sans-serif';
  return items.filter(Boolean).flatMap(s=>{
   const lines=[''];
   for(const word of s.split(/\s+/)){
    const next=(lines.at(-1)+' '+word).trim();
    if(g.measureText(next).width>width)lines.push(word);else lines[lines.length-1]=next;
   }
   return lines;
  });
 }
 const lines=wrap(notes,1328,28),lineHeight=Math.min(36,Math.floor(221/lines.length));
 lines.forEach((s,i)=>text(s,80,1778+i*lineHeight,Math.min(lineHeight-4,28),muted));
 footer(1);
 const first=encode();
 // Page 2. Photos represent product families, quantities come from the selected configuration.
 box(0,0,W,H,white);box(0,0,W,315,navy);head();
 text('Thiết bị cho hệ thống '+fmt(count*wp/1000)+' kWp',80,187,61,white,true);
 text((manual?'Tự chọn':'Gợi ý tự động')+'    /    '+rows[6][1],80,258,34,orange,true);
 function panel(x,y,s){
  g.save();g.translate(x,y);g.scale(s,s);g.transform(1,0,-.23,1,0,0);
  box(-100,-88,240,176,'#90acbd',8);
  for(let i=0;i<6;i++)for(let j=0;j<4;j++)box(-94+38.5*i,-82+42*j,35,38,(i+j)%3?'#195178':'#246b98',3);
  g.restore();
 }
 function drawPhoto(pic,x,y,h){
  if(!pic)return;
  const w=pic[3],height=pic[4],k=h/Math.max(w,height);
  g.drawImage(...pic,x-w*k/2,y-height*k/2,w*k,height*k);
 }
 function card(y,label,title,subtitle,info,pic){
  box(80,y,1328,286,pale,28);box(100,y+20,300,246,white,20);
  if(pic==='panel')panel(231,y+143,.87);
  else if(pic){
   drawPhoto(pic,250,y+124,194);
   text('Ảnh dòng sản phẩm',250,y+249,22,muted,false,280,'center');
  }
  else text('—',250,y+165,70,muted,false,200,'center');
  text(label,442,y+59,28,green,true,930);
  text(title,442,y+122,45,navy,true,930);
  text(subtitle,442,y+184,36,navy,true,930);
  text(info,442,y+241,29,muted,false,930);
 }
 card(368,'01    /    TẤM QUANG ĐIỆN',count+' tấm × '+fmt(wp)+' Wp',fmt(count*wp/1000)+' kWp trên mái',rows[5][1]+'  ·  Hình minh họa','panel');
 const hasStorage=!!(bat||kit.useBattery||qty);
 const name=p=>p.brand+' '+p.g.name;
 card(678,'02    /    BIẾN TẦN',inv?name(inv):'Cần chọn theo khảo sát',inv?'1 × '+inv.model:rows[7][1],inv?fmt(inv.kw)+' kW  ·  '+inv.g.info:'Kiểm tra số pha, tải và dải điện áp đầu vào.',inverter);
 card(988,'03    /    PIN LƯU TRỮ',bat?name(bat):hasStorage?'Cần chọn theo khảo sát':'Không dùng pin lưu trữ',bat?qty+' × '+bat.model:rows[6][1],bat?fmt(qty*bat.kwh)+' kWh danh định  ·  '+fmt(bat.kwh)+' kWh mỗi mô-đun':hasStorage?'Kiểm tra công suất và dung lượng cần dùng.':'Lấy điện từ lưới khi nắng không đủ.',battery);
 text('Điện mặt trời được sử dụng thế nào?',80,1364,43,navy,true);
 const flow=hasStorage?['Tấm quang điện','Biến tần','Thiết bị điện','Sạc / xả pin']:['Tấm quang điện','Biến tần','Thiết bị điện'];
 const centers=hasStorage?[220,570,920,1270]:[280,744,1208];
 box(80,1402,1328,253,'#e6f7f4',25);
 flow.forEach((label,i)=>{
  const x=centers[i];
  if(i===0)panel(x-8,1507,.56);
  if(i===1){
   if(inverter)drawPhoto(inverter,x,1507,150);
   else text('DC / AC',x,1520,34,navy,true,200,'center');
  }
  if(i===2){
   box(x-50,1494,100,70,navy,4);
   g.beginPath();g.moveTo(x-75,1495);g.lineTo(x,1436);g.lineTo(x+75,1495);g.fill();
   box(x-11,1522,22,42,teal);
  }
  if(i===3){
   if(battery)drawPhoto(battery,x,1507,150);
   else{box(x-56,1470,112,74,green,6);box(x+56,1491,10,30,green)}
  }
  text(label,x,1621,29,navy,true,290,'center');
  if(i>0){
   const c=(x+centers[i-1])/2;
   if(i!==3)text('→',c,1523,59,green,true,88,'center');
   else{
    box(c-2,1435,3,182,'#bcded9');
    text('±',x-128,1520,46,green,true,72,'center');
   }
  }
 });
 text('Ban ngày, hệ thống ưu tiên cấp điện cho thiết bị đang hoạt động.',80,1715,32,navy);
 text(hasStorage?'Pin sạc và xả qua biến tần. Điện lưới bù phần còn thiếu.':'Khi trời tối, thiết bị dùng điện lưới. Hệ này không dự phòng khi mất điện.',80,1763,32,navy);
 text('Cần xác nhận trước khi lắp đặt',80,1836,33,green,true);
 const cautions=wrap([warning||'Đối chiếu tải thực tế, khả năng kết nối lưới và tính tương thích của thiết bị.'],1328,29);
 cautions.forEach((s,i)=>text(s,80,1879+i*38,29,muted));
 text('Số lượng theo dòng mã thiết bị, ảnh chỉ minh họa. Đây không phải báo giá.',80,1960,29,muted);
 footer(2);
 const url=URL.createObjectURL(pdf(first,encode())),a=document.createElement('a');
 a.href=url;a.download='Midea-Energy-Solar.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
