(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[Math.ceil(a*b/60),Math.min(10,Math.max(1,Math.ceil(a*b/60)))];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Startup probe uchun yetarli muddat berish", "Boshlanish jarayoni muddatidan oldin uzilmaydi.", "Startup muvaffaqiyatli tugagach keyingi sogʻliq tekshiruvlari ishlaydi."], ["Ishga tushish vaqtida juda qatʼiy liveness berish", "Indeks qurilishi qayta-qayta uzilishi mumkin.", "Sogʻlom, lekin sekin boshlanadigan nusxa nosoz deb baholanadi."], ["PDBni kuchaytirish", "Boshlangʻich tayyorgarlik boshqarilmaydi.", "PDB ixtiyoriy chiqarishlarga tegishli, jarayonning yuklanish vaqtini belgilamaydi."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();