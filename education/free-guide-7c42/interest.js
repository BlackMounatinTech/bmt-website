const interestForm=document.querySelector('#interest-form');
interestForm.addEventListener('submit',async event=>{
 event.preventDefault();if(!interestForm.reportValidity())return;
 const button=interestForm.querySelector('button'),status=document.querySelector('#interest-status');
 if(button.disabled)return;button.disabled=true;button.textContent='Sending…';status.textContent='';
 const fields=new FormData(interestForm),payload=Object.fromEntries(fields);payload.consent=fields.get('consent')==='on';
 try{
  const response=await fetch('https://bmt-receipt.onrender.com/trades/interest',{method:'POST',credentials:'omit',headers:{'Content-Type':'application/json'},body:JSON.stringify(payload)});
  const data=await response.json();if(!response.ok||!data.ok)throw Error(data.error||'Couldn’t save your details. Please try again.');
  document.dispatchEvent(new CustomEvent('bmt:guide_interest',{detail:{status:'success'}}));
  interestForm.reset();button.textContent='Interest registered';status.textContent='You’re on the list. Thanks, I’ll be in touch about your trade guide. — Michael';
 }catch(error){document.dispatchEvent(new CustomEvent('bmt:guide_interest',{detail:{status:'error'}}));status.textContent=error instanceof TypeError?'Couldn’t connect. Please try again, or email Michael using the link below.':error.message;button.disabled=false;button.textContent='I’m interested in the paid guide';}
});
