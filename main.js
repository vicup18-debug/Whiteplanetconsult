'use strict';
const $ = s => document.querySelector(s);
// Temporary business inbox for testing; switch to info@whiteplanetconsult.org after setup.
const EMAIL = 'whiteplanetconsultltd@gmail.com';
// Business WhatsApp number (international digits only).
const WHATSAPP_NUMBER = '2349100753065';
const nav = $('#nav'), menu = $('.menu');
menu.addEventListener('click', () => {
  const open = nav.classList.toggle('open');
  menu.setAttribute('aria-expanded', String(open));
  menu.querySelector('.sr').textContent = open ? 'Close menu' : 'Open menu';
});
nav.querySelectorAll('a').forEach(a => a.addEventListener('click', () => {
  nav.classList.remove('open'); menu.setAttribute('aria-expanded','false');
  menu.querySelector('.sr').textContent='Open menu';
}));
if ('IntersectionObserver' in window) {
  const links = [...nav.querySelectorAll('a')];
  const observer = new IntersectionObserver(entries => {
    entries.forEach(e => {if(e.isIntersecting)links.forEach(a=>a.classList.toggle('active',a.hash==='#'+e.target.id));});
  },{rootMargin:'-25% 0px -50% 0px'});
  links.map(a => document.querySelector(a.hash)).filter(Boolean).forEach(s=>observer.observe(s));
}
const form = $('#enquiry-form');
function goToEnquiry(service, country, context) {
  if (service) $('#service-select').value=service;
  if (country) $('#destination-select').value=country;
  if (context) {
    const field=form.querySelector('textarea[name="message"]');
    if (!field.value.trim()) field.value=context;
    else if (!field.value.includes(context)) field.value += '\n\n'+context;
  }
  $('#enquiry').scrollIntoView({behavior:'smooth'});
  history.replaceState(null,'','#enquiry');
  form.querySelector('input[name="name"]').focus({preventScroll:true});
}
// Country buttons set only the destination, so visitors choose their own service (or keep one already chosen).
document.querySelectorAll('[data-service],[data-country]').forEach(btn=>btn.addEventListener('click',()=>{
  goToEnquiry(btn.dataset.service,btn.dataset.country);
}));
const date=new Date();
const local=new Date(date.getTime()-date.getTimezoneOffset()*60*1000);
$('#consult-date').min=local.toISOString().slice(0,10);

const guides = {
 study:{label:'Study abroad',title:'Your study abroad starter checklist',service:'Study abroad & admissions',intro:'Before your consultation, take a few moments to think about your goals and current circumstances.',items:['Your highest qualification, subject and academic results.','The degree level or programme you are interested in.','Preferred countries and possible study timelines.','Your estimated tuition and living-cost budget.','Whether you may need language tests, scholarships or other preparation.'],closing:'Institution and visa requirements vary. We can help you identify the relevant requirements during your consultation.'},
 travel:{label:'Visitor visas',title:'Getting ready for a visitor visa enquiry',service:'Visitor visas & tourism',intro:'A clear travel plan makes it easier to discuss the support you may need.',items:['Your intended destination and reason for visiting.','Approximate travel dates and length of stay.','Your proposed accommodation and travel itinerary.','How the trip will be funded.','Previous travel or visa application history to discuss with your adviser.'],closing:'We will discuss the relevant application steps and requested documentation with you.'},
 summer:{label:'Summer schools',title:'Choosing an international summer programme',service:'International summer schools',intro:'A summer programme can be a great way to experience academic learning, culture and personal development.',items:['Your interests and preferred subject or activities.','The participant’s age range and educational level.','Preferred destination and time of year.','Programme duration, accommodation and cost.','Entry requirements and application deadlines.'],closing:'Our team can help you explore suitable options and the next steps.'},
 privacy:{label:'Privacy',title:'Your information',intro:'The enquiry form uses Cloudflare, which also hosts this website, to email your information to White Planet Consult.',items:['Your name, email address, optional phone number, service, destination, preferred date and message are passed through Cloudflare to White Planet Consult’s email inbox when you submit.','This website does not keep its own copy of your enquiry. Cloudflare’s and our email provider’s own privacy terms apply.','White Planet Consult uses your enquiry details to respond and discuss the services you have requested. The chat is an automated, browser-local guide and does not send messages unless you choose to transfer your summary into an enquiry and submit it.','For questions about your personal information, contact whiteplanetconsultltd@gmail.com.'],closing:'A preferred consultation date is a request, not a confirmed appointment.'}
};
const guideDialog=$('#guide-dialog');
document.querySelectorAll('[data-guide]').forEach(btn=>btn.addEventListener('click',()=>{
  const g=guides[btn.dataset.guide];
  $('#guide-label').textContent=g.label;
  $('#guide-title').textContent=g.title;
  const content=$('#guide-content');content.replaceChildren();
  const p=document.createElement('p');p.textContent=g.intro;content.append(p);
  const list=document.createElement('ul');
  g.items.forEach(item=>{const li=document.createElement('li');li.textContent=item;list.append(li);});
  content.append(list);
  const closing=document.createElement('p'); closing.textContent=g.closing; content.append(closing);
  $('#guide-enquiry').hidden=!g.service;
  $('#guide-enquiry').dataset.service=g.service||'';
  guideDialog.showModal();
}));
$('#guide-enquiry').addEventListener('click',()=>{
  const service=$('#guide-enquiry').dataset.service;guideDialog.close();goToEnquiry(service);
});
document.querySelectorAll('dialog .close').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close();}));

// The site's own /api/enquiry address (worker/index.js) emails the enquiry.
// Only report success, or clear the form, once it confirms the email was sent.
const formStatus=$('#form-status'), submitButton=$('#submit-enquiry');
function showStatus(kind,...lines){
  formStatus.hidden=false;
  formStatus.className='form-status '+kind;
  formStatus.replaceChildren(...lines.map(line=>{
    const p=document.createElement('p');p.textContent=line;return p;
  }));
}
function offerDirectContact(data){
  const email=document.createElement('a');
  const body=[
    'Hello White Planet Consult,',
    '',
    'I would like to request a consultation.',
    '',
    'Name: '+(data.name||''),
    'Email: '+(data.email||''),
    'Phone / WhatsApp: '+(data.phone||'Not provided'),
    'Service: '+(data.service||''),
    'Destination: '+(data.destination||'Not decided'),
    'Preferred consultation date: '+(data.date||'Not specified'),
    '',
    'My plans: '+(data.message||'Not specified')
  ].join('\n');
  email.href='mailto:'+EMAIL+'?subject='+encodeURIComponent('New White Planet Consult enquiry: '+data.service)+'&body='+encodeURIComponent(body);
  email.textContent='Open email with my enquiry';email.className='inline-link';
  formStatus.append(email);
  if(WHATSAPP_NUMBER){
    const wa=document.createElement('a');
    wa.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent('Hello White Planet Consult, I would like to make an enquiry.');
    wa.target='_blank';wa.rel='noopener noreferrer';
    wa.textContent='Chat on WhatsApp';wa.className='inline-link';
    formStatus.append(document.createTextNode(' · '),wa);
  }
}
form.addEventListener('submit',async event=>{
  event.preventDefault();
  if(submitButton.disabled)return;
  const formData=new FormData(form), data=Object.fromEntries(formData.entries());
  submitButton.disabled=true;
  showStatus('pending','Sending your enquiry…');
  let problem='';
  try{
    const response=await fetch(form.action,{method:'POST',body:formData,headers:{Accept:'application/json'},signal:AbortSignal.timeout(20000)});
    const result=await response.json();
    if(!result.ok)problem=result.error||'Your enquiry could not be sent just now.';
  }catch{
    problem='We could not confirm that your enquiry was sent.';
  }
  submitButton.disabled=false;
  if(problem){
    showStatus('error',problem,'Your details are still here. You can try again or contact our team directly:');
    offerDirectContact(data);
  }else{
    form.reset();
    showStatus('success','Thank you. Your enquiry has been sent and our team will be in touch.');
  }
});
form.addEventListener('input',()=>{formStatus.hidden=true;});

// Lady White: a local structured guide with a broader knowledge base and conversation context.
const chat=$('#lady-chat'), messages=$('#chat-messages'), replies=$('#quick-replies'), chatInput=$('#chat-input');
const ladyGuide=LadyWhiteGuide.create({email:EMAIL,phone:'+234 910 075 3065'});
function say(text,who='bot'){
  const bubble=document.createElement('div');bubble.className='chat-bubble '+who;bubble.textContent=text;messages.append(bubble);
  messages.scrollTop=messages.scrollHeight;
}
function quick(items){
  replies.replaceChildren();
  items.forEach(item=>{
    const btn=document.createElement('button');btn.type='button';btn.className='quick-reply';btn.textContent=item;
    btn.addEventListener('click',()=>handleMessage(item));replies.append(btn);
  });
  messages.scrollTop=messages.scrollHeight;
}
function renderReply(response){if(response.message)say(response.message);quick(response.replies||[]);}
function initChat(){messages.replaceChildren();renderReply(ladyGuide.reset());}
function setChat(open){
  chat.hidden=!open;
  $('#chat-launcher').hidden=open;
  document.querySelectorAll('.chat-open').forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if(open){if(!messages.children.length)initChat();chatInput.focus();}
}
document.querySelectorAll('.chat-open').forEach(b=>b.addEventListener('click',()=>setChat(true)));
$('#chat-close').addEventListener('click',()=>{setChat(false);$('#chat-launcher').focus();});
$('#chat-reset').addEventListener('click',()=>initChat());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden)setChat(false);});
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();const v=chatInput.value.trim();if(v){chatInput.value='';handleMessage(v);}});
function book(){
  const state=ladyGuide.snapshot();
  setChat(false);
  goToEnquiry(state.service,state.country,ladyGuide.summary());
}
$('#chat-appointment').addEventListener('click',book);
if(WHATSAPP_NUMBER){
  const a=$('#chat-whatsapp');a.hidden=false;a.href='https://wa.me/'+WHATSAPP_NUMBER+'?text='+encodeURIComponent('Hello White Planet Consult, I would like to make an enquiry.');
}
function handleMessage(raw){
  const v=raw.trim().slice(0,300);
  if(!v)return;
  if(/^(start over|new chat|reset|start again|restart)$/i.test(v)){initChat();return;}
  say(v,'user');
  const response=ladyGuide.respond(v);
  renderReply(response);
  if(response.action==='book')book();
  if(response.action==='whatsapp'&&WHATSAPP_NUMBER)window.open($('#chat-whatsapp').href,'_blank','noopener,noreferrer');
}

// Publish only permission-cleared, genuine student testimonials.
// Add approved, redacted screenshot assets and accurate context here when supplied.
// A story can contain a text quote, an image path, a descriptive alt, and a label.
// The section and its menu links stay hidden until at least one story is listed.
const studentStories = [];
const testimonyGallery=$('#testimonial-gallery'), testimonyDialog=$('#testimonial-dialog');
if(studentStories.length){
  document.querySelectorAll('[data-testimonials]').forEach(el=>{el.hidden=false;});
  studentStories.forEach(story=>{
    const card=document.createElement('article');card.className='testimonial-card';
    if(story.image){
      const media=document.createElement('button');media.type='button';media.className='testimonial-media';media.setAttribute('aria-label','Read student testimonial');
      const image=document.createElement('img');image.src=story.image;image.alt=story.alt||'Student testimonial shared with permission';image.loading='lazy';media.append(image);card.append(media);
      media.addEventListener('click',()=>{const full=$('#testimonial-image');full.src=story.image;full.alt=image.alt;$('#testimonial-title').textContent=story.label||'Student story';$('#testimonial-context').textContent=story.context||'';testimonyDialog.showModal();});
    }
    const copy=document.createElement('div');copy.className='testimonial-copy';
    if(story.quote){const quote=document.createElement('blockquote');quote.textContent=story.quote;copy.append(quote);}
    if(story.label){const name=document.createElement('strong');name.textContent=story.label;copy.append(name);}
    if(story.context){const context=document.createElement('p');context.textContent=story.context;copy.append(context);}
    card.append(copy);testimonyGallery.append(card);
  });
}
