(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[20+a+b,a===b?"Teng":a>b?"Katalog":"Reyestr"];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["Portal nusxalarini oshirish", "Modelda tasdiqlar 80/s boʻlib qoladi.", "Tor joy reyestrda; portal quvvati allaqachon kirish oqimiga yetarli."], ["Reyestr spanlari va ulanish navbatini taqqoslash", "Reyestrda kutish vaqti qayerda yigʻilayotganini tekshirasiz.", "Keyin maqsadli oʻzgarishni kichik yuk ostida sinab, natijani qayta oʻlchash mumkin."], ["Faqat kunlik oʻrtachani koʻrish", "Qisqa muddatli navbat kunlik natijada yashirinishi mumkin.", "Hodisa yuz bergan oynaning oʻzida talab, quvvat va kutish taqsimotini solishtiring."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();