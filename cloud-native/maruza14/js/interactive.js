(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[["get","list","delete"][b-1],(b===1||b===2&&a===2)?"Ruxsat bor":"Rad etiladi"];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Xizmat hisobi va namespacedagi pods/list", "Kutilgan oʻqish ishlaydi, oʻchirish uchun huquq yoʻq.", "Boshqa bogʻlanishlar yoʻqligi faraz qilinadi. Ruxsat vazifa va hududga mos."], ["Klaster administratori", "Kuzatuvchi oʻqishi mumkin, lekin boshqa ish yuklarini ham oʻzgartira oladi.", "Vazifa bajarildi degan test ortiqcha vakolatni aniqlamaydi. Salbiy test ham kerak."], ["Role bor, bogʻlanish yoʻq", "Kuzatuvchiga roldagi ruxsat oʻtmaydi.", "Role qoidani saqlaydi, RoleBinding esa uni subyektga bogʻlaydi."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();