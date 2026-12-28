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
  const link=source&&i===1?' /Annots [<< /Type /Annot /Subtype /Link /Rect [32 48 564 108] /Border [0 0 0] /A << /S /URI /URI ('+source.replaceAll('(','%28').replaceAll(')','%29')+') >> >>]':'';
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
 // Original photography on Pexels, resized for this report only:
 // urban 34880778, terrace 35018313, garden 36888583, module 13963757, roof 37083400.
 const [logo,urban,terrace,garden,module,roof,inverter,battery]=await Promise.all([
  ...['thumb/logo','urban','terrace','garden','module','roof'].map(image),photo(inv),photo(bat)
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
 function page(n,label){
  rect(0,0,W,H,white);
  g.drawImage(logo,78,36,204,204*logo.height/logo.width);
  rect(310,55,2,48,'#b8cfdc');text('ENERGY',338,92,37,ink,true);
  right(label,1408,88,27,muted,720,true);
  rect(80,1989,1328,2,'#d8e5ed');
  text('mideaenergy.io.vn',80,2054,28,blue,true);
  text('Ảnh minh họa  ·  Pexels và thư viện sản phẩm',470,2054,23,muted);
  right('0'+n+'   /   02',1408,2054,27,ink,180,true);
 }
 function line(x,y,width){rect(x,y,width,2,'#d8e5ed')}
 const date=new Date().toLocaleDateString('vi-VN',{timeZone:'Asia/Ho_Chi_Minh'});
 page(1,'PHƯƠNG ÁN SƠ BỘ     /     '+date);
 rect(0,149,W,762,ink);
 crop(urban,818,149,670,762,.47);
 text(site.place.toUpperCase(),80,252,32,'#7fdafa',true,675);
 text('Điện mặt trời',76,364,83,white,true,675);
 text('trên mái nhà',76,456,83,white,true,675);
 text(site.purpose,80,533,34,'#d0eaf9',false,660);
 rect(80,602,645,2,'#42657b');
 text(fmt(kw)+' kWp',78,733,85,white,true,685);
 text(count+' tấm × '+fmt(wp)+' Wp   /   Điện '+site.phase+' pha',80,823,34,'#d0eaf9',false,675);
 function metric(x,label,value){
  text(label,x,1006,30,muted,false,415);
  text(value,x,1076,48,ink,true,413);
 }
 metric(80,'Sản lượng một ngày',f(site.energy)+' kWh');
 metric(540,'Sản lượng 30 ngày',f(site.energy*30,1)+' kWh');
 metric(1000,'Pin lưu trữ',stored?f(site.battery)+' kWh':'Không dùng');
 line(80,1140,1328);
 text('Sản lượng điện mặt trời theo giờ',80,1235,50,ink,true,1060);
 right('kWh mỗi giờ',1408,1233,28,muted,260);
 const hours=hourly(site.energy),peak=Math.max(...hours);
 const step=Math.ceil(peak*10/4)/10||.1,base=1640,left=171,span=1210,dx=span/24;
 for(let i=0;i<=4;i++){
  const y=base-i*80;line(left,y,span);
  right(f(step*i,1),left-22,y+9,25,muted,85);
 }
 for(const [h,v] of hours.entries()){
  const height=320*v/(4*step);
  if(v>0)rect(left+h*dx+4,base-height,dx-8,height,h>=10&&h<14?blue:'#72cdef');
  if(h%3===0)text(h+'h',left+h*dx,1694,26,muted,false,75,'center');
 }
 text('24h',left+span,1694,26,muted,false,75,'center');
 rect(80,1746,1328,93,light);rect(80,1746,7,93,blue);
 const midday=hours.slice(10,14).reduce((a,b)=>a+b,0);
 text('Từ 10h đến 14h',113,1805,33,blue,true);
 text('Hệ thống dự kiến tạo ra '+f(midday)+' kWh trong 4 giờ này.',436,1805,31,ink,false,935);
 text('Cơ sở tính  ·  '+fmt(kw)+' kWp × '+fmt(site.sun)+' giờ nắng đỉnh × '+fmt(site.pr)+'% hiệu suất hệ thống.',80,1902,29,ink,false);
 text('Mô phỏng ngày điển hình từ 6h đến 18h. Thực tế thay đổi theo mùa, hướng mái, mây và bóng che.',80,1950,26,muted);
 const first=encode();
 page(2,'CẤU HÌNH    /    '+(manual?'TỰ CHỌN':'ĐỀ XUẤT'));
 const aid=site.aid,strip=aid?215:350;
 crop(terrace,80,167,422,strip,.53);
 crop(roof,514,167,459,strip,.54);
 crop(garden,985,167,423,strip,.58);
 g.save();g.translate(0,strip-350);
 text('Thiết bị và cách vận hành',78,631,60,ink,true,1110);
 right(fmt(kw)+' kWp',1408,628,37,blue,270,true);
 text(site.place+'   /   '+site.phase+' pha   /   Diện tích dự kiến '+f(site.area)+' m² trên '+f(site.roof)+' m² mái khả dụng',80,699,31,muted,false);
 function device(y,label,title,code,desc,pic){
  line(80,y,1328);
  if(pic===module)crop(module,80,y+34,315,210,.57);
  else if(pic){
   const scale=Math.min(305/pic[3],228/pic[4]);
   g.drawImage(...pic,237-pic[3]*scale/2,y+139-pic[4]*scale/2,pic[3]*scale,pic[4]*scale);
  }else crop(roof,80,y+34,315,210);
  text(label,453,y+58,27,blue,true,945);
  text(title,451,y+126,45,ink,true,950);
  text(code,453,y+182,32,ink,false,950);
  text(desc,453,y+233,28,muted,false,950);
 }
 device(759,'01    /    TẤM QUANG ĐIỆN',count+' tấm × '+fmt(wp)+' Wp','Tổng công suất trên mái '+fmt(kw)+' kWp','Tấm pin thu ánh sáng và tạo ra điện một chiều.',module);
 device(1035,'02    /    BIẾN TẦN',inv?inv.brand+' '+inv.g.name:'Cần chọn theo khảo sát',
  inv?'1 × '+inv.model+'   ·   '+fmt(inv.kw)+' kW':'Chưa xác định model phù hợp.',
  inv?'Chuyển điện một chiều thành điện xoay chiều '+site.phase+' pha.':'Xác nhận tải, số pha và giới hạn công suất.',inverter);
 device(1311,'03    /    '+(stored?'PIN LƯU TRỮ':'ĐIỆN LƯỚI'),
  bat?bat.brand+' '+bat.g.name:stored?'Cần chọn theo khảo sát':'Không dùng pin lưu trữ',
  bat?qty+' × '+bat.model+'   ·   '+f(site.battery)+' kWh danh định':stored?'Nhu cầu tham khảo '+f(site.battery)+' kWh':'Điện mặt trời cấp trực tiếp cho tải ban ngày.',
  site.backup?'Pin dành cho tải ưu tiên khi mất điện lưới.':stored?'Điện dư có thể sạc pin để dùng vào buổi tối.':'Điện lưới bù phần thiếu khi ít nắng và vào ban đêm.',battery);
 rect(80,1616,1328,192,ink);
 text('Mức dùng điện mỗi ngày',116,1687,30,'#bbe6fa');
 text(f(site.daily)+' kWh',116,1758,46,white,true,480);
 const share=site.day/100;
 text('Ban ngày  '+f(site.day,1)+'%',673,1691,29,white,true,330);
 right('Ban đêm  '+f(100-site.day,1)+'%',1360,1691,29,white,330,true);
 rect(673,1732,687,20,'#8197b3');rect(673,1732,687*share,20,'#57d9fc');
 text('Trước khi chốt cấu hình',80,1875,33,ink,true);
 text(site.clipped?'Diện tích mái giới hạn số tấm. Cần kiểm tra lại bố trí và bóng che.':'Cần kiểm tra hướng mái, bóng che, tải thực tế và điều kiện đấu nối.',80,1920,27,muted);
 text(warning,80,1960,27,muted,false,1328);
 g.restore();
 if(aid){
  rect(80,1838,1328,142,light);
  text(aid.title,100,1877,27,blue,true,1005);
  right(aid.source+'  ›',1388,1877,24,blue,275,true);
  text(aid.detail,100,1921,26,ink,false,1285);
  text(aid.process,100,1961,25,ink,false,1285);
 }
 const url=URL.createObjectURL(documentPDF([first,encode()],aid?.url)),a=document.createElement('a');
 a.href=url;a.download='Midea-Energy-'+String(kw).replace('.','_')+'kWp.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
// Integrate a daylight half-sine over each hourly interval. The sum equals
// the calculator's daily kWh, based on local peak-sun hours or a user override.
export function hourly(energy){
 const cumulative=h=>.5*(1-Math.cos(Math.PI*Math.min(12,Math.max(0,h-6))/12));
 return Array.from({length:24},(_,i)=>energy*(cumulative(i+1)-cumulative(i)));
}
