// Self-contained lessons. Each row includes a worked example and a knowledge check.
const sources=[
 ['Cấu tạo hệ thống PV · DOE','https://www.energy.gov/cmei/systems/solar-photovoltaic-system-design-basics'],
 ['Inverter và lưới điện · DOE','https://www.energy.gov/cmei/systems/solar-integration-inverters-and-grid-services-basics'],
 ['Lưu trữ năng lượng · DOE','https://www.energy.gov/cmei/systems/solar-integration-solar-energy-and-storage-basics'],
 ['Ước tính sản lượng · PVWatts','https://pvwatts.nlr.gov/'],
 ['An toàn điện mặt trời · OSHA','https://www.osha.gov/green-jobs/solar/electrical']
]
const lessons=[
 ['Dòng điện trong nhà','Điện từ mái nhà đi đâu?',
 'Lúc trưa, nhà bạn dùng 2 kW trong khi hệ mặt trời phát 4 kW. Phần điện còn lại đi đâu? Hãy đổi mức nắng và tải trong mô hình bên dưới.',
 [['Tấm quang điện (PV)','Biến ánh sáng thành điện một chiều (DC). Pin lưu trữ là thiết bị khác, dùng để giữ điện cho lúc cần.'],
 ['Inverter','Biến điện DC thành điện xoay chiều (AC) cho thiết bị trong nhà. Trong ví dụ này, inverter hybrid còn điều phối việc sạc và xả pin.'],
 ['Tải và điện lưới','Tải là các thiết bị đang dùng điện. Nếu PV và pin không đủ, lưới bù phần thiếu. Khi dư, hệ thống có thể giảm phát hoặc đưa điện lên lưới nếu được phép.']],
 'Thử chọn Buổi tối, rồi tắt pin. Cùng một mức sử dụng, nhà sẽ phải lấy nhiều điện lưới hơn.',
 'Nhà đang dùng 3 kW, PV cấp 2 kW và pin không xả. Lưới cần bù bao nhiêu?', ['1 kW','2 kW','3 kW'],0,'Công suất còn thiếu bằng 3 − 2 = 1 kW, nếu bỏ qua tổn thất.',0],
 ['Đọc kW, kWp và kWh','Một “số điện” là bao nhiêu?',
 'Hóa đơn ghi 450 kWh trong 30 ngày. Con số đó cho biết tổng điện năng, chưa cho biết nhà dùng bao nhiêu thiết bị cùng lúc.',
 [['kW · Công suất','Tốc độ sử dụng hoặc tạo ra điện tại một thời điểm. Bếp 2 kW và ấm 1 kW cùng chạy ở mức này tạo ra tải 3 kW.'],
 ['kWh · Điện năng','Một số điện bằng 1 kWh. Khi công suất ổn định, điện năng bằng công suất nhân thời gian. 30 phút phải đổi thành 0,5 giờ.'],
 ['kWp · Công suất đỉnh của dàn PV','Tổng công suất tấm quang điện trong điều kiện thử nghiệm chuẩn. 10 tấm 550 Wp tạo thành dàn 5,5 kWp. Nắng và nhiệt độ làm công suất thực thay đổi.']],
 '450 ÷ 30 = 15 kWh/ngày. Nếu 60% điện dùng lúc có nắng, phần nhu cầu ban ngày trung bình là 9 kWh/ngày.',
 'Một máy chạy đều ở 2 kW trong 30 phút dùng bao nhiêu điện?', ['4 kWh','1 kWh','2 kWh'],1,'30 phút bằng nửa giờ. Lấy 2 kW × 0,5 giờ = 1 kWh.',0],
 ['Tấm PV và chuỗi pin','Từ một tấm đến cả mái nhà',
 'Nhiều tế bào quang điện tạo thành một tấm (module). Nhiều tấm hợp thành dàn PV. Mỗi cách ghép có ảnh hưởng khác nhau đến điện áp và dòng điện.',
 [['Chuỗi (string)','Trong một chuỗi nối tiếp, điện áp các tấm cộng lại và dòng đi qua các tấm là như nhau. Các chuỗi song song cùng điện áp sẽ cộng dòng.'],
 ['Thông số trên nhãn','Voc là điện áp hở mạch, Isc là dòng ngắn mạch. Vmp và Imp là điện áp và dòng tại điểm công suất cực đại. Pmax xấp xỉ Vmp × Imp.'],
 ['Nhiệt độ và bóng che','Khi trời lạnh, Voc thường tăng. Khi tấm nóng, điện áp làm việc thường giảm. Bóng cây hoặc bồn nước có thể làm giảm sản lượng cả chuỗi.']],
 'Một tấm có Vmp 40 V và Imp 13,75 A đạt khoảng 550 W tại điểm này. Kỹ sư còn phải kiểm tra giới hạn điện áp, dòng và nhiệt độ trước khi chọn số tấm mỗi chuỗi.',
 '12 tấm công suất 500 Wp tạo thành dàn bao nhiêu kWp?', ['0,6 kWp','60 kWp','6 kWp'],2,'12 × 500 = 6.000 Wp, tương đương 6 kWp.',0],
 ['Inverter và MPPT','Vì sao cần bộ biến tần?',
 'Điểm cho công suất cao nhất của dàn PV thay đổi theo nắng và nhiệt độ. Inverter điều chỉnh điểm làm việc để khai thác điện từ mái nhà.',
 [['MPPT','Bộ bám điểm công suất cực đại. Hai vùng mái có hướng khác nhau có thể cần các MPPT độc lập. Số đầu cắm và số MPPT có thể khác nhau.'],
 ['Công suất DC và AC','kWp mô tả dàn PV, còn kW AC mô tả đầu ra của inverter. Nếu công suất khả dụng vượt mức chuyển đổi cho phép, inverter có thể giới hạn công suất.'],
 ['Một pha và ba pha','Cần đối chiếu với nguồn điện tại công trình và tải từng pha. Xem riêng công suất cổng dự phòng và khả năng chịu tải khởi động.']],
 'Dàn 6,6 kWp với inverter 5 kW AC có tỷ lệ DC/AC là 6,6 ÷ 5 = 1,32. Tỷ lệ này chỉ mô tả cấu hình, chưa xác nhận thiết bị tương thích.',
 'Mái phía đông và phía tây nhận nắng khác nhau. Tính năng nào giúp từng vùng làm việc độc lập?', ['Nhiều MPPT độc lập','Màn hình lớn hơn','Dung lượng pin lớn hơn'],0,'MPPT riêng có thể theo dõi điểm làm việc của từng nhóm tấm.',1],
 ['Các kiểu hệ thống','Khi mất điện, nhà còn điện không?',
 'Cùng có tấm PV trên mái, nhưng hai ngôi nhà có thể phản ứng khác nhau khi mất lưới.',
 [['Hòa lưới (on-grid)','Hệ hòa lưới thông thường ngừng cấp điện khi mất lưới để tránh phát điện ngược ra đường dây đang bị cô lập. Có nắng vẫn có thể mất điện.'],
 ['Hybrid có dự phòng','Một số inverter có cổng Backup hoặc EPS cấp cho tải ưu tiên sau khi tách an toàn khỏi lưới. Phải kiểm tra model, nguồn năng lượng, thiết bị chuyển nguồn và thiết kế thực tế.'],
 ['Độc lập (off-grid)','Vận hành không dựa vào lưới. Cần cân đối nhu cầu ngày đêm, nhiều ngày ít nắng và nguồn dự phòng nếu cần.']],
 'Nếu chỉ cần giữ đèn, Wi-Fi và tủ lạnh, hãy liệt kê công suất và thời gian dùng từng thiết bị. Tủ lạnh còn có dòng khởi động cần được kiểm tra.',
 'Hệ hòa lưới thông thường không có dự phòng. Khi mất lưới vào trưa nắng, điều gì thường xảy ra?', ['Nhà luôn có đủ điện','Inverter dừng cấp điện','Điện tự chuyển sang pin'],1,'Muốn duy trì tải phải có hệ thống hỗ trợ vận hành dự phòng đúng thiết kế.',1],
 ['Pin lưu trữ và BMS','Pin 10 kWh cấp điện được bao lâu?',
 'Thời gian dự phòng phụ thuộc vào lượng điện còn dùng được và mức tải. Cũng phải kiểm tra giới hạn công suất đầu ra.',
 [['SOC và DoD','SOC là phần trăm điện còn lại. DoD là độ sâu xả. Nếu bắt đầu ở 90% và dừng ở 20%, phần dung lượng được sử dụng là 70% dung lượng danh định.'],
 ['BMS và tương thích','Bộ quản lý pin theo dõi điện áp, dòng, nhiệt độ và giới hạn vận hành. Pin LV (áp thấp) hoặc HV (áp cao) cần đúng dải điện áp và giao thức giao tiếp với inverter.'],
 ['Công suất xả','Dung lượng kWh cho biết pin chứa bao nhiêu điện. Giới hạn kW cho biết tải lớn đến đâu có thể được cấp cùng lúc. Cần xét cả pin và inverter.']],
 'Ví dụ từ 90% xuống 20%, hiệu suất xả tới tải giả định 90%. Pin 10 kWh cấp được khoảng 10 × 0,7 × 0,9 = 6,3 kWh. Tải đều 0,9 kW có thể chạy khoảng 7 giờ nếu không có nguồn khác.',
 'Pin cấp đến tải được 6 kWh. Tải đều 2 kW, trong giới hạn thiết bị, chạy được khoảng bao lâu?', ['12 giờ','6 giờ','3 giờ'],2,'Thời gian bằng điện năng dùng được chia công suất tải, tức 6 ÷ 2 = 3 giờ.',2],
 ['Tủ điện và phụ kiện','Những thành phần thường ít được chú ý',
 'Theo dõi đường đi từ mái nhà đến điểm đấu nối giúp bạn hiểu vai trò của từng nhóm phụ kiện khi đọc báo giá.',
 [['Trên mái','Khung, ray và kẹp giữ tấm PV. Cáp DC và đầu nối tương thích dẫn điện về inverter. Kết cấu mái, tải gió và chống thấm cần được khảo sát.'],
 ['Trong tủ điện','Thiết bị cách ly dùng để cô lập mạch. Cầu chì hoặc aptomat phù hợp bảo vệ quá dòng. SPD hạn chế quá áp xung. Nối đất và liên kết bảo vệ giúp giảm nguy cơ điện giật.'],
 ['Đo đếm và giám sát','Biến dòng CT đo dòng điện. Công tơ đo điện nhập và xuất. Bộ ghi dữ liệu truyền thông tin lên ứng dụng. Số liệu đúng giúp hệ điều khiển giới hạn phát lên lưới.']],
 'Tấm PV có thể còn điện áp khi có ánh sáng, kể cả khi đã ngắt AC. Pin cũng tích trữ năng lượng. Không tự mở tủ, rút đầu nối hoặc xử lý dây hỏng. Hãy liên hệ kỹ thuật viên đủ chuyên môn.',
 'Muốn biết nhà đang mua điện hay phát điện lên lưới, nên xem gì?', ['Công tơ hai chiều tại điểm nối lưới','Nhãn công suất tấm PV','Chiều dài thanh ray'],0,'Công tơ hai chiều ghi nhận điện năng nhập và xuất tại vị trí đo.',4],
 ['Ước tính sản lượng','Từ nắng trên mái đến kWh mỗi ngày',
 'Giờ nắng đỉnh tương đương là số giờ ở mức bức xạ 1 kW/m² cho cùng tổng năng lượng bức xạ trong ngày. Trời sáng 10 giờ không đồng nghĩa với 10 giờ nắng đỉnh.',
 [['Bước 1 · Chọn dữ liệu','Dùng dữ liệu bức xạ theo địa điểm, mùa và mặt phẳng đặt tấm. Giả sử mái nhận 4 giờ nắng đỉnh tương đương mỗi ngày.'],
 ['Bước 2 · Tính tổn thất','Nhiệt, bụi, dây dẫn, biến tần và bóng che đều ảnh hưởng sản lượng. Giả sử hệ số hiệu suất tổng hợp là 0,8 sau tổn thất.'],
 ['Bước 3 · Ước tính','Điện năng ngày ≈ kWp × giờ nắng đỉnh × hệ số hiệu suất. Với dàn 5,5 kWp, kết quả là 5,5 × 4 × 0,8 = 17,6 kWh/ngày.']],
 'Nếu nhà dùng 15 kWh/ngày, trong đó 9 kWh lúc có nắng, sản lượng 17,6 kWh vẫn chưa bảo đảm hết tiền điện. Cần đối chiếu thời điểm phát và tiêu thụ, điện dư và khả năng lưu trữ.',
 'Cùng giả định 4 giờ nắng đỉnh và hệ số 0,8, dàn 5 kWp tạo ra khoảng bao nhiêu mỗi ngày?', ['20 kWh','16 kWh','4 kWh'],1,'5 × 4 × 0,8 = 16 kWh/ngày. Đây chỉ là ước tính theo giả định.',3],
 ['Đọc biểu đồ vận hành','Đọc một ngày trên ứng dụng Solar',
 'Giả sử một ngày không dùng pin, hệ PV phát 18 kWh, nhà mua 6 kWh từ lưới và đưa 4 kWh lên lưới. Cùng tính nhà đã dùng bao nhiêu.',
 [['Điện mặt trời dùng tại chỗ','18 − 4 = 14 kWh. Tỷ lệ tự dùng là phần điện PV được tiêu thụ tại nhà, tương đương 14 ÷ 18 ≈ 78%.'],
 ['Tổng nhu cầu của nhà','14 + 6 = 20 kWh. Tỷ lệ đáp ứng bằng PV là 14 ÷ 20 = 70%. Hai tỷ lệ có mẫu số khác nhau.'],
 ['Đọc dấu hiệu bất thường','Đối chiếu cùng khoảng thời gian, thời tiết và trạng thái kết nối dữ liệu. Nếu ứng dụng báo lỗi, lưu mã cảnh báo, thời điểm, ảnh màn hình và liên hệ kỹ thuật.']],
 'Bài tập tại nhà: ghi kWh trên hóa đơn, giờ dùng tải lớn, số pha, tình trạng che bóng và tải cần duy trì khi mất điện. Đây là đầu vào hữu ích cho buổi tư vấn.',
 'Hệ không pin phát 12 kWh, đưa lên lưới 2 kWh và mua thêm 5 kWh. Tổng điện nhà dùng là bao nhiêu?', ['17 kWh','19 kWh','15 kWh'],2,'12 − 2 + 5 = 15 kWh. Nếu có pin, cần tính thêm dòng sạc, xả và tổn thất.',0]
]
const drawing={
 sun:'M12 2v2M12 20v2M2 12h2m16 0h2M5 5l1 1m12 12 1 1M5 19l1-1M18 6l1-1M17 12a5 5 0 1 1-10 0 5 5 0 1 1 10 0',
 home:'M2 11 12 3l10 8M5 9v12h5v-7h4v7h5V9',
 grid:'M6 22 12 2l6 20M5 8h14M3 14h18M8 21l8-7M16 21l-8-7',
 bat:'M2 6h17v12H2zM22 10v4M7 12h7m-3-3v6'
}
const icon=id=>'<svg width="25" height="25" aria-hidden="true" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.7" stroke-linecap="round" stroke-linejoin="round"><path d="'+drawing[id]+'"/></svg>'
const num=v=>v.toLocaleString('vi-VN')+' kW'
const sim=`<section class="lc-sim">
  <div class="lc-scenes">${['Trưa nắng','Có mây','Buổi tối'].map((v,i)=>'<button data-scene="'+i+'">'+v+'</button>').join('')}</div>
  <div class="lc-flow">${['Từ mái PV','Tải trong nhà','Pin lưu trữ','Điện lưới'].map((v,i)=>'<div>'+icon(['sun','home','bat','grid'][i])+'<span>'+v+'</span><b></b></div>').join('')}</div>
  <div class="lc-balance" aria-live="polite"></div>
  <div class="lc-sliders"><label>PV khả dụng<input type="range" min="0" max="6" step="0.5" value="4"></label><label>Tải đang dùng<input type="range" min="0" max="6" step="0.5" value="2"></label></div>
  <label class="lc-switch"><input type="checkbox" checked> Dùng pin lưu trữ</label>
  <small>Mô hình tức thời có lưới, ưu tiên tải rồi sạc pin. Pin giả định còn điện và chỗ sạc, tối đa 2 kW mỗi chiều. Không phát ngược, bỏ qua tổn thất. Đây là sơ đồ năng lượng, không dùng để đấu nối.</small>
</section>`
const presets=[[4,2],[1,3.5],[0,3]]
export function mount(root){
 if(root.dataset.ready)return
 root.dataset.ready='1'
 const key='midea.learn.solar.1'
 let pos=0, done=new Set(),stored=true
 try{
  const prev=JSON.parse(localStorage.getItem(key)||'{}')
  if(Number.isInteger(prev.pos)&&lessons[prev.pos])pos=prev.pos
  if(Array.isArray(prev.done))done=new Set(prev.done.filter(i=>Number.isInteger(i)&&lessons[i]))
 }catch{stored=false}
 const find=s=>root.querySelector(s)
 const many=s=>Array.from(root.querySelectorAll(s))
 function save(){try{localStorage.setItem(key,JSON.stringify({pos,done:[...done]}))}catch{stored=false}}
 function flow(){
  const [p,h,c]=many('.lc-sim input')
  const pv=+p.value,load=+h.value,delta=pv-load,bat=c.checked?Math.max(-2,Math.min(2,delta)):0
  const balance=delta-bat
  many('[data-scene]').forEach((b,i)=>b.setAttribute('aria-pressed',pv===presets[i][0]&&load===presets[i][1]))
  const values=[num(pv),num(load),(bat>0?'Sạc ':bat<0?'Xả ':'')+num(Math.abs(bat)),num(Math.max(0,-balance))]
  many('.lc-flow b').forEach((b,i)=>b.textContent=values[i])
  const steps=[]
  if(Math.min(load,pv))steps.push('PV → Nhà '+num(Math.min(load,pv)))
  if(bat)steps.push((bat>0?'PV → Pin ':'Pin → Nhà ')+num(Math.abs(bat)))
  if(balance<0)steps.push('Lưới → Nhà '+num(-balance))
  if(balance>0)steps.push('Giảm phát '+num(balance))
  find('.lc-balance').textContent=steps.join(' · ')||'Không có dòng công suất.'
 }
 function progress(){
  find('.lc-score').textContent=done.size+' / '+lessons.length+' bài'
  find('progress').value=done.size
  find('.lc-storage').textContent=stored?'Tiến độ lưu trên trình duyệt này.':'Chỉ lưu trong phiên hiện tại.'
  many('[data-lesson]').forEach((b,i)=>{
   b.firstElementChild.textContent=done.has(i)?'✓':i+1
   b.setAttribute('aria-current',i===pos?'step':'false')
  })
  find('.lc-select').innerHTML=lessons.map(([t],i)=>'<option value="'+i+'" '+(i===pos?'selected':'')+'>'+(done.has(i)?'✓ ':'')+(i+1)+'. '+t+'</option>').join('')
  find('.lc-finish').hidden=done.size!==lessons.length
  updateNext()
 }
 function updateNext(){
  const incomplete=lessons.findIndex((_,i)=>!done.has(i))
  const n=find('.lc-next')
  n.textContent=pos<lessons.length-1?'Bài tiếp →':incomplete<0?'Học lại từ đầu':incomplete===pos?'Về mục lục':'Ôn bài '+(incomplete+1)+' →'
  n.dataset.jump=pos<lessons.length-1?pos+1:incomplete<0||incomplete===pos?0:incomplete
 }
 function view(scroll=false){
  const [,title,intro,blocks,example,question,choices,,,source]=lessons[pos]
  find('.lc-paper').innerHTML=`
   <div class="lc-step">BÀI ${String(pos+1).padStart(2,'0')} · KIẾN THỨC SOLAR</div>
   <h2 tabindex="-1">${title}</h2><p>${intro}</p>
   ${pos===0?sim:''}
   ${blocks.map(([t,p])=>'<h3>'+t+'</h3><p>'+p+'</p>').join('')}
   <div class="lc-example"><strong>${pos===6?'Lưu ý an toàn':'Áp dụng'}</strong><p>${example}</p></div>
   <section class="lc-quiz"><div class="lc-step">TỰ KIỂM TRA</div><h3>${question}</h3>
    ${choices.map((t,i)=>'<button data-choice="'+i+'">'+String.fromCharCode(65+i)+'. '+t+'</button>').join('')}
    <p class="lc-response" role="status">${done.has(pos)?'Đã hoàn thành. Bạn có thể thử lại.':'Trả lời đúng để hoàn thành bài.'}</p>
   </section>
   <div class="lc-actions"><button data-jump="${pos-1}" ${!pos?'disabled':''}>← Bài trước</button><button class="lc-next"></button></div>
   <small>Đọc thêm · <a href="${sources[source][1]}" target="_blank" rel="noopener noreferrer">${sources[source][0]} ↗</a></small>`
  progress()
  if(pos===0)flow()
  if(scroll){find('h2').focus({preventScroll:true});root.scrollIntoView({block:'start'})}
 }
 function go(i){if(!lessons[i])return;pos=i;save();view(true)}
 root.innerHTML=`<div class="lc-wrap"><div class="lc-index"><div class="lc-heading"><b>Solar cơ bản</b><span class="lc-score"></span></div>
 <progress max="${lessons.length}" aria-label="Bài đã hoàn thành"></progress>
 <small class="lc-storage"></small>
 <select aria-label="Chọn bài học" class="lc-select"></select>
 <nav aria-label="Lộ trình Solar">${lessons.map(([t],i)=>'<button data-lesson="'+i+'"><b></b>'+t+'</button>').join('')}</nav>
 </div><article class="lc-paper"></article></div><div hidden class="lc-finish" role="status">Bạn đã hoàn thành cả 9 bài. <a href="#solar">Thử tính hệ Solar với hóa đơn điện của bạn →</a></div>`
 find('.lc-select').onchange=e=>go(+e.target.value)
 root.oninput=e=>{if(e.target.closest('.lc-sim'))flow()}
 root.onclick=e=>{
  const b=e.target.closest('button')
  if(!b)return
  const {lesson,jump,scene,choice}=b.dataset
  if(lesson!=null||jump!=null)return go(Number(lesson??jump))
  if(scene!=null){
   many('.lc-sim input[type=range]').forEach((r,i)=>r.value=presets[scene][i]);flow()
  }
  if(choice!=null){
   const right=Number(choice)===lessons[pos][7]
   many('[data-choice]').forEach(el=>el.removeAttribute('data-result'))
   b.dataset.result=right?'yes':'no'
   find('.lc-response').textContent=right?'Chính xác! '+lessons[pos][8]:'Chưa đúng. '+lessons[pos][8]+' Hãy chọn lại.'
   if(right){done.add(pos);save();progress()}
  }
 }
 view()
}
