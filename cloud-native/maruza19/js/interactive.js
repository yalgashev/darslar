(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[a,a-b];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Yangisini hammaga chiqarish", "Yuqori xato ulushiga ega versiya taʼsir doirasini kengaytirasiz.", "Guruhlar orasida 3% va 0,2% tafovut bor. Kengaytirishdan avval uni tekshirish kerak."], ["Kengaytirishni toʻxtatib, guruhdagi taʼsirni kamaytirish", "Qolgan talabalar barqaror versiyada qoladi.", "Yangi guruh izlari va konfiguratsiya farqini saqlang. Trafik qaytgach, haqiqiy tasdiqlar tiklanganini oʻlchang."], ["Barcha xizmatlarni oʻchirib qoʻyish", "Sogʻlom xizmat olayotgan koʻpchilik ham tanlov qila olmaydi.", "Dalil taʼsirni yangi guruhda koʻrsatmoqda; oldingi versiyaga qaytish imkonini avval baholang."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();