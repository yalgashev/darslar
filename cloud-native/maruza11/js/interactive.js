(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[b>=a?"Ha":"Yoʻq",b-a];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Konteynerning yoziladigan qatlami", "Yangi konteynerda yozuv kafolatlanmaydi.", "Qatlam avvalgi konteynerga tegishli."], ["Podga tegishli emptyDir", "Yangi Pod yangi vaqtinchalik saqlash hajmi oladi.", "Bitta Pod ichidagi restart va Podning almashtirilishi turli hodisa."], ["Doimiy PVCga ulangan katalog", "Oldingi yozuv qayta topilishi mumkin.", "Amaldagi sinf va saqlash tizimi ishlashi, aynan shu PVC ulanishi va ilova toʻgʻri yoʻlga yozishi talab etiladi."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();