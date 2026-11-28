(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[Math.round(100*(1-a/100)+a*b),+((100-a+a*b)/100).toFixed(2)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Kengayishni toʻxtatib yangi guruhni tekshiraman", "Yangi guruhda 4%, eski guruhda 0,5% xato bor.", "Yangi guruh kelishilgan chegaradan oshdi. Guruh tarkibi va xato sababini tekshirish zarur."], ["8 soni 10 dan kichikligi uchun hammaga tarqataman", "Umumiy xato sonlari chalgʻitadi.", "Soʻrovlar soni turlicha. Yangi guruhdagi har soʻrovga toʻgʻri keladigan xato koʻproq."], ["Trafikni qaytarib, bazani avtomatik tiklandi deb hisoblayman", "Yangi soʻrovlar eski versiyaga qaytishi mumkin, mavjud yozuvlar qoladi.", "Arizalar yaxlitligini alohida tekshirish va buzilganlari uchun tuzatish tartibi kerak."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();