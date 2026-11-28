(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[+(a*0.02).toFixed(2),+(a*0.005+b*0.03).toFixed(2)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Hammasi tezkor qatlamda", "Saqlash oyiga 20 birlikka tushadi.", "Misolda oʻqish uchun qoʻshimcha toʻlov yoʻq. Javob muddati uchun nazorat tiklash sinovi baribir zarur."], ["Hammasi sovuq qatlamda", "Saqlash va 100 GB qaytarish 8 birlikka tushadi.", "Bu narx foydali koʻrinsa ham qatlamning qaytarish vaqti 5 daqiqalik talabga mosligini tekshirish kerak."], ["Murojaat muddatiga qarab ikki qatlam", "Shoshilinch hujjatlar tezkor, qolganlari arxiv qatlamiga oʻtadi.", "Haqiqiy tannarx qatlamlar ulushi va oʻqish naqshiga bogʻliq. Tezkor nusxa hajmi hamda sinov faylini qaytarish muddatini hisobga oling."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();