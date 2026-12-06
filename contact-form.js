document.getElementById('contact-form').addEventListener('submit',event=>{
  event.preventDefault();
  const form=event.currentTarget;
  if(!form.reportValidity())return;
  const data=new FormData(form);
  const recipient=document.getElementById('contact-email').getAttribute('href');
  const subject='网站联系：'+[data.get('last'),data.get('first')].filter(Boolean).join(' ');
  const body='姓名：'+[data.get('last'),data.get('first')].filter(Boolean).join(' ')+'\n邮箱：'+data.get('email')+'\n\n'+data.get('message');
  window.location.href=recipient+'?subject='+encodeURIComponent(subject)+'&body='+encodeURIComponent(body);
});
