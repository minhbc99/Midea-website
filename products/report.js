// One A4 page. Render locally with the device's Vietnamese fonts.
export function pdf(jpg){
 const ops='q 595 0 0 842 0 0 cm /Im Do Q';
 const parts=[],offsets=[0];let pos=0;
 function add(s){parts.push(s);pos+=s.length}
 function obj(id,s){offsets.push(pos);add(id+' 0 obj\n'+s+'\nendobj\n')}
 add('%PDF-1.4\n');
 obj(1,'<< /Type /Catalog /Pages 2 0 R >>');
 obj(2,'<< /Type /Pages /Kids [3 0 R] /Count 1 >>');
 obj(3,'<< /Type /Page /Parent 2 0 R /MediaBox [0 0 595 842] /Resources << /XObject << /Im 4 0 R >> >> /Contents 5 0 R >>');
 offsets.push(pos);add('4 0 obj\n<< /Type /XObject /Subtype /Image /Width 1488 /Height 2105 /ColorSpace /DeviceRGB /BitsPerComponent 8 /Filter /DCTDecode /Length '+jpg.length+' >>\nstream\n');
 add(jpg);add('\nendstream\nendobj\n');
 obj(5,'<< /Length '+ops.length+' >>\nstream\n'+ops+'\nendstream');
 const start=pos;
 add('xref\n0 6\n0000000000 65535 f \n');
 offsets.slice(1).forEach(n=>add(String(n).padStart(10,'0')+' 00000 n \n'));
 add('trailer\n<< /Size 6 /Root 1 0 R >>\nstartxref\n'+start+'\n%%EOF\n');
 return new Blob(parts,{type:'application/pdf'});
}
export function download({headline,rows,notes,percent,curve,avg,top}){
 const c=document.createElement('canvas');c.width=1488;c.height=2105;
 const g=c.getContext('2d'),navy='#102e45',green='#00796e',orange='#ffb547';
 function rect(x,y,w,h,color){g.fillStyle=color;g.fillRect(x,y,w,h)}
 function text(t,x,y,size,color=navy,bold=false,right=false,width=1330){
 g.fillStyle=color;g.textAlign=right?'right':'left';g.font=(bold?'bold ':'')+size+'px Arial, sans-serif';g.fillText(t,x,y,width);
 }
 rect(0,0,c.width,c.height,'white');rect(0,0,c.width,300,navy);
 text('MIDEA ENERGY    /    ĐIỆN MẶT TRỜI',80,79,31,orange,true);
 text(new Date().toLocaleDateString('vi-VN'),1408,79,29,'white',false,true);
 text(headline,80,177,77,'white',true);
 text('Tiết kiệm tối đa ước tính  ·  Giảm '+percent+' tiền điện',80,247,34,'white');
 rows.forEach(([k,v],i)=>{
 const y=368+i*63;
 if(i%2===0)rect(70,y-43,1348,63,'#eef6f7');
 text(k,95,y,30);text(v,1390,y,31,green,true,true,790);
 });
 text('Tiết kiệm lũy kế theo năm  (triệu đồng)',80,1350,35,navy,true);
 if(avg)text('Đầu tư trung bình  '+avg.toLocaleString('vi-VN')+' triệu đ',1408,1350,29,'#ad5400',true,true);
 const y=v=>1650-v/top*235,x=i=>200+i/(curve.length-1)*1180;
 for(const v of [0,.5,1]){rect(200,y(v*top),1180,2,'#dae5e8');text(Math.round(top*v),180,y(top*v)+10,25,navy,false,true,130)}
 if(avg)rect(200,y(avg),1180,5,orange);
 g.beginPath();curve.forEach((v,i)=>{g.lineTo(x(i),y(v));if(i%4===0||i===curve.length-1)text(i,x(i)-10,1690,24)});g.lineWidth=7;g.strokeStyle=green;g.stroke();
 notes.forEach((s,i)=>text(s,80,1760+48*i,29));
 text('mideaenergy.io.vn',80,2040,29,green,true);
 text('BÁO CÁO ƯỚC TÍNH     /     01',1408,2040,24,navy,true,true);
 const bytes=Uint8Array.from(atob(c.toDataURL('image/jpeg',.91).split(',')[1]),s=>s.charCodeAt(0));
 const url=URL.createObjectURL(pdf(bytes)),a=document.createElement('a');
 a.href=url;a.download='Midea-Energy-Solar.pdf';document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),60000);
}
