// Average-day estimate. No feed-in revenue. Backup and daily storage are different use cases.
export function size(v){
 const daily=(v.entry==='bill'?v.bill/v.rate:v.energy)/30;
 const day=daily*v.day/100,night=daily-day,prod=v.sun*v.pr/100;
 const backup=v.storage==='backup',shift=v.storage==='night';
 const need=backup?v.load*v.hours:shift?night:0;
 const modules=Math.max(shift?Math.ceil((v.reserve||0)/5.12):0,Math.ceil(need/4.5),backup?Math.ceil(v.load/2.25):0);
 const limit=modules>4;
 const wanted=day+(shift?Math.min(night,modules*4.5)/.9:0);
 const target=v.target>0?v.target:wanted/prod,required=Math.ceil(target*1000/v.wp-1e-9);
 const max=Math.floor(v.roof/v.area+1e-9),count=Math.min(max,required),kw=count*v.wp/1000;
 const gen=kw*prod,used=Math.min(day,gen),stored=shift?Math.min(night,modules*4.5,(gen-used)*.9):0;
 const saving=(used+stored)*30*v.rate;
 const cost=v.quote>0?v.quote:(v.cost>0&&(!modules||v.bcost>0)?kw*v.cost+modules*5.12*v.bcost:0);
 // A 1.15 DC/AC ratio is a planning assumption. Never round a backup load down.
 const ac=Math.max(kw/1.15,backup?v.load:0);
 const one=v.phase==='1',cap=one?[3,3.68,3.8,4,4.6,5,6,8,10,12]:[5,6,8,10,12,15];
 let candidate=cap.find(n=>n>=ac),group=one?1:5,model='';
 if(!modules&&one&&ac<=6){group=18;candidate=[3,3.6,4,4.6,5,6].find(n=>n>=ac)}
 if(!modules&&!one&&ac>15){group=16;candidate=[15,20,25,29.9,30].find(n=>n>=ac)}
 if(candidate&&count&&!limit){
  const code=Number.isInteger(candidate)?candidate.toFixed(1):String(candidate);
  model='MH-HYIV'+code+'-'+({1:'SHE',5:'THE',18:'SL-EU',16:candidate===15?'TH-S4':'TH'})[group];
 }
 let midea='';
 if(!limit&&count){
  const options=one?(modules?[3,3.68,3.8,4,4.6,5,6,8]:[3,3.6,4,4.6,5,6,8,10,12]):(modules?[5,6,8,10,12,15]:[8,10,12,14,15,20,25,29.9,30]);
  const k=options.find(n=>n>=ac);
  if(k)midea=modules?'MEI2-H'+(one?'S':'T')+k+'H-AIO':one?'MEI2-HS'+k+'L':k<15?'M-H'+k+'L':'MEI2-HT'+k+'H';
 }
 return {daily,day,night,need,modules,limit,target,required,max,count,kw,gen,used,stored,saving,cost,years:cost&&saving?cost*1e6/(saving*12):0,ac,candidate,group,model,midea,backup,shift};
}
const clean=s=>s.toLowerCase().normalize('NFD').replace(/[\u0300-\u036f]/g,'').replace(/đ/g,'d').replace(/(\d)[.,](?=\d{3}(?:\D|$))/g,'$1').replace(/(\d),(?=\d)/g,'$1.').replace(/m²/g,'m2');
export function parse(msg){
 const s=clean(msg),p={};
 const val=(key,re,f=1)=>{const m=s.match(re);if(m)p[key]=+m[1]*f};
 val('phase',/([13])\s*pha/);if(p.phase)p.phase=String(p.phase);
 val('roof',/(\d+(?:\.\d+)?)\s*(?:m2|met vuong)/);
 val('day',/(\d+(?:\.\d+)?)\s*%/);
 val('target',/(?:he |lap |cong suat pv |mai |^)(\d+(?:\.\d+)?)\s*kwp?\b/);
 if(/\d\s*kwp\b/.test(s))val('target',/(\d+(?:\.\d+)?)\s*kwp\b/);
 val('reserve',/(?:pin|luu tru|ac quy)\s*(?:can |co |khoang )?(\d+(?:\.\d+)?)\s*kwh/);
 val('wp',/(\d+)\s*wp\b/);
 val('rate',/(?:gia dien|don gia)\s*(\d+)\s*(?:d|vnd|dong)/);
 val('quote',/(?:bao gia|tong von|tron goi|tong chi phi|dau tu)\s*(\d+(?:\.\d+)?)\s*(?:trieu|tr\b)/,1);
 val('energy',/(\d+(?:\.\d+)?)\s*(?:kwh|so dien|chu dien)/);
 if(/(?:pin|luu tru|ac quy)\s*(?:can |co |khoang )?\d+(?:\.\d+)?\s*kwh/.test(s))delete p.energy;
 if(p.reserve!==undefined)val('energy',/(\d+(?:\.\d+)?)\s*kwh\s*(?:\/\s*thang|moi thang)/);
 if(p.energy!==undefined)p.entry='energy';
 val('bill',/(\d+(?:\.\d+)?)\s*(?:trieu|tr\b)/,1e6);
 if(p.bill===undefined)val('bill',/(\d{5,})\s*(?:d|vnd|dong)/);
 if(p.quote!==undefined){delete p.bill;val('bill',/(?:tien dien|hoa don)\s*(\d+(?:\.\d+)?)\s*(?:trieu|tr\b)/,1e6)}
 if(p.bill!==undefined&&!p.energy)p.entry='bill';
 val('load',/(?:tai|du phong|backup|luu dien|chay|can)\s*(?:uu tien |thiet yeu |khoang )?(\d+(?:\.\d+)?)\s*kw\b/);
 val('hours',/(\d+(?:\.\d+)?)\s*(?:gio|tieng|h\b)/);
 if(p.hours!==undefined&&p.load===undefined)val('load',/(\d+(?:\.\d+)?)\s*kw\b/);
 if(/ban dem|buoi toi|dung dem/.test(s)&&!/ban ngay/.test(s)&&p.day!==undefined)p.day=100-p.day;
 if(p.reserve!==undefined||/ban dem|luu tru|dung dem/.test(s))p.storage='night';
 if(/du phong|mat dien|backup/.test(s)||p.hours!==undefined||p.load!==undefined)p.storage='backup';
 if(/khong (can |dung )?(pin|luu tru|du phong)|chi hoa luoi/.test(s))p.storage='none';
 if(/tinh tu dong|tu tinh theo|theo hoa don/.test(s))p.target=0;
 if(/(?:du phong|mat dien|backup)/.test(s)&&!s.includes('kwp')&&!s.includes('he '))delete p.target;
 if(s.includes('midea')!==s.includes('hiconics'))p.brand=s.includes('midea')?'Midea':'Hiconics';
 return {s,p};
}
