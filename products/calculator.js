import {choose,controls,capacity,bind,summary,savePDF} from './kits.js?v=32a';
import {size,parse} from './sizing.js?v=32a';
const fmt=(n,d=1)=>n.toLocaleString('vi-VN',{maximumFractionDigits:d}),money=n=>fmt(n,0)+' đ';
export function mount(root,ctx){
 const $=s=>root.querySelector(s);
 const number=(key,label,def,min,max,step='any')=>'<label>'+label+'<input required type="number" name="'+key+'" min="'+min+'" max="'+max+'" step="'+step+'" value="'+def+'"></label>';
 const select=(key,label,options)=>'<label>'+label+'<select name="'+key+'">'+Object.entries(options).map(([v,t])=>'<option value="'+v+'">'+t+'</option>').join('')+'</select></label>';
 root.innerHTML=`
 <div class="sc-top"><div><small>MIDEA ENERGY</small><h1>Tính Solar</h1></div><div class="sc-actions"><button id="sc-jump">Hỏi tư vấn</button><button id="sc-reset">Đặt lại ví dụ</button></div></div>
 <div class="sc-layout"><form id="sc-input" class="sc-box">
 <h2>Điện năng & mái nhà</h2><p>Điền số thực tế thay cho dữ liệu ví dụ. Kết quả tự cập nhật.</p>
 <div class="sc-fields">
 ${select('entry','Dữ liệu đầu vào',{energy:'Điện năng',bill:'Tiền điện'})}
 ${number('energy','kWh / tháng',900,1,1000000)}
 ${number('bill','Hóa đơn (đ / tháng)',2700000,1,1e10)}
 ${number('rate','Giá điện bình quân (đ/kWh)',3000,1,100000)}
 ${select('phase','Nguồn điện',{1:'1 pha',3:'3 pha'})}
 ${number('roof','Mái khả dụng (m²)',60,0,1e6)}
 ${number('day','Dùng ban ngày (%)',60,0,100)}
 </div>
 <h2>Nhu cầu sử dụng</h2><div class="sc-fields">
 ${select('storage','Mục tiêu',{none:'Giảm điện ban ngày',night:'Dùng pin ban đêm',backup:'Dự phòng mất điện'})}
 ${select('brand','Ưu tiên thiết bị',{both:'Tự chọn theo tồn kho',Midea:'Midea',Hiconics:'Hiconics'})}
 ${number('load','Tải ưu tiên (kW)',2,.01,10000)}
 ${number('hours','Thời gian dự phòng (giờ)',4,.1,168)}
 </div>
 <div id="sc-option">${number('reserve','Dung lượng pin tối thiểu (kWh, 0 = tự tính)',0,0,10000)}</div>
 <details id="sc-assumptions"><summary>Điều kiện mái & tấm pin</summary>
 ${number('target','Công suất PV mong muốn (kWp, 0 = tự tính)',0,0,1e5)}<div class="sc-fields">
 ${number('sun','Giờ nắng đỉnh/ngày',4,.1,12)}${number('pr','Hiệu suất hệ thống (%)',80,1,100)}
 ${number('wp','Tấm pin (Wp)',600,100,1000)}${number('area','Diện tích/tấm (m²)',2.8,.5,10)}
 </div><p>Giờ nắng đỉnh là số giờ nắng quy đổi về 1.000 W/m². Dùng số liệu tại mái, trừ lối đi, vùng che bóng và khoảng lùi. Có thể tham khảo <a target="_blank" rel="noopener" href="https://pvwatts.nlr.gov/">PVWatts ↗</a>.</p></details>
 <details open><summary>Chi phí & hoàn vốn</summary><div class="sc-fields">
 ${number('cost','Hệ PV (triệu đ/kWp)',0,0,1000)}${number('bcost','Pin (triệu đ/kWh)',0,0,1000)}
 </div>${number('quote','Hoặc tổng báo giá trọn gói (triệu đ)',0,0,1e9)}
 <p>Nhập giá đã gồm lắp đặt. Tổng báo giá được ưu tiên. Nhập 0 nếu chưa có.</p></details>
 </form>
 <div class="sc-right"><div id="sc-result" aria-live="polite"></div>
 <div class="sc-box sc-chat"><h2>Hỏi về cấu hình</h2><p>Trợ lý theo quy tắc · Xử lý ngay trên thiết bị</p>
 <div id="sc-log" role="log"></div>
 <div id="sc-tips"><button>Vì sao chọn hệ này?</button><button>So sánh hai hãng</button><button>Cần pin bao nhiêu?</button></div>
 <form id="sc-ask"><input aria-label="Nhắn trợ lý Solar" required maxlength="360" autocomplete="off" placeholder="Ví dụ 800 kWh, 1 pha, mái 45 m²…"><button>Gửi</button></form></div>
 <details class="sc-box"><summary>Phương pháp & giới hạn</summary>
 <p>Ước tính theo ngày trung bình của tháng 30 ngày. Sản lượng = kWp × giờ nắng đỉnh × hiệu suất. Mái giới hạn số tấm theo diện tích, chưa kiểm tra hình dạng và kết cấu. Tính điện tự dùng theo tổng năng lượng ngày và đêm, chưa mô phỏng phụ tải từng giờ.</p>
 <p>Với pin dùng đêm, giả định hiệu suất chu trình 90%. Dự phòng tính từ pin đầy, hiệu suất xả qua inverter 90%, không cộng lợi ích xả hằng đêm. Chưa tính điện cần để sạc lại sau sự cố. Không tính doanh thu điện dư. Hoàn vốn đơn giản = vốn đầu tư / tiền tiết kiệm năm, chưa tính lãi vay, bảo trì, thay pin hay suy giảm.</p>
 <p>Chọn sơ bộ theo tỷ lệ DC/AC 1,15 và tải dự phòng. Mô-đun tham chiếu Hiconics 5,12 kWh danh định, 5 kWh hữu dụng, 2,5 kW liên tục. Giới hạn công cụ là 4 mô-đun. Với Midea cần xác minh pin riêng.</p>
 <p>Trước khi chốt, kỹ sư cần kiểm tra Voc khi lạnh, dải MPPT, dòng chuỗi, EPS từng pha, dòng khởi động, tương thích BMS và điều kiện đấu nối. <a href="https://www.energy.gov/cmei/systems/homeowners-guide-solar" target="_blank" rel="noopener">Tham khảo DOE ↗</a></p></details>
 </div></div>`;
 const form=$('#sc-input'),f=form.elements,result=$('#sc-result'),log=$('#sc-log');
 let state,edit={};
 bind(result,ctx,()=>state.kit,v=>{edit=v;read()});
 result.addEventListener('click',e=>{if(e.target.id==='sc-pdf'&&state)savePDF(state.pdf,$('#sc-status'))});
 function toggle(k,show){f[k].disabled=!show;f[k].parentNode.hidden=!show}
 function read(){
  toggle('bill',f.entry.value==='bill');toggle('energy',f.entry.value==='energy');
  for(const k of ['load','hours'])toggle(k,f.storage.value==='backup');
  toggle('reserve',f.storage.value==='night');toggle('bcost',f.storage.value!=='none');
  const inputs=[...form.querySelectorAll('input,select')].filter(x=>!x.disabled);
  const bad=inputs.find(x=>!x.validity.valid);
  if(bad){state=null;result.textContent='Kiểm tra '+bad.parentNode.firstChild.textContent+' ('+bad.min+' – '+bad.max+').';return}
  const v=Object.fromEntries(inputs.map(x=>[x.name,x.type==='number'?x.valueAsNumber:x.value])),r=size(v);
  if(edit.manual&&r.max){
   r.count=Math.min(edit.count,r.max);r.kw=r.count*v.wp/1000;
   r.gen=r.kw*v.sun*v.pr/100;r.used=Math.min(r.day,r.gen);r.target=r.kw;r.required=r.count;
  }
  const options={phase:v.phase,count:r.count,wp:v.wp,brand:v.brand,need:r.modules?Math.max(r.need/.88,v.reserve||0,.01):0,backup:r.backup,load:r.backup?v.load:0};
  const plan=choose(ctx,options,edit),kit=plan.kit;kit.useBattery=!!r.modules;
  if(kit.manual&&kit.inv)edit={...edit,model:kit.inv.model,pack:kit.bat?.model,qty:kit.qty};
  r.ac=Math.max(r.kw/1.15,options.load);
  const kwh=capacity(kit)||r.modules*5.12;
  r.stored=r.shift?Math.min(r.night,kwh*.88,(r.gen-r.used)*.9):0;
  r.saving=Math.min(r.daily,r.used+r.stored)*30*v.rate;
  r.cost=v.quote||(v.cost&&(!kwh||v.bcost)?r.kw*v.cost+kwh*v.bcost:0);
  r.years=r.saving?r.cost*1e6/(12*r.saving):0;
  const halt=!r.count?'Mái không đủ cho một tấm hoặc chưa có nhu cầu điện ban ngày.':!kit.inv?kit.warning:'';
  const warn=[r.count<r.required?'Mái chỉ đủ '+r.count+' / '+r.required+' tấm theo mục tiêu.':'',!edit.manual&&v.target>0?'Đang dùng mục tiêu '+fmt(v.target,3)+' kWp. Nhập 0 trong điều kiện mái để tự tính.':'',r.shift&&r.stored+.01<r.night?'PV chưa đủ sạc cho toàn bộ điện dùng đêm.':'',r.shift&&v.reserve>0&&v.reserve>r.need/.9?'Dung lượng tối thiểu yêu cầu cao hơn mức dùng đêm ước tính.':''].filter(Boolean).join(' ');
  const battery=kwh?'Dung lượng danh định '+fmt(kwh,2)+' kWh.':'Không tính pin lưu trữ.';
  const other=v.brand==='both'&&kit.inv?choose(ctx,{...options,brand:kit.inv.brand==='Midea'?'Hiconics':'Midea'}).kit:null;
  const alt=other?.inv?'Phương án so sánh: '+summary(other)+(other.enough?' · Đủ hàng':' · Kiểm tra tồn kho'):'';
  const proposal=halt||[summary(kit),kit.warning,alt].filter(Boolean).join('\n');
  const kpi=(a,b)=>'<div><small>'+a+'</small><b>'+b+'</b></div>';
  const finance=!!r.cost,price=finance?fmt(r.cost,2)+' triệu đ':'Cần báo giá',years=finance&&r.years?fmt(r.years,2)+' năm':'Chưa tính';
  const bill=r.daily*30*v.rate,percent=fmt(r.saving/bill*100,1)+'%';
  const purpose=r.backup?'Dự phòng '+fmt(v.load,2)+' kW × '+fmt(v.hours,2)+' giờ':r.shift?'Dùng điện ban đêm':'Dùng điện ban ngày';
  const rows=[
   ['Mục tiêu',purpose],['Điện tiêu thụ mỗi tháng',fmt(r.daily*30,1)+' kWh'],['Mái khả dụng',fmt(v.roof)+' m² · '+v.phase+' pha'],
   ['Ban ngày / ban đêm',fmt(v.day)+'% / '+fmt(100-v.day)+'%'],['Công suất hệ thống',fmt(r.kw,3)+' kWp · '+r.count+' tấm × '+v.wp+' Wp'],
   ['Diện tích dự kiến',fmt(r.count*v.area,2)+' m²'],['Cấu hình',kwh?'Hybrid + pin '+fmt(kwh,2)+' kWh':'Không pin'],['Inverter',kit.inv?.model||'Cần chọn riêng'],
   ['Sản lượng dự kiến',fmt(r.gen*30)+' kWh/tháng'],['Hóa đơn trước / sau',money(bill)+' / '+money(Math.max(0,bill-r.saving))],
   ['Mức đầu tư',price],['Hoàn vốn đơn giản',years],['Tiết kiệm năm đầu',money(r.saving*12)],['Điện tự dùng',fmt((r.used+r.stored)*30)+' kWh/tháng'],['Đơn giá bình quân',money(v.rate)+'/kWh']];
  const notes=[warn,'Giờ nắng đỉnh '+v.sun+' h/ngày · Hiệu suất '+v.pr+'% · Tính theo tháng 30 ngày, không bán điện dư.',
   r.backup?'Pin dành cho dự phòng, chưa tính vào mức tiết kiệm hằng ngày.':r.shift?'Điện dùng đêm giới hạn ở 88% dung lượng pin và 90% điện dư.':'Chỉ tính điện dùng trực tiếp.',
   'Vốn theo dữ liệu nhập. Chưa tính suy giảm, bảo trì, thay pin và lãi vay.',
   'Đây là ước tính sơ bộ. Cần khảo sát mái, tải và xác nhận cấu hình trước khi lắp.'];
  state={r,v,proposal,warn,battery,halt,kit,pdf:{kit,rows,notes,headline:money(r.saving)+'/tháng',percent,curve:[],avg:0,top:1}};
  result.innerHTML=`<div class="sc-banner"><small>HỆ PV ĐỀ XUẤT SƠ BỘ</small><strong>${fmt(r.kw,3)} kWp</strong><div>${r.count} tấm × ${v.wp} Wp · ${fmt(r.count*v.area)} m² · ${v.phase} pha</div></div>
  <div class="sc-box"><div class="sc-kpis">
  ${kpi('Sản lượng / tháng',fmt(r.gen*30,0)+' kWh')}${kpi('Điện tự dùng / tháng',fmt((r.used+r.stored)*30,0)+' kWh')}
  ${kpi('Tiết kiệm / tháng',money(r.saving))}${kpi('Giảm điện mua',fmt((r.used+r.stored)/r.daily*100)+'%')}
  ${kpi('Đầu tư',finance?fmt(r.cost,2)+' triệu đ':'Cần báo giá')}${kpi('Hoàn vốn đơn giản',finance&&r.years?fmt(r.years,2)+' năm':'Chưa tính')}
  </div>${warn?'<p class="sc-warn">'+warn+'</p>':''}
  ${r.count?controls(ctx,plan,r.max,false):'<p>'+halt+'</p>'}
  ${alt?'<p>'+alt+'</p>':''}
  <p>${purpose} · ${battery}</p>
  ${r.count?'<button type="button" class="sc-pdf" id="sc-pdf">↓ Tải báo cáo PDF</button><p role="status" id="sc-status"></p>':''}
  <p>Ước tính theo dữ liệu đã nhập. Cần khảo sát tải, mái và kiểm tra kỹ thuật trước khi lắp đặt.</p></div>`;
 }
 function say(text,user=false){
  const p=document.createElement('div');p.className=user?'sc-user':'sc-bot';p.textContent=text;log.append(p);log.scrollTop=log.scrollHeight;
 }
 const greet=()=>say('Nhập nhu cầu để thay số liệu ví dụ, chẳng hạn “900 kWh/tháng, 3 pha, mái 60 m², ban ngày 60%, dự phòng 2 kW trong 4 giờ”. Các ô chưa nhắc tới sẽ giữ nguyên.');
 function chat(msg){
  say(msg,true);
  const {s,p}=parse(msg);
  if(/so sanh|ca hai/.test(s))p.brand='both';
  if(/(?:ngan sach|toi da|co tam|co khoang)\s*\d+(?:\.\d+)?\s*(trieu|tr\b)/.test(s)){delete p.bill;if(!p.energy)delete p.entry;return say('Ngân sách khác với tiền điện. Hãy nhập kWh/tháng, số pha và diện tích mái trước. Khi có báo giá trọn gói, em sẽ tính hoàn vốn.')}
  const fields=Object.entries(p);
  for(const [k,value] of fields){
   const x=f[k];
   if(x.type==='number'&&(+value<+x.min||+value>+x.max))return say('Vui lòng kiểm tra '+x.parentNode.firstChild.textContent+' trong khoảng '+x.min+' đến '+x.max+'. Các ô vẫn giữ nguyên.');
  }
  for(const [k,value] of fields)f[k].value=value;
  if(p.target!==undefined||p.wp!==undefined)$('#sc-assumptions').open=true;
  if(fields.length)edit={};read();if(!state)return say(result.textContent);
  const {r,v,proposal,warn,battery,halt}=state;
  const response=[];
  if(fields.length)response.push('Đang tính với '+fmt(r.daily*30)+' kWh/tháng, giá '+money(v.rate)+'/kWh, '+v.phase+' pha, mái '+v.roof+' m², ban ngày '+v.day+'%'+(r.backup?', dự phòng '+v.load+' kW × '+v.hours+' giờ':'')+'.');
  if(/hoan von|bao gia|chi phi|tiet kiem|tong von/.test(s))response.push('Tiết kiệm khoảng '+money(r.saving)+'/tháng. '+(r.years&&!halt?'Hoàn vốn đơn giản '+fmt(r.years,2)+' năm.':'Điền tổng báo giá để ước tính hoàn vốn sau khi có cấu hình phù hợp.'));
  if(r.backup&&p.storage==='backup'&&(p.load===undefined||p.hours===undefined))response.push('Đang dùng giá trị trên biểu mẫu. Hãy xác nhận tải và thời gian, ví dụ “dự phòng 2 kW trong 4 giờ”.');
  if(/pin|luu tru|du phong/.test(s)&&!halt)response.push(!r.modules?'Muốn dùng điện ban đêm hay dự phòng mất điện? Nếu dự phòng, cho biết tải kW và số giờ.':'Cần '+fmt(r.need,2)+' kWh AC. '+battery);
  if(fields.length||/vi sao|tai sao|tu van|chon|cau hinh|inverter|bao nhieu tam|de xuat|mai|cong suat/.test(s)){
   response.push('Mục tiêu '+fmt(r.target,2)+' kWp theo '+v.sun+' giờ nắng đỉnh và hiệu suất '+v.pr+'%. '+r.count+' tấm × '+v.wp+' Wp = '+fmt(r.kw,3)+' kWp. '+warn);
   if(!halt)response.push('Ngưỡng chọn inverter khoảng '+fmt(r.ac,2)+' kW theo tỷ lệ DC/AC 1,15 và tải dự phòng.');
   response.push(proposal);
  }
  if(r.shift&&p.reserve!==undefined&&!halt)response.push('Đã tính pin theo cả mức dùng đêm và dung lượng tối thiểu '+p.reserve+' kWh. Số lượng được làm tròn lên theo mô-đun.');
  say(response.join('\n')||'Em có thể tính theo kWh/tháng hoặc tiền điện, số pha, m² mái, % dùng ban ngày và thời gian dự phòng. Ví dụ “2 triệu, 1 pha, mái 40 m², không pin”.');
 }
 form.oninput=e=>{if(!['cost','bcost','quote'].includes(e.target.name))edit={};read()};form.onsubmit=e=>e.preventDefault();
 $('#sc-ask').onsubmit=e=>{e.preventDefault();const x=e.target.querySelector('input');if(x.value.trim())chat(x.value.trim());x.value=''};
 $('#sc-tips').onclick=e=>{if(e.target.matches('button'))chat(e.target.textContent)};
 $('#sc-jump').onclick=()=>{$('.sc-chat').scrollIntoView({block:'center'});$('#sc-ask input').focus({preventScroll:true})};
 $('#sc-reset').onclick=()=>{form.reset();edit={};log.replaceChildren();greet();read()};
 root.addEventListener('solar-data',read);
 greet();read();
}
