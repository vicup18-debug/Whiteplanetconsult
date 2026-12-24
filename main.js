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
// Escape closes the phone menu and returns focus to its button.
nav.addEventListener('keydown', e => {
  if (e.key === 'Escape' && nav.classList.contains('open')) { menu.click(); menu.focus(); }
});

// Kept in this browser tab only. Storage can be switched off, so it must never break a page.
const tabStore = {
  get(key) { try { return JSON.parse(sessionStorage.getItem(key)); } catch { return null; } },
  set(key, value) { try { sessionStorage.setItem(key, JSON.stringify(value)); return true; } catch { return false; } },
  remove(key) { try { sessionStorage.removeItem(key); } catch {} }
};

// The enquiry form is on the contact page only.
const form = $('[data-enquiry-form]');
function selectOption(select, value) {
  if (value && [...select.options].some(option => option.value === value)) select.value = value;
}
function fillEnquiry({service, country, context}) {
  selectOption($('#service-select'), service);
  selectOption($('#destination-select'), country);
  if (context) {
    const field=form.querySelector('textarea[name="message"]');
    if (!field.value.trim()) field.value=context;
    else if (!field.value.includes(context)) field.value += '\n\n'+context;
  }
}
// Opens the form with the visitor's chat answers filled in, from whichever page they are on.
function goToEnquiry(enquiry) {
  if (form) {
    fillEnquiry(enquiry);
    form.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'});
    form.querySelector('input[name="name"]').focus({preventScroll:true});
    return;
  }
  const params = new URLSearchParams();
  if (!tabStore.set('wpc-enquiry', enquiry)) {
    if (enquiry.service) params.set('service', enquiry.service);
    if (enquiry.country) params.set('destination', enquiry.country);
  }
  location.href = '/contact' + (params.size ? '?' + params : '') + '#enquiry';
}
document.querySelectorAll('dialog .close').forEach(btn=>btn.addEventListener('click',()=>btn.closest('dialog').close()));
document.querySelectorAll('dialog').forEach(d=>d.addEventListener('click',e=>{if(e.target===d)d.close();}));

if (form) {
  const date=new Date();
  const local=new Date(date.getTime()-date.getTimezoneOffset()*60*1000);
  $('#consult-date').min=local.toISOString().slice(0,10);

  // Service and country links carry the visitor's choice, such as /contact?destination=Canada.
  const params=new URLSearchParams(location.search);
  fillEnquiry({service:params.get('service'),country:params.get('destination')});
  const saved=tabStore.get('wpc-enquiry');
  if(saved){tabStore.remove('wpc-enquiry');fillEnquiry(saved);}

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
}

// Lady White: a local structured guide with a broader knowledge base and conversation context.
document.body.insertAdjacentHTML('beforeend', `
<button type="button" id="chat-launcher" class="chat-launcher chat-open" aria-controls="lady-chat" aria-expanded="false"><span class="chat-avatar"><img src="/assets/lady-white-avatar.webp" width="240" height="240" alt=""></span><span><strong>Chat with Lady White</strong><small>How can I help?</small></span></button>
<section id="lady-chat" class="lady-chat" aria-label="Chat with Lady White" hidden>
 <div class="chat-header">
  <span class="chat-avatar"><img src="/assets/lady-white-avatar.webp" width="240" height="240" alt=""></span>
  <div><strong>Lady White</strong><small>Virtual education &amp; travel guide</small></div>
  <button type="button" id="chat-reset" class="chat-control" aria-label="Start a new chat" title="Start a new chat">↻</button>
  <button type="button" id="chat-close" class="chat-control" aria-label="Close chat">×</button>
 </div>
 <div class="chat-messages" id="chat-messages" role="log" aria-live="polite" aria-relevant="additions"></div>
 <div class="quick-replies" id="quick-replies"></div>
 <form id="chat-form" class="chat-entry"><label class="sr" for="chat-input">Type your message</label><input id="chat-input" autocomplete="off" placeholder="Ask Lady White a question…" maxlength="300"><button type="submit" aria-label="Send chat message" class="chat-send">Send</button></form>
 <div class="chat-foot"><button type="button" id="chat-appointment" class="inline-link">Request a consultation</button><a id="chat-whatsapp" hidden target="_blank" rel="noopener noreferrer">Chat on WhatsApp</a><span>Automated guidance</span></div>
</section>`);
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
// The visitor's own messages are remembered so the chat carries on from page to page.
let chatLog=[];
function initChat(){
  chatLog=[];tabStore.remove('wpc-chat');
  messages.replaceChildren();renderReply(ladyGuide.reset());
}
function resumeChat(){
  const saved=tabStore.get('wpc-chat');
  initChat();
  if(!Array.isArray(saved)||!saved.length)return;
  chatLog=saved.map(String);tabStore.set('wpc-chat',chatLog);
  let last;
  chatLog.forEach(text=>{say(text,'user');last=ladyGuide.respond(text);if(last.message)say(last.message);});
  quick(last.replies||[]);
}
function setChat(open){
  chat.hidden=!open;
  $('#chat-launcher').hidden=open;
  document.querySelectorAll('.chat-open').forEach(b=>b.setAttribute('aria-expanded',String(open)));
  if(open){if(!messages.children.length)resumeChat();chatInput.focus();}
}
document.querySelectorAll('.chat-open').forEach(b=>b.addEventListener('click',()=>setChat(true)));
$('#chat-close').addEventListener('click',()=>{setChat(false);$('#chat-launcher').focus();});
$('#chat-reset').addEventListener('click',()=>initChat());
document.addEventListener('keydown',e=>{if(e.key==='Escape'&&!chat.hidden)setChat(false);});
$('#chat-form').addEventListener('submit',e=>{e.preventDefault();const v=chatInput.value.trim();if(v){chatInput.value='';handleMessage(v);}});
function book(){
  const state=ladyGuide.snapshot();
  setChat(false);
  goToEnquiry({service:state.service,country:state.country,context:ladyGuide.summary()});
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
  chatLog.push(v);tabStore.set('wpc-chat',chatLog);
  const response=ladyGuide.respond(v);
  renderReply(response);
  if(response.action==='book')book();
  if(response.action==='whatsapp'&&WHATSAPP_NUMBER)window.open($('#chat-whatsapp').href,'_blank','noopener,noreferrer');
}

// Publish only permission-cleared, genuine student testimonials.
// Add approved, redacted screenshot assets and accurate context here when supplied.
// A story can contain a text quote, an image path, a descriptive alt, and a label.
// The testimonials page and its menu links stay hidden until at least one story is listed.
// When adding the first story, also remove the "noindex" line from testimonials.html
// and add the page to sitemap.xml.
const studentStories = [];
const testimonyGallery=$('#testimonial-gallery'), testimonyDialog=$('#testimonial-dialog');
if(studentStories.length)document.querySelectorAll('[data-testimonials]').forEach(el=>{el.hidden=false;});
if(testimonyGallery&&!studentStories.length)location.replace('/');
if(testimonyGallery){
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
