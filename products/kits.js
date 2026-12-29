// Only list catalogue families with identifiable AC ratings. Pairings are
// preliminary shortlists, not an approval of BMS, strings or backup loads.
const families=[
 // inverter, phases, battery, model, nominal kWh, max packs considered
 [130,1,140,'MEB2-B5L-RA',5.1,4],[131,1,140,'MEB2-B5L-RA',5.1,4],
 [144,3,140,'MEB2-B5L-RA',5.1,4],
 [18,1,19,'MH-BAT5.0-LRA',5.1,4],[13,1,19,'MH-BAT5.0-LRA',5.1,4],[17,3,19,'MH-BAT5.0-LRA',5.1,4],
 [1,1,9,'MH-BAT5.0-HPE-G',5.12,4],[5,3,9,'MH-BAT5.0-HPE-G',5.12,4],
 [137,1,132,'MEBC2-B5H',5.12,4],[136,1,132,'MEBC2-B5H',5.12,4],[135,3,132,'MEBC2-B5H',5.12,4],
 [145,3],[16,3]
];
const fmt=n=>n.toLocaleString('vi-VN',{maximumFractionDigits:3});
const stock=(item,n)=>item.stock>=n?'Đủ hàng':item.stock>0?'Chưa đủ số lượng':'Cần xác nhận hàng';
export function choose(ctx,{phase,count,wp,need,load=0,brand='both',backup=false},edit={}){
 const groups=ctx.getData()?.groups||[],find=id=>groups.find(g=>g.id===id);
 const manual=!!edit.manual,ac=Math.max(count*wp/1150,load),choices=[];
 function row(g,model){
  const n=ctx.stockFor(g).find(([m])=>m===model)?.[1];
  return {g,model,brand:g.brand||'Hiconics',stock:Number.isFinite(n)?n:0};
 }
 for(const [id,ph,bid,code,kwh,max] of families){
  const g=find(id),bg=find(bid);
  if(!count||!g||ph!==+phase||brand!=='both'&&brand!==(g.brand||'Hiconics'))continue;
  const packs=[];
  function addPack(group,model,energy,limit){
   if(!need||!group?.models.includes(model))return;
   const required=Math.max(Math.ceil(need/energy-1e-8),Math.ceil(load/2.25));
   if(required<=limit)packs.push({...row(group,model),kwh:energy,max:limit,required});
  }
  addPack(bg,code,kwh,max);
  if(!backup&&bid===140){
   addPack(find(139),'MEB2-B16L-INT',16.1,1);
   addPack(find(139),'MEB2-B16L-INT-Pro',16.1,1);
  }
  if(!backup&&bid===19){
   addPack(find(22),'MH-BAT16.0-LINT',16.1,1);
   addPack(find(23),'MH-BAT16.0-LINT-Pro',16.1,1);
  }
  packs.sort((a,b)=>Number(b.stock>=b.required)-Number(a.stock>=a.required)||a.kwh*a.required-b.kwh*b.required);
  if(need&&!packs.length)continue;
  if(!need&&[1,5,135,136,137].includes(id))continue;
  for(const model of g.models){
   const kw=Number(model.match(/(?:HYIV|HS|HT)(\d+(?:\.\d+)?)/)?.[1]);
   if(!kw||kw+1e-8<ac)continue;
   const bat=(manual&&edit.model===model&&packs.find(p=>p.model===edit.pack))||packs[0];
   const required=bat?.required||0;
   const inv={...row(g,model),kw},qty=manual&&edit.model===model&&bat?Math.min(bat.max,Math.max(required,edit.qty||0)):required;
   const enough=inv.stock>=1&&(!qty||bat.stock>=qty);
   choices.push({inv,bat:qty?bat:null,qty,required,max:bat?.max,packs,enough});
  }
 }
 const smallest=Math.min(...choices.map(c=>c.inv.kw));
 choices.sort((a,b)=>Number(a.inv.kw>smallest*1.5)-Number(b.inv.kw>smallest*1.5)||b.enough-a.enough||Number(b.inv.stock>=1)-Number(a.inv.stock>=1)||a.inv.kw-b.inv.kw);
 const pick=(manual&&choices.find(c=>c.inv.model===edit.model))||choices[0];
 const warning=!pick?(!groups.length?'Chưa tải được hồ sơ sản phẩm.':'Chưa có bộ phù hợp với 1 inverter và tối đa 4 bộ pin trong danh sách. Cần khảo sát riêng.') :
 (pick.enough?'':'Cần xác nhận hàng. ')+(backup?'Cần kiểm tra công suất xả và tải khởi động. ':'')+
 (pick.bat?'Cần đối chiếu BMS, điện áp và công suất sạc/xả trước khi chốt.':'Không tính cấp điện dự phòng khi mất lưới.');
 const kit={count,wp,manual,inv:null,bat:null,qty:0,...pick,warning};
 return {kit,choices};
}
export const summary=k=>k.inv?k.inv.brand+' '+k.inv.model+(k.bat?' + '+k.qty+' × '+k.bat.model:''):'Cần chọn riêng';
export const capacity=k=>k.bat?+(k.qty*k.bat.kwh).toFixed(2):0;
// Prices live only in this calculator session. A different model must not
// silently inherit a quote that belonged to another device.
const dong=n=>Math.round(n).toLocaleString('vi-VN')+' đ';
function updateCost(k){
 const {book,items,saving,quote}=k.pricing;
 const lines=book.unit?items:[['total',1,'Tổng giá thiết bị']];
 const values=lines.map(([key,n])=>(book[key]||0)*n);
 const partial=values.some(Boolean)&&!values.every(Boolean);
 const total=values.every(Boolean)?values.reduce((a,b)=>a+b,0):!partial?quote:0;
 const months=Math.round(saving)>0?Math.ceil(Math.round(total)/Math.round(saving)):0;
 const duration=months?[Math.floor(months/12)?Math.floor(months/12)+' năm':'',months%12?months%12+' tháng':''].filter(Boolean).join(' '):'Chưa thể hoàn vốn';
 k.pay=total?{total,saving,duration,package:!values.some(Boolean)}:null;
 if(partial)return 'Nhập đủ đơn giá để tính hoàn vốn. PDF sẽ bỏ qua mục này nếu còn thiếu giá.';
 if(!total)return '';
 return (k.pay.package?'Báo giá hệ thống':'Tổng giá thiết bị')+' '+dong(total)+' · Tiết kiệm '+dong(saving)+'/tháng · Hoàn vốn đơn giản ước tính '+duration+'.';
}
export function prices(k,book,saving,quote=0){
 const items=[['panel'+k.wp,k.count,'Tấm '+k.wp+' Wp']];
 if(k.inv)items.push(['inv'+k.inv.model,1,k.inv.model]);
 if(k.bat)items.push(['bat'+k.bat.model,k.qty,k.bat.model]);
 const signature=JSON.stringify(items);
 if(book.signature!==signature){delete book.total;book.signature=signature}
 const canSplit=k.inv&&(!k.useBattery||k.bat);
 if(!canSplit)book.unit=false;
 k.pricing={items,book,saving,quote};
 const field=([key,n,label],i)=>'<label class="'+(!book.unit||i===2?'kit-wide':'')+'">'+label+(book.unit?' × '+n:'')+' (đ)<input inputmode="numeric" autocomplete="off" data-price="'+i+'" placeholder="'+(book.unit?'Đơn giá':'Nhập tổng giá')+'" value="'+(book[key]||'')+'"></label>';
 return '<div class="kit-prices"><strong>Giá thiết bị · Tùy chọn</strong>'+
 (canSplit?'<div class="kit-mode">'+['Tổng giá','Đơn giá từng loại'].map((name,i)=>'<button type="button" data-price-mode="'+i+'" aria-pressed="'+(!!book.unit===!!i)+'">'+name+'</button>').join('')+'</div>':'')+
 '<div class="kit-fields">'+(book.unit?items:[['total',1,'Tổng giá thiết bị']]).map(field).join('')+'</div>'+
 '<div data-pay role="status">'+updateCost(k)+'</div><small>'+(quote?'Giá tại đây được ưu tiên hơn báo giá hệ thống ở phần nâng cao. ':'Để trống nếu chưa có giá. ')+'Hoàn vốn = tổng giá chia cho tiền điện tiết kiệm mỗi tháng, làm tròn lên theo tháng. Chưa tính lãi vay, bảo trì và suy giảm.</small></div>';
}
export function controls(ctx,{kit:k,choices},max,allowNoBattery=true){
 const card=(item,n,label)=>'<button type="button" class="kit-card" data-profile="'+item.g.id+'">'+ctx.pic(item.g,false)+'<span>'+label+' · '+item.brand+'<b>'+n+' × '+item.model+'</b>'+item.g.name+' · '+fmt(item.kw||item.kwh)+(item.kw?' kW':' kWh/pack')+'<em>'+stock(item,n)+' · Xem hồ sơ ↗</em></span></button>';
 const opt=(v,t,on)=>'<option value="'+v+'"'+(on?' selected':'')+'>'+t+'</option>';
 return '<section class="kit"><h2>Cấu hình thiết bị</h2><div class="kit-mode">'+['Tự động','Tự chọn'].map((s,i)=>'<button type="button" data-mode-kit="'+i+'" aria-pressed="'+(+k.manual===i)+'">'+s+'</button>').join('')+'</div>'+
 '<p>Ưu tiên bộ đủ hàng trong Kho trên thiết bị này, cùng hãng và đúng số pha.</p>'+
 (k.manual?'<div class="kit-fields"><label>Số tấm × '+k.wp+' Wp (tối đa '+max+')<input data-kit="count" type="number" min="1" step="1" max="'+max+'" value="'+k.count+'"></label>'+
 (allowNoBattery?'<label>Lưu trữ<select data-kit="storage">'+opt(0,'Không pin',!k.useBattery)+opt(1,'Có pin',k.useBattery)+'</select></label>':'')+
 (k.inv?'<label class="kit-wide">Inverter<select data-kit="model">'+choices.map(c=>opt(c.inv.model,c.inv.brand+' · '+c.inv.model+' · '+fmt(c.inv.kw)+' kW'+(c.enough?' · Đủ bộ':c.inv.stock>0?' · Có inverter':' · Kiểm tra hàng'),c.inv===k.inv)).join('')+'</select></label>':'')+
 (k.bat?'<label class="kit-wide">Dòng pin cùng hãng<select data-kit="pack">'+k.packs.map(p=>opt(p.model,p.model+' · '+fmt(p.kwh)+' kWh · '+stock(p,p.required),p===k.bat)).join('')+'</select></label><label class="kit-wide">Số bộ pin<select data-kit="qty">'+Array.from({length:k.max-k.required+1},(_,i)=>i+k.required).map(n=>opt(n,n+' × '+k.bat.model+' · '+fmt(n*k.bat.kwh)+' kWh · '+stock(k.bat,n),n===k.qty)).join('')+'</select></label>':'')+'</div>':'')+
 (k.inv?'<div class="kit-list">'+card(k.inv,1,'Inverter')+(k.bat?card(k.bat,k.qty,'Pin lưu trữ'):'')+'</div>':'')+
 '<p class="kit-note">'+k.warning+'</p></section>';
}
export function bind(root,ctx,get,update){
 root.addEventListener('input',e=>{
  const t=e.target;
  if(!t.matches('[data-price]'))return;
  const k=get(),{book,items}=k.pricing;
  const key=book.unit?items[+t.dataset.price][0]:'total';
  const raw=t.value.trim();
  const valid=/^(?:\d{1,12}|\d{1,3}(?:[. ,]\d{3}){1,3})$/.test(raw);
  book[key]=valid?Number(raw.replace(/\D/g,'')):0;

  const msg=updateCost(k);
  if(raw&&!book[key])k.pay=null;
  root.querySelector('[data-pay]').textContent=raw&&!book[key]?'Nhập số tiền dương bằng đồng.':msg;
 });
 root.addEventListener('click',e=>{
  const mode=e.target.closest('[data-price-mode]');
  if(mode){
   const k=get(),{book,saving,quote}=k.pricing;
   book.unit=!!Number(mode.dataset.priceMode);
   mode.closest('.kit-prices').outerHTML=prices(k,book,saving,quote);
   return;
  }
  const b=e.target.closest('[data-profile],[data-mode-kit]');if(!b)return;
  if(b.dataset.profile)return ctx.openProfile(ctx.getData()?.groups.find(g=>g.id===+b.dataset.profile));
  const k=get();update(+b.dataset.modeKit?{manual:true,count:k.count,model:k.inv?.model,pack:k.bat?.model,qty:k.qty,storage:+k.useBattery}:{});
 });
 root.addEventListener('change',e=>{
  const t=e.target,key=t.dataset.kit;if(!key)return;
  const k=get(),edit={manual:true,count:k.count,model:k.inv?.model,pack:k.bat?.model,qty:k.qty,storage:+k.useBattery};
  if(!t.checkValidity()||!t.value){t.value=k.count;t.setCustomValidity('Nhập số nguyên từ 1 đến '+t.max+' tấm.');t.reportValidity();t.setCustomValidity('');return}
  edit[key]=['model','pack'].includes(key)?t.value:+t.value;
  if(['pack','storage'].includes(key))delete edit.qty;
  if(key==='storage')delete edit.model;
  update(edit);
  root.querySelector('[data-kit="'+key+'"]')?.focus({preventScroll:true});
 });
}
export async function savePDF(data,status){
 status.textContent='Đang tạo PDF…';
 try{const {download}=await import('./report.js?v=38a');await download(data);status.textContent='Đã tạo báo cáo PDF.'}
 catch(err){console.error(err);status.textContent='Chưa tạo được PDF. Vui lòng thử lại.'}
}
