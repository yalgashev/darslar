(() => {
 const inputs=[document.querySelector('#control0'),document.querySelector('#control1')];
 function calculate(){const [a,b]=inputs.map(i=>Number(i.value));const result=[Math.max(0,a-b),a>b?+(120/(a-b)).toFixed(1):"Yoʻl yoʻq"];
 inputs.forEach((input,i)=>document.getElementById('val'+i).textContent=input.value);
 result.forEach((v,i)=>document.getElementById('res'+i).textContent=typeof v==='number'?String(v).replace('.',','):v);}
 inputs.forEach(i=>i.addEventListener('input',calculate));calculate();
 const choices=[["EndpointSlice boʻsh", "Service uchun mos backend aniqlanmagan.", "Pod yorliqlari, Service selektori va namespaceni solishtiring."], ["Manzil bor, port mos emas", "Soʻrov jarayon tinglamaydigan portga borishi mumkin.", "Service targetPort va haqiqiy dastur portini tekshiring."], ["Port va backend mos, siyosat toʻsadi", "Transportga ruxsat yetishmaydi.", "Manbada egress va backendda ingress ruxsatini tekshiring."]], lab=document.querySelector('.decision');
 lab.querySelectorAll('button').forEach((b,i)=>b.addEventListener('click',()=>{
 lab.querySelectorAll('button').forEach(x=>x.setAttribute('aria-pressed',String(x===b)));
 lab.querySelector('.outcome').textContent=choices[i][1];lab.querySelector('.explain').textContent=choices[i][2];}));
 document.querySelectorAll('[data-walk]').forEach(btn=>{let index=-1;const list=btn.closest('figure').querySelector('ol'),items=[...list.children];
 btn.addEventListener('click',()=>{index=(index+1)%items.length;items.forEach((t,i)=>{t.hidden=i!==index});list.hidden=false;btn.textContent=index===items.length-1?'Boshidan koʻrish':'Keyingi qadam';});});
})();