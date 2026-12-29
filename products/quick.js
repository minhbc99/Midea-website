import {notice,support} from './support.js?v=37a';
import {choose,controls,capacity,bind,savePDF} from './kits.js?v=37a';
import {regions} from './regions.js?v=37a';
import {estimate,area,roofs,types} from './estimate.js?v=37a';
const fmt=(n,d=1)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d}),cash=n=>fmt(n,0)+' đ';
const btn=(a,t,c='')=>`<button type="button" data-q="${a}" class="${c}">${t}</button>`;
const norm=s=>s.toLowerCase().normalize('NFD').replace(/đ/g,'d').replace(/[^a-z0-9]/g,'');
const presets=[[.5,1,2,3,5,8],[3,5,10,20,30,50],[10,20,50,100,200,500]];
const labels=['Khu vực','Hóa đơn','Mái nhà','Tiêu thụ'];
const fresh=()=>({i:0,type:0,bill:0,kind:0,roof:60,night:50,phase:1});
function locations(q=''){
 const term=norm(q),item=([n],i)=>norm(n+(i===44?' hcm tphcm sai gon':i===0?' hn':'')).includes(term)?btn('i:'+i,n):'';
 if(q)return '<div class="qgrid">'+(regions.map(item).join('')||'Không tìm thấy địa danh.')+'</div>';
 return ['Bắc','Trung','Nam'].map((t,j)=>{
 const start=[0,25,44][j],list=regions.slice(start,[25,44,63][j]);
 return `<details><summary>Miền ${t} · ${list.length} tỉnh, thành</summary><div class="qgrid">${list.map((n,k)=>item(n,start+k)).join('')}</div></details>`}).join('');
}
export function report(x,r,kit){
 const range=(a,u)=>a.length?[...new Set(a.map(n=>fmt(n)))].join('–')+' '+u:'Cần khảo sát';
 const inv=kit?kit.inv?.kw:(x.phase===1?[3,4,5,6,8,10,12]:[5,6,8,10,12,15,20,25,30,40,50]).find(v=>v>=r.kw/1.15);
 const avg=(r.price[0]+r.price[1])/2||0;
 const mode=r.hybrid?'Hybrid + pin '+fmt(r.battery,2)+' kWh':'Hòa lưới, không pin';
 const warning=[r.clipped?'Mái giới hạn công suất.':'',!inv?'Cần chọn inverter riêng.':'',r.manual?'Cần dự toán riêng.':'',!r.savings?'Không có điện tự dùng.':''].filter(Boolean).join(' ');
 const rows=[
 ['Địa điểm',regions[x.i][0]+' · '+types[x.type]],
 ['Tiêu thụ mỗi tháng',fmt(r.month,0)+' kWh · '+cash(x.bill)],
 [roofs[x.kind],fmt(x.roof)+' m² · '+x.phase+' pha'],
 ['Ban ngày / ban đêm',(100-x.night)+'% / '+x.night+'%'],
 ['Công suất hệ thống',fmt(r.kw,2)+' kWp · '+r.count+' tấm × 650 Wp'],
 ['Diện tích dự kiến',fmt(r.kw*area[x.kind],2)+' m² tính cả khoảng trống'],
 ['Cấu hình',mode],
 ['Inverter tham khảo',inv?fmt(inv)+' kW · '+x.phase+' pha':'Cần chọn riêng'],
 ['Sản lượng dự kiến',fmt(r.generation*30,0)+' kWh/tháng'],
 ['Trước / sau mỗi năm',cash(x.bill*12)+' / '+cash((x.bill-r.savings)*12)],
 ['Mức đầu tư',range(r.price,'triệu đ')],
 ['Hoàn vốn',r.annual?range(r.payback,'năm'):'Không hoàn vốn'],
 ['Tiết kiệm năm đầu',cash(r.annual)],
 ['Lũy kế 25 năm',cash(r.growth(25))],
 ['Giảm phát thải mỗi năm',fmt(r.co2,2)+' tấn CO₂']];
 const notes=[warning,'Giờ nắng đỉnh '+fmt(x.sun,3)+' h/ngày, hiệu suất 80%, giá điện giả định tăng 5%/năm.',
 'Chưa trừ bảo trì, suy giảm, thay pin và lãi vay. Không tính doanh thu bán điện.',
 'Ước tính theo ngày trung bình. Hóa đơn thực tế có thể cao hơn dự tính.',
 'Cần khảo sát mái, tải và thiết bị trước khi chốt. Đây không phải báo giá.'].filter(Boolean);
 const years=Math.min(25,Math.max(12,Math.ceil((r.payback[1]||0)+2)));
 const curve=Array.from({length:years+1},(_,i)=>r.growth(i)/1e6);
 const site={own:r.offset/30,annualUse:r.offset*12,aid:support(regions[x.i][0],x.type===0),place:regions[x.i][0],sun:x.sun,pr:80,phase:x.phase,roof:x.roof,area:r.kw*area[x.kind],daily:r.daily,day:100-x.night,energy:r.generation,battery:r.battery,purpose:types[x.type]+' · '+roofs[x.kind],clipped:r.clipped};
 return {site,kit,rows,notes,curve,avg,top:Math.max(1,avg,...curve),headline:cash(r.savings)+'/tháng',percent:fmt(r.savings/x.bill*100,0)+'%'};
}
function chart({curve,avg,top}){
 const y=v=>128-111*v/top,n=curve.length-1;
 const grid=[0,.5,1].map(v=>`<path d="M40 ${y(top*v)}H350" stroke="#dbe6ea"/><text x="0" y="${y(top*v)+4}">${fmt(top*v,0)}</text>`).join('');
 const axis=curve.map((_,i)=>i===n||i%Math.ceil(n/4)===0&&i<n-1?`<text x="${40+i*310/n}" y="147" text-anchor="middle">${i}</text>`:'').join('');
 const cost=avg?`<path d="M40 ${y(avg)}H350" stroke="#e37c16" stroke-width="2" stroke-dasharray="6 3"/>`:'';
 return `<svg viewBox="0 0 360 156" width="100%" role="img" aria-label="Tiết kiệm lũy kế theo năm, triệu đồng">${grid}${axis}${cost}<polyline fill="none" stroke="#00877a" stroke-width="3" points="${curve.map((v,i)=>[40+310*i/n,y(v)].join(',')).join(' ')}"/></svg>`;
}
export function mount(root,ctx){
 root.innerHTML='<div class="qw"></div><div hidden id="qadv">'+btn('return','← Tính theo hóa đơn')+'<div id="qbody"></div></div>';
 const $=s=>root.querySelector(s),w=$('.qw'),adv=$('#qadv');
 let x=fresh(),step=0,data,edit={};
 bind(w,ctx,()=>data.kit,v=>{edit=v;draw()});
 function draw(){
 x.sun=regions[x.i][1];
 let r=estimate(x,edit); const choice=(k,v,t,s='')=>btn(k+':'+v,t+(s?'<span>'+s+'</span>':''),x[k]===v?'chosen':'');
 const progress=labels.map((t,i)=>btn('step:'+i,t,i<=step?'done':'')).join('');
 let body='';
 if(!step)body=`<h2>Nhà bạn ở tỉnh, thành nào?</h2><p>Tra theo 63 địa danh trước sáp nhập để ước tính số giờ nắng tại nơi lắp.</p>
 <input type="search" aria-label="Tìm tỉnh thành" id="qsearch" placeholder="Tìm tỉnh, thành…">
 <div id="qlist">${locations()}</div>`;
 if(step===1)body=`<h2>Mỗi tháng bạn trả bao nhiêu tiền điện?</h2><p>${regions[x.i][0]} · Chọn nhóm sử dụng điện</p>
 ${notice(support(regions[x.i][0],x.type===0))}
 <div class="qgrid">${types.map((t,i)=>choice('type',i,t,['Nhà ở, biệt thự','Quán, cửa hàng','Sản xuất'][i])).join('')}</div>
 <label>Hóa đơn trung bình (đồng/tháng)<input id="qbill" inputmode="numeric" placeholder="Nhập tiền điện" maxlength="15" value="${x.bill?fmt(x.bill):''}"></label>
 <div class="qgrid">${presets[x.type].map(m=>choice('bill',m*1e6,m<1?'500 nghìn':m+' triệu')).join('')}</div>`;
 if(step===2)body=`<h2>Bạn có mái loại nào?</h2><p>Chọn bề mặt dự kiến lắp tấm pin.</p>
 <div class="qgrid">${roofs.map((t,i)=>choice('kind',i,t,['Khung tiêu chuẩn','Thêm khung đỡ','Thêm khung đỡ'][i])).join('')}</div>
 <label for="qroof">Diện tích mái sử dụng được (m²)</label><div class="qrow">${btn('less','−')}<input type="number" id="qroof" min="1" max="100000" value="${x.roof||''}">${btn('more','+')}</div><p id="qcap"></p>`;
 if(step===3)body=`<h2>Bạn dùng điện nhiều vào lúc nào?</h2><p>Kéo thanh để điều chỉnh tỷ lệ điện dùng ban đêm.</p>
 <div class="qrow"><b id="qday"></b><b id="qnight"></b></div><input type="range" aria-label="Phần trăm điện ban đêm" id="qratio" min="0" max="100" value="${x.night}">
 <p class="qhint" id="qmode"></p><label>Điện đang sử dụng</label><div class="qgrid two">${[1,3].map(v=>choice('phase',v,v+' pha')).join('')}</div>`;
 if(step===4){
 const plan=choose(ctx,{phase:x.phase,count:r.count,wp:650,need:r.hybrid?(edit.manual?1:Math.max(1,Math.min(r.demand,2*r.kw,50))):0},edit);
 const {kit}=plan;kit.useBattery=r.hybrid;
 if(kit.bat)r=estimate(x,{...edit,battery:capacity(kit)});
 data=report(x,r,kit);
 if(kit.manual&&kit.inv)edit={...edit,model:kit.inv.model,pack:kit.bat?.model,qty:kit.qty};
 const {rows,notes}=data;
 const line=([k,v])=>`<div class="qline"><span>${k}</span><b>${v}</b></div>`;
 body=`<h2>${regions[x.i][0]} · ${types[x.type]}</h2><p>${cash(x.bill)}/tháng · ${roofs[x.kind]} ${x.roof} m² · ${x.phase} pha</p>
 <div class="qgrid two">${[4,10,6,11].map(i=>`<div class="qstat">${rows[i][0]}<b>${rows[i][1]}</b></div>`).join('')}</div>
 ${notice(data.site.aid)}${controls(ctx,plan,r.maxPanels)}${line(rows[9])}${line(rows[12])}<p>${notes.join(' ')}</p>
 <div class="qrow">${btn('pdf','↓ Tải PDF cấu hình','go') }${btn('analysis','Phân tích chi tiết')}</div><p id="qstatus" role="status"></p>
 <details id="qanalysis"><summary>Hoàn vốn & môi trường</summary>
 <p>Tiết kiệm lũy kế theo năm (triệu đồng). ${data.avg?'Đường cam là chi phí đầu tư trung bình.':''}</p>${chart(data)}
 ${line(rows[13])}${line(rows[14])}
 <p>Minh họa tương đương ${fmt(r.co2*1000/21,0)} cây hấp thụ CO₂ trong một năm, ${fmt(r.co2/.15,0)} chuyến bay khứ hồi Hà Nội – TP.HCM hoặc ${fmt(r.co2*1000/.12,0)} km xe máy.</p>
 <p>Giá trị carbon minh họa trong 25 năm khoảng ${cash(r.co2*25*70000)} với giả định 70.000 đ/tấn. Không cộng khoản này vào hoàn vốn.</p>
 <p>Quy đổi giả định 0,6592 tấn CO₂/MWh, 21 kg/cây/năm, 150 kg/chuyến và 0,12 kg/km.</p></details>
 <details><summary>Thông số hệ thống & cách tính</summary>${rows.slice(0,9).map(line).join('')}
 <p>Giá quy đổi ${cash(x.bill/r.month)}/kWh. Sản lượng bằng công suất × giờ nắng đỉnh × 80%. Chỉ tính phần điện tự dùng, tối đa 90% dung lượng pin và 90% điện dư mỗi ngày. Vốn đầu tư tham khảo theo kWp, điều chỉnh 2,82 triệu đồng/kWh chênh lệch so với 2 kWh/kWp khi có pin. Đơn giá và dữ liệu nắng tham khảo hungdmt.com.</p></details>
 <div class="qrow">${btn('back','← Chỉnh lại') }${btn('reset','Tính lại từ đầu')}</div>`;
 }
 w.innerHTML=`<div class="qhero"><small>☀　 MIDEA ENERGY　 /　 SOLAR</small>
 <h1>${step===4?data.headline:'Tính điện mặt trời theo hóa đơn của bạn'}</h1>
 <p>${step===4?'Tiết kiệm tối đa ước tính · giảm '+data.percent+' tiền điện':'Ước tính số tấm pin, chi phí và thời gian hoàn vốn. Tải PDF miễn phí.'}</p></div>
 <div class="qpanel"><div class="qsteps">${progress}</div>${body}
 ${step>0&&step<4?`<p role="status" id="qwarn"></p><div class="qrow">${btn('back','← Quay lại') }${btn('next',step===3?'Xem kết quả →':'Tiếp tục →','go')}</div>`:''}</div>
 <div class="qbottom">${btn('adv','Tính nâng cao & chat tư vấn Midea / Hiconics ↗')}</div>`;
 if(step===2||step===3)hint();
 }
 function hint(){
 const r=estimate(x);
 if(step===2)$('#qcap').textContent='Tối đa khoảng '+fmt(r.capacity)+' kWp · '+r.maxPanels+' tấm 650 Wp';
 if(step===3){
 $('#qday').textContent='☀ Ngày '+(100-x.night)+'%';$('#qnight').textContent='☾ Đêm '+x.night+'%';
 $('#qmode').textContent=r.hybrid?'Đề xuất Hybrid có pin lưu trữ để dùng điện mặt trời vào buổi tối.':'Đề xuất hòa lưới. Xét thêm pin khi dùng đêm từ 30%, hệ từ 5 kWp và còn dư điện mặt trời.';
 }
 }
 w.oninput=({target:t})=>{
 if(t.id==='qsearch')$('#qlist').innerHTML=locations(t.value);
 if(t.id==='qbill'){x.bill=Number(t.value.replace(/\D/g,'').slice(0,10));t.value=x.bill?fmt(x.bill):'';w.querySelectorAll('[data-q^="bill:"]').forEach(b=>b.classList.toggle('chosen',b.dataset.q==='bill:'+x.bill))}
 if(t.id==='qroof'){x.roof=Math.max(0,+t.value);hint()}
 if(t.id==='qratio'){x.night=+t.value;hint()}
 };
 root.addEventListener('solar-data',()=>{if(step===4)draw();$('#qbody').dispatchEvent(new Event('solar-data'))});
 root.addEventListener('click',async e=>{
 const a=e.target.closest('[data-q]')?.dataset.q;if(!a)return;
 const [k,val]=a.split(':'),v=Number(val);
 if(k==='analysis'){$('#qanalysis').open=true;$('#qanalysis').scrollIntoView({block:'start'});return}
 if(k==='pdf'){
 await savePDF({kit:data.kit,site:data.site},$('#qstatus'));return;
 }
 if(k==='adv'){
 const {mount:advanced}=await import('./calculator.js?v=37a');
 w.hidden=true;adv.hidden=false;
 if(!$('#sc-input'))advanced($('#qbody'),ctx);
 if(step>0&&x.bill>0&&x.roof>0&&x.roof<=1e5){
 const r=estimate(x,edit),f=$('#sc-input');
 f.reset();
 for(const [name,value] of Object.entries({region:x.i,client:x.type?'other':'home',entry:'bill',bill:x.bill,rate:x.bill/r.month,wp:650,sun:x.sun,area:.65*area[x.kind],target:r.kw,day:100-x.night,phase:x.phase,roof:x.roof,storage:r.hybrid?'night':'none',reserve:0,quote:0}))f.elements[name].value=value;
 f.dispatchEvent(new Event('input',{bubbles:true}));
 }
 adv.scrollIntoView();return;
 }
 if(k==='return'){adv.hidden=true;w.hidden=false;w.scrollIntoView();return}
 const prev=step;
 if(k==='step'){if(v>=step)return;step=v}
 if(step!==4||['reset','back','step'].includes(k))edit={};
 if(k==='reset'){x=fresh();step=0}
 if(k==='back')step--;
 if(k==='next'){
 if(step===1&&(!x.bill||!estimate({...x,roof:1e5}).count))return $('#qwarn').textContent='Hãy nhập hóa đơn đủ để tính ít nhất một tấm pin.';
 if(step===2&&(x.roof>1e5||x.roof<1||!estimate(x).count))return $('#qwarn').textContent='Nhập diện tích đủ cho ít nhất một tấm và không quá 100.000 m².';
 step++;
 }
 if(k==='less'||k==='more')x.roof=Math.min(1e5,Math.max(1,x.roof+(k==='more'?5:-5)));
 if(['i','bill','type','phase','kind'].includes(k))x[k]=v;
 if(k==='i')step=1;
 draw();if(step!==prev)w.scrollIntoView({block:'start'});
 });
 draw();
}
