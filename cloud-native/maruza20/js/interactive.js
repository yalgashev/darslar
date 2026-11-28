(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[+(a*b/1000).toFixed(2),Math.ceil(a*b/1000)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Hodisa, navbat va idempotent funksiya", "Kutish boshqariladi, qayta urinish bir xil natijaga keladi.", "Noyob kalitni bazaga, PDFni obyektga yozing. Eng eski xabarning yoshi bilan xizmat tezligini kuzating."], ["Doimiy konteyner ishchilari", "Tayyor ishchilar darhol ishlaydi, boʻsh vaqtda ham sigʻim ajratiladi.", "Davomli yuk yoki barqaror kechikish talabi boʻlsa oqlanishi mumkin. Bu variantda ham idempotentlik zarur."], ["Sinxron funksiya va faqat mahalliy fayl", "Chaqiriq uzilganda talabaning natijasi topilmasligi mumkin.", "Mijozning kutishi bilan ishlovni ajrating, maʼlumotni tashqi xizmatga yozing va holat uchun murojaat raqamini qaytaring."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();