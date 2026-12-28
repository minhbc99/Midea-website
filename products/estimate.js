// Illustrative assumptions for the four-step estimate, not a live electricity tariff.
export const area=[6,8,6.5];
export const roofs=['Mái tôn','Mái ngói','Mái bê tông / phẳng'];
export const types=['Gia đình','Kinh doanh','Nhà xưởng'];
export function usage(amount,type){
 if(type)return amount/(type===1?3500:2500);
 let units=0;
 for(const [width,price] of [[50,1984],[50,2050],[100,2380],[100,2998],[100,3350],[Infinity,3460]]){
  const cash=Math.min(amount,width*price);
  units+=cash/price;amount-=cash;if(amount<=0)break;
 }
 return units;
}
export function estimate(x,edit={}){
 const month=usage(x.bill,x.type),daily=month/30,day=daily*(100-x.night)/100;
 const capacity=x.roof/area[x.kind],desired=daily/(x.sun*.8);
 const maxPanels=Math.floor(capacity/.65+1e-8),count=Math.min(maxPanels,edit.count||Math.round(desired/.65));
 const kw=Number((count*.65).toFixed(2)),generation=kw*x.sun*.8;
 const hybrid=edit.storage==null?kw>=5&&x.night>=30&&generation>day:!!edit.storage;
 const demand=hybrid?Math.min(daily-day,generation-day)/.9:0;
 const aim=Math.min(demand,kw*2,50);
 const battery=edit.battery??(hybrid?([5,10,16,20,40,50].find(v=>v>=aim)||50):0);
 const clipped=desired>capacity&&!edit.count,manual=kw>50||!count;
 const base=hybrid?(kw<=5?13.5:kw<=10?13:kw<=20?12.5:kw<=30?12:11.5):(kw<=5?7.5:kw<=10?7.2:7);
 const factor=x.phase===3?(kw<=10?1.08:kw<=20?1.05:1):1;
 const gross=kw*(base*factor+[0,2.2,2][x.kind])+2.82*(hybrid?battery-kw*2:0);
 const fixed=!manual&&!hybrid&&kw<=3.5;
 const price=manual?[]:fixed?[30,30]:[.95,1.05].map(k=>Math.round(gross*k));
 const direct=Math.min(day,generation);
 const nightUse=hybrid?Math.min(daily-day,battery*.9,Math.max(0,generation-direct)*.9):0;
 const offset=Math.min(month,(direct+nightUse)*30);
 const savings=Math.min(x.bill,Math.round(x.bill*offset/month)),annual=savings*12;
 const growth=t=>annual*Math.expm1(t*Math.log1p(.05))/.05;
 const payback=annual?price.map(p=>Math.log1p(.05*p*1e6/annual)/Math.log1p(.05)):[];
 return {month,day,daily,capacity,desired,maxPanels,count,kw,generation,hybrid,battery,clipped,manual,price,offset,savings,annual,growth,payback,demand,co2:offset*12*.6592/1000};
}
