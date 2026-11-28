(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[a*40,Math.min(a*40,b)];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Boshqariladigan platforma", "Tizimga xizmat ishlari kamayadi.", "Platforma limitlari va ma’lumotni olib chiqish imkoniyatini tekshiring."], ["IaaS virtual mashina", "OS va kutubxonalar ustidan nazorat saqlanadi.", "Yangilash va navbatchilikni ikki kishiga taqsimlash kerak."], ["Mavjud lokal server", "Kampus ichida toʻgʻridan-toʻgʻri aloqa qoladi.", "Elektr zaxirasi, tiklash va tigʻiz paytdagi quvvatni baholang."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();