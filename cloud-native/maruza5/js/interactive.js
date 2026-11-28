(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[5-a,b*[10,90,5,15].slice(a-1).reduce((x,y)=>x+y,0)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Faqat latest tegini yozaman", "Tekshirish paytida teg boshqa tarkibga ishora qilishi mumkin.", "Nom qulay, lekin oʻzgarmas identifikator yetishmaydi."], ["Repozitoriy, digest, platforma va sinov chiqishini saqlayman", "Ishlatilgan tarkib va uning kutilgan xulqi tekshiriladi.", "Digest tarkibni, run natijasi dastur sinovini hujjatlashtiradi."], ["Faqat Dockerfile yuboraman", "Boshqa muhit obrazni qayta qurishi kerak.", "Baza va bogʻliqliklar oʻzgarsa yakuniy tarkib farq qilishi mumkin."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();