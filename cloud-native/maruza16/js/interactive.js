(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[Math.max(0,b-a),Math.max(0,a-b)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Rejani hozircha saqlab sababini aniqlayman", "Diskning manzili yoki uning talab qilingan xususiyati oʻzgarganini izlash mumkin.", "Muammo sababi, maʼlumot taqdiri va qayta olingan reja tekshirilgach qaror qilinadi."], ["Yorliq kichik oʻzgarish deb apply qilaman", "Rejadagi boshqa amallar ham bajarilishi mumkin.", "Git satrlari soni infratuzilma oqibatini oʻlchamaydi."], ["Rejani koʻrmasdan state faylini oʻchiraman", "Mavjud disk bilan konfiguratsiya aloqasini yoʻqotish xavfi bor.", "State muammoning sababini tushunmasdan tozalanadigan vaqtinchalik fayl emas."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();