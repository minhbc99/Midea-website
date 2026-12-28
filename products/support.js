// Local programmes checked 29 Dec 2026. Names in the radiation table predate
// provincial mergers. Keep their irradiance and resolve eligibility separately.
const sources=[
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-100-2026-NQ-HDND-chinh-sach-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-Ha-Noi-734479.aspx",
 "https://thuvienphapluat.vn/phap-luat/ho-tro-phap-luat/muc-ho-tro-lap-dat-dien-mat-troi-ho-gia-dinh-2026-tai-bac-ninh-theo-nghi-quyet-212026nqhdnd-bao-nhi-295858.html",
 "https://thuvienphapluat.vn/van-ban/tai-chinh-nha-nuoc/nghi-quyet-09-2026-nq-hdnd-chinh-sach-ho-tro-he-thong-dien-mat-troi-tu-san-xuat-lai-chau-704550.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-04-2026-NQ-HDND-chinh-sach-ho-tro-cho-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-tu-san-xuat-Quang-Ninh-738033.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-61-2026-NQ-HDND-chinh-sach-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-tu-san-xuat-Hai-Phong-738444.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-44-2026-NQ-HDND-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-Hung-Yen-738118.aspx",
 "https://congbao.phutho.gov.vn/congbao/congbao.nsf/A05C80A4F7278AA947258ED5002B5852/%24file/39-2026-NQ-HDND-10-12-2026_signed.pdf#page=3",
 "https://soliq.com.vn/kien-thuc/thu-tuc-nhan-ho-tro-dien-mat-troi-ninh-binh",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-67-2026-NQ-HDND-dien-mat-troi-mai-nha-tu-san-xuat-tu-tieu-thu-Tuyen-Quang-738212.aspx",
 "https://phapluathub.vn/van-ban/nghi-quyet-so-51-2026-nq-hdnd-quy-dinh-chinh-sach-ho-tro-cho-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-tu-san-xuat-tu-tieu-thu-va-he-thong-luu-tru-die-4ac2d320fe8a11f181342b76341f9fcb",
 "https://thuvienphapluat.vn/van-ban/Bo-may-hanh-chinh/Quyet-dinh-3184-QD-UBND-2026-cong-bo-thu-tuc-hanh-chinh-Dien-luc-So-Cong-Thuong-Son-La-739126.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-63-2026-NQ-HDND-chinh-sach-ho-tro-lap-dat-dien-mat-troi-mai-nha-Thanh-Hoa-738718.aspx",
 "https://dbndnghean.vn/nghe-an--ho-tro-toi-da-4-trieu-dong-cho-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-va-he-thong-luu-tru-dien-20741.htm",
 "https://hatinh.gov.vn/vi/bai-viet/ha-tinh-ban-hanh-chinh-sach-ho-tro-toi-da-4-trieu-dongho-lap-dat-dien-mat-troi-mai-nha",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-33-2026-NQ-HDND-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-tu-san-xuat-Quang-Tri-729240.aspx",
 "https://hue.gov.vn/Portals/0/Uploads/VBPL/Nam2026/Thang12/000.00.00.K57-55-2026-NQ-HDND-2026-PL2.pdf#page=2",
 "https://danang.gov.vn/web/dng/-/ho-tro-toi-da-6-trieu-dong-cho-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha",
 "https://quangngaitv.vn/quang-ngai-ho-tro-ho-gia-dinh-lap-dien-mat-troi-6530138.html",
 "https://socongthuong.daklak.gov.vn/vi/news/nang-luong/dak-lak-ban-hanh-chinh-sach-ho-tro-ho-gia-dinh-chua-su-dung-dien-luoi-quoc-gia-lap-dat-he-thong-dien-mat-troi-mai-nha-co-luu-tru-dien-6684.html",
 "https://thanhnien.vn/tphcm-ho-tro-lap-dien-mat-troi-mai-nha-nguoi-dan-can-chuan-bi-ho-so-gi-18526121013030043.htm",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-85-2026-NQ-HDND-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-Tay-Ninh-738331.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-66-2026-NQ-HDND-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-Vinh-Long-732818.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-chinh-nha-nuoc/Nghi-quyet-64-2026-NQ-HDND-chinh-sach-ho-tro-ho-gia-dinh-lap-dat-dien-mat-troi-mai-nha-Dong-Thap-736415.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-chinh-nha-nuoc/Nghi-quyet-72-2026-NQ-HDND-dien-mat-troi-mai-nha-tu-san-xuat-tu-tieu-thu-Ca-Mau-734587.aspx",
 "https://thuvienphapluat.vn/van-ban/Tai-nguyen-Moi-truong/Nghi-quyet-107-2026-NQ-HDND-ho-tro-to-chuc-ca-nhan-lap-dat-dien-mat-troi-mai-nha-Gia-Lai-738915.aspx"
];
const apply='Hỏi UBND xã/phường trước khi lắp. Sau nghiệm thu, nộp đơn và chứng từ theo hướng dẫn để xét duyệt.';
const verify='Liên hệ UBND xã/phường để xác nhận diện hỗ trợ, lấy mẫu đơn và nộp hồ sơ theo hướng dẫn.';
const offgrid='Đăng ký nhu cầu với UBND xã để rà soát điều kiện điện lưới và xét danh sách trước khi lắp.';
const common='Tối đa 3 triệu cho hệ mái nhà, thêm tối đa 3 triệu cho pin lưu trữ';
const start='01/01/2027';
const until='31/12/2030';
const data=[
 ['Hà Nội','100','07/11/2026',common+' từ 1 kWh.','Nộp đơn và hồ sơ lắp đặt tại Trung tâm hành chính công hoặc trực tuyến để UBND cấp xã xét duyệt.'],
 ['Bắc Ninh|Bắc Giang','21','01/08/2026',common+' từ 2 kWh.'],
 ['Lai Châu','09','22/04/2026','Hộ chưa có điện lưới đủ điều kiện được hỗ trợ bộ 2,5 kWp kèm pin, tối đa 50 triệu.',offgrid,null],
 ['Quảng Ninh','04',start,common+' lắp đồng bộ từ 1 kWh.',verify],
 ['Hải Phòng|Hải Dương','61',start,'Hệ từ 1 kWp được 2 triệu, hoặc 4 triệu nếu kèm pin từ 2 kWh.','Nộp đơn và hồ sơ hoàn thành tại Trung tâm hành chính công cấp xã để xét duyệt.','31/12/2027'],
 ['Hưng Yên|Thái Bình','44',start,common+' từ 2 kWh.','Nộp đơn và hồ sơ lắp đặt tại Trung tâm hành chính công xã/phường trong 12 tháng từ khi vận hành.'],
 ['Phú Thọ|Vĩnh Phúc|Hòa Bình','39',start,'Tối đa 3 triệu cho hệ mái nhà và 4 triệu cho pin từ 2 kWh. Diện ưu tiên tối đa 10,5 triệu.',verify],
 ['Ninh Bình|Hà Nam|Nam Định','48','14/12/2026',common+' từ 2 kWh.','Kiểm tra nghĩa vụ thông báo trước khi lắp. Sau nghiệm thu, nộp hồ sơ cho UBND xã/phường xét duyệt.'],
 ['Tuyên Quang|Hà Giang','67',start,'Hệ từ 1 kWp kèm pin từ 2 kWh, tối đa 4,5 triệu cho hộ thông thường. Mức riêng cho hộ khó khăn.'],
 ['Cao Bằng','51',start,'Tối đa 1,5 triệu cho hệ mái nhà, thêm tối đa 1,5 triệu cho pin từ 2 kWh.',verify],
 ['Sơn La','61',start,'Tối đa 2,5 triệu theo công suất biến tần và 2,5 triệu cho lưu trữ.','Nộp một bộ hồ sơ tại UBND cấp xã nơi lắp đặt để kiểm tra, xét duyệt.'],
 ['Thanh Hóa','63',start,'Hệ 3–10 kWp kèm pin từ 3 kWh, hỗ trợ 1 triệu/kWp tròn, tối đa 10 triệu.','Nộp trực tuyến trên Cổng Dịch vụ công quốc gia trong 3 tháng từ khi vận hành, trước khi hết hạn.'],
 ['Nghệ An','',start,'Tối đa 2 triệu cho hệ mái nhà, thêm tối đa 2 triệu cho pin từ 1 kWh.'],
 ['Hà Tĩnh','35',start,'Tối đa 2 triệu theo công suất biến tần, thêm tối đa 2 triệu cho pin từ 2 kWh.'],
 ['Quảng Trị|Quảng Bình','33','19/10/2026','Tối đa 2 triệu theo công suất biến tần, thêm tối đa 2 triệu cho pin từ 2 kWh.'],
 ['Huế|Thừa Thiên Huế','55',start,'Tối đa 1,5 triệu cho hệ mái nhà, thêm tối đa 1,5 triệu cho pin từ 2 kWh.',verify],
 ['Đà Nẵng|Quảng Nam','',start,'Tối đa 3 triệu cho hệ mái nhà, thêm 3 triệu nếu lắp đồng bộ pin từ 3 kWh.',verify],
 ['Quảng Ngãi|Kon Tum','94',start,'Hệ từ 4 kWp được 2 triệu, thêm 2 triệu nếu lắp đồng bộ pin từ 5 kWh.',verify],
 ['Đắk Lắk|Phú Yên','41',start,'Chỉ hộ chưa có điện lưới. Hệ 2,5 kWp kèm pin được xét tối đa 30 hoặc 60 triệu tùy diện.',offgrid,'31/12/2028'],
 ['TP. Hồ Chí Minh|Bình Dương|Bà Rịa - Vũng Tàu','',start,'Hộ nghèo và một số hộ tại Thạnh An, Côn Đảo tối đa 35 triệu. Diện khác đủ điều kiện tối đa 12 triệu.','Xác nhận diện với UBND xã/phường. Nộp Mẫu 01 và giấy tờ theo diện tại một cửa hoặc qua Dịch vụ công.'],
 ['Tây Ninh|Long An','85',start,common+' từ 2 kWh.'],
 ['Vĩnh Long|Bến Tre|Trà Vinh','66','20/11/2026','Biến tần từ 1 kW được 2 triệu, hoặc 4 triệu nếu kèm pin từ 2 kWh.',verify],
 ['Đồng Tháp|Tiền Giang','64','05/01/2027','Hệ từ 1 kWp được 1,5 triệu, thêm 1,5 triệu nếu lắp đồng bộ pin từ 2 kWh.','Nộp đơn kèm hồ sơ tại Trung tâm hành chính công hoặc qua Cổng Dịch vụ công quốc gia để xét duyệt.'],
 ['Cà Mau|Bạc Liêu','72','23/11/2026','Hỗ trợ 3 triệu cho hệ từ 3 kWp có pin lưu trữ.',verify,null],
 ['Gia Lai|Bình Định','107',start,'Chỉ hỗ trợ sản xuất nông nghiệp nơi chưa có điện lưới, tối đa 10 triệu/hệ theo diện tích.',verify,null]
];
const byPlace=new Map();
data.forEach(([names,no,from,detail,process=apply,end=until],i)=>{
 const [province,...aliases]=names.split('|');
 for(const name of [province,...aliases])byPlace.set(name,{province,no,from,detail,process,end,url:sources[i]});
});
const iso=s=>s.split('/').reverse().join('-');
export function support(place,household=true,today=new Date(Date.now()+7*3600000).toISOString().slice(0,10)){
 const p=byPlace.get(place);
 if(!p||(p.end&&today>iso(p.end))||(!household&&p.province!=='Gia Lai'))return null;
 const scope=p.province==='Gia Lai'?'nông nghiệp':'hộ gia đình';
 const dates=p.end?p.from+' – '+p.end:'Từ '+p.from;
 const title='Hỗ trợ '+scope+' · '+p.province+' · '+dates;
 return {...p,title,source:p.no?'NQ '+p.no+'/2026/NQ-HĐND':'Điều kiện'};
}
export function notice(p){
 return p?'<div class="local-aid"><strong>'+p.title+'</strong>'+p.detail+' <a target="_blank" rel="noopener noreferrer" href="'+p.url+'">'+p.source+' ↗</a></div>':'';
}
