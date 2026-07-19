const DISHES=[
 {id:'pho',name:'Phở bò',icon:'🍜',time:6,price:28,xp:12,level:1},
 {id:'com',name:'Cơm sườn',icon:'🍛',time:8,price:36,xp:16,level:1},
 {id:'mi',name:'Mì xào',icon:'🍝',time:10,price:45,xp:20,level:2},
 {id:'banh',name:'Bánh ngọt',icon:'🍰',time:12,price:58,xp:26,level:3},
 {id:'nuoc',name:'Nước dâu',icon:'🍹',time:7,price:32,xp:14,level:2}
];
const GUESTS=['👦🏻','👧🏻','👨🏻','👩🏻','🧑🏻','👵🏻'];
let game={coins:180,xp:0,level:1,kitchen:1,service:1,served:0};
try{game={...game,...JSON.parse(localStorage.getItem('bep-vui-ve-save')||'{}')}}catch{}
let tables=[{id:1,guest:'👦🏻',dish:'pho',patience:100,state:'waiting'},{id:2,guest:'👧🏻',dish:'com',patience:100,state:'waiting'},{id:3,guest:'👨🏻',dish:'nuoc',patience:100,state:'waiting'}];
let cooking=[],ready=[],toastTimer,sound=true;
const $=s=>document.querySelector(s);
const dish=id=>DISHES.find(d=>d.id===id);
function save(){localStorage.setItem('bep-vui-ve-save',JSON.stringify(game))}
function toast(text){const el=$('#toast');el.textContent=text;el.style.display='block';clearTimeout(toastTimer);toastTimer=setTimeout(()=>el.style.display='none',2300)}
function hud(){
 const need=game.level*100;$('#level').textContent=game.level;$('#coins').textContent=game.coins.toLocaleString('vi-VN');
 $('#xp-text').textContent=`${game.xp}/${need}`;$('#xp-bar').style.width=`${Math.min(100,game.xp/need*100)}%`;$('#served').textContent=`🏆 ${game.served}`;
 $('#upgrade-kitchen').innerHTML=`⬆ Bếp Lv.${game.kitchen}<small>${game.kitchen<5?game.kitchen*120+' xu':'MAX'}</small>`;
 $('#upgrade-service').innerHTML=`⚡ Phục vụ Lv.${game.service}<small>${game.service<5?game.service*120+' xu':'MAX'}</small>`;save();
}
function renderTables(){
 $('#tables').innerHTML=tables.map(t=>{const d=dish(t.dish),can=ready.includes(t.dish);return `<button class="table ${can?'ready':''} ${t.state}" data-table="${t.id}"><div class="bubble">${t.state==='served'?'😋':d.icon}<small>${t.state==='served'?'Ngon quá!':d.name}</small></div><div class="guest">${t.guest}</div><div class="furniture">🍽️</div><div class="patience"><i style="width:${t.patience}%"></i></div>${can?'<span class="serve-tip">PHỤC VỤ!</span>':''}</button>`}).join('');
 document.querySelectorAll('[data-table]').forEach(b=>b.onclick=()=>serve(+b.dataset.table));
}
function renderMenu(){
 const orders=tables.filter(t=>t.state==='waiting').map(t=>t.dish);
 $('#dish-list').innerHTML=DISHES.map(d=>{const locked=game.level<d.level,active=orders.includes(d.id);return `<button class="dish-card ${active?'ordered':''}" data-dish="${d.id}" ${locked?'disabled':''}><span class="dish-level">Lv.${d.level}</span><span class="dish-icon">${locked?'🔒':d.icon}</span><b>${d.name}</b><small>⏱ ${d.time}s · 🪙 ${d.price}</small>${active?'<em>KHÁCH ĐANG GỌI</em>':''}</button>`}).join('');
 document.querySelectorAll('[data-dish]').forEach(b=>b.onclick=()=>cook(b.dataset.dish));
}
function renderKitchen(){
 const now=Date.now(),slots=game.kitchen+1;
 $('#cook-slots').innerHTML=Array.from({length:slots},(_,i)=>{const c=cooking[i];if(!c)return '<div class="cook-slot"><span>🔥</span><b>Trống</b></div>';const d=dish(c.dish),left=Math.max(0,c.finish-now);return `<div class="cook-slot busy"><span>${d.icon}</span><b>${Math.ceil(left/1000)}s</b><i><em style="width:${100-left/c.duration*100}%"></em></i></div>`}).join('');
 $('#ready-tray').innerHTML=ready.length?ready.map(id=>`<span>${dish(id).icon}</span>`).join(''):'<small>Chưa có món</small>';
}
function cook(id){
 const d=dish(id),orders=tables.filter(t=>t.state==='waiting').map(t=>t.dish);
 if(!orders.includes(id))return toast('Chưa có khách gọi món này!');
 if(cooking.length>=game.kitchen+1)return toast('Bếp đang đầy, hãy chờ một chút!');
 if(cooking.some(c=>c.dish===id)||ready.includes(id))return toast('Món này đang được chuẩn bị rồi!');
 const duration=Math.max(2500,d.time*1000*(1-(game.kitchen-1)*.12));cooking.push({dish:id,finish:Date.now()+duration,duration});toast(`Đang nấu ${d.name}...`);renderKitchen();
}
function serve(id){
 const t=tables.find(t=>t.id===id),idx=ready.indexOf(t.dish);if(idx<0)return toast('Hãy nấu đúng món khách đang gọi!');
 const d=dish(t.dish);ready.splice(idx,1);t.state='served';let bonus=0;game.xp+=d.xp;if(game.xp>=game.level*100){game.xp-=game.level*100;game.level++;game.coins+=100;bonus=100}game.coins+=d.price;game.served++;
 toast(`Tuyệt vời! +${d.price} xu +${d.xp} XP${bonus?' • Lên cấp!':''}`);hud();renderTables();renderMenu();renderKitchen();
 setTimeout(()=>{Object.assign(t,{guest:GUESTS[Math.floor(Math.random()*GUESTS.length)],dish:DISHES[Math.floor(Math.random()*Math.min(DISHES.length,game.level+2))].id,patience:100,state:'waiting'});renderTables();renderMenu()},1200/game.service);
}
function upgrade(type){const level=game[type],cost=120*level;if(level>=5)return toast('Đã đạt cấp tối đa!');if(game.coins<cost)return toast(`Bạn cần ${cost} xu để nâng cấp!`);game.coins-=cost;game[type]++;hud();renderKitchen();toast(type==='kitchen'?'Bếp nấu nhanh hơn và thêm ô nấu!':'Phục vụ nhanh hơn!')}
$('#upgrade-kitchen').onclick=()=>upgrade('kitchen');$('#upgrade-service').onclick=()=>upgrade('service');
$('#sound').onclick=()=>{$('#sound').textContent=(sound=!sound)?'🔊':'🔇'};$('#save-info').onclick=()=>toast('Tiến trình được lưu tự động trên thiết bị này.');
setInterval(()=>{const now=Date.now(),done=cooking.filter(c=>c.finish<=now);if(done.length){ready.push(...done.map(c=>c.dish));cooking=cooking.filter(c=>c.finish>now);toast(`Món ${dish(done[0].dish).name} đã sẵn sàng!`);renderTables()}tables.forEach(t=>{if(t.state==='waiting')t.patience=Math.max(8,t.patience-.45)});renderKitchen();renderTables()},300);
hud();renderTables();renderMenu();renderKitchen();setTimeout(()=>$('#toast').style.display='none',2400);
