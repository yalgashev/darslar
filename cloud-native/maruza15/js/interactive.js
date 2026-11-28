(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[2,b||a||2];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Avval manifest va holatni solishtiraman", "3-reviziyada Service porti notoʻgʻri ekanligi aniqlandi.", "2-reviziyaga maqsadli qaytish yoki tuzatilgan yangilanishni testlash uchun dalil bor."], ["Chart versiyasini koʻrib ilova sogʻlom deyman", "Muammo saqlanib qoladi.", "Chart versiyasi joriy qiymatlarni, Pod tayyorligini va haqiqiy HTTP javobini tasdiqlamaydi."], ["Sinov releaseʼini qaytaraman", "Production trafigi oʻzgarmaydi.", "Bir chartdan olingan ikki release mustaqil. Muammoning namespace va release nomini tekshirish kerak."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();