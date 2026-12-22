// Lady White's browser-local conversation guide. All guidance is general; no live policy,
// fee, admissions or visa decisions are inferred. No conversation data leaves the browser.
(function(root, factory) {
  const api = factory();
  if (typeof module === 'object' && module.exports) module.exports = api;
  else root.LadyWhiteGuide = api;
})(typeof globalThis !== 'undefined' ? globalThis : this, function() {
  'use strict';
  const services = {
    study: 'Study abroad & admissions',
    travel: 'Visitor visas & tourism',
    summer: 'International summer schools',
    other: 'Other / not sure yet'
  };
  const destinations = [
    ['United Kingdom', /\b(united kingdom|uk|u\.k\.?|britain|england|scotland|london|wales|british)\b/i],
    ['United States', /\b(united states(?: of america)?|usa|u\.s\.a\.?|america|american)\b/i],
    ['Canada', /\b(canada|canadian)\b/i], ['Australia', /\b(australia|australian)\b/i],
    ['Dubai (UAE)', /\b(dubai|uae|united arab emirates)\b/i], ['Malaysia', /\b(malaysia|malaysian)\b/i],
    ['Italy', /\b(italy|italian)\b/i], ['Netherlands', /\b(netherlands|holland|dutch)\b/i],
    ['Ireland', /\b(ireland|irish)\b/i], ['Austria', /\b(austria|austrian)\b/i],
    ['Spain', /\b(spain|spanish)\b/i], ['Hungary', /\b(hungary|hungarian)\b/i],
    ['France', /\b(france|french)\b/i], ['Germany', /\b(germany|german)\b/i],
    ['Europe (undecided)', /\b(europe|european|schengen)\b/i]
  ];
  const introOptions = ['Study abroad','Visitor visa','Summer schools','Popular questions','Book a consultation','WhatsApp'];
  const countryChoices = ['UK','USA','Canada','Europe','Australia','Dubai','Malaysia','Not decided yet'];
  const euroChoices = ['Italy','Netherlands','Ireland','Austria','Spain','Hungary','France','Germany','Not decided yet'];
  const levelChoices = ['Undergraduate','Master’s','PhD','Foundation / pathway','Not sure yet'];
  const timeChoices = ['As soon as possible','Next 3–6 months','Next academic intake','Still exploring'];
  const handoffChoices = ['Book a consultation','WhatsApp','Ask another question'];
  const topicChoices = ['Scholarships','Admission requirements','IELTS / English tests','Visa refusals','Fees and costs','Visitor visas','Summer schools','Book a consultation'];

  const normal = value => String(value || '').toLowerCase().replace(/[’‘]/g, "'").replace(/\s+/g, ' ').trim();
  const namedCountry = raw => {
    if (/^us\.?$/i.test(raw.trim()) || /\bUS\b/.test(raw) || /\b(?:in|to|for|the)\s+u\.s\.?\b/i.test(raw)) return 'United States';
    return destinations.find(([, re]) => re.test(raw))?.[0] || '';
  };
  const specificCountry = raw => namedCountry(raw) || (/^(not sure(?: yet)?|not decided(?: yet)?|undecided|help me choose|any country|no preference)$/i.test(raw.trim()) ? 'Not decided yet' : '');
  function inferService(t) {
    if (/\b(summer school|summer camp|summer programme|summer program|cultural exchange)s?\b/.test(t)) return services.summer;
    if (/\b(student visa|study permit|study visa|study abroad|study|studying|student|students|admission|university|universities|scholarship|course|degree|masters?|bachelor|undergrad(?:uate)?|postgrad(?:uate)?|phd|hnd|ielts|toefl|pte|research programme)\b/.test(t)) return services.study;
    if (/\b(visitor|visit|visiting|tourist|tourism|holiday|vacation|business trip|travel|conference|family visit|flight|invitation letter|schengen visa)\b/.test(t)) return services.travel;
    if (/^(other|other service|other \/ not sure yet)$/.test(t)) return services.other;
    return '';
  }
  function levelOf(t) {
    if (/\b(ph\.?d|doctorate|doctoral)\b/.test(t)) return 'PhD';
    if (/\b(master'?s?|msc|ma degree|mba|mres|mph|postgrad(?:uate)?)\b/.test(t)) return 'Master’s / postgraduate';
    if (/\b(bachelor'?s?|bsc|undergrad(?:uate)?|first degree)\b/.test(t)) return 'Undergraduate';
    if (/\b(foundation|pathway|pre-master'?s?|pre masters?)\b/.test(t)) return 'Foundation / pathway';
    if (/^(not sure(?: yet)?|undecided|not decided(?: yet)?)$/.test(t)) return 'Not decided yet';
    return '';
  }

  // Ordered by specificity so a question about a student visa bank statement is not
  // mistaken for a generic visa or study request. Responses avoid unsupported guarantees.
  const rules = [
    {id:'identity',match:/\b(who are you|what are you|are you (?:a bot|ai|artificial intelligence)|are you real|are you human|your name)\b/,answer:()=>'I’m Lady White, White Planet Consult’s automated education and travel guide. I can answer common questions, help you explore options and connect you with our human advisers.'},
    {id:'privacy',match:/\b(privacy|private|safe to share|data protection|passport number|bank account|password|confidential|personal information)\b/,answer:()=>'Please don’t share passport numbers, bank details, passwords or sensitive documents here. I can discuss your general plans. If you choose to request a consultation, share only the details needed for the team to respond.'},
    {id:'experience',match:/\b(trust|legit|legitimate|registered|registration number|scam|how long have you|experience|who is white planet|about white planet|where are you based|who owns)\b/,answer:()=> 'White Planet Consult is based in Abuja, Nigeria, and is built on more than seven years of professional experience in international education and student recruitment. Our team can explain our services and provide verified business information during a consultation.'},
    {id:'opening',match:/\b(opening hours|business hours|office hours|when are you open|when can i call|reply time|response time|working hours)\b/,answer:()=> 'You can send an enquiry at any time. Our team will respond when available and confirm consultation arrangements. Contact our official WhatsApp if your enquiry is time-sensitive.'},
    {id:'contact',match:/\b(contact|telephone|phone number|email address|email|whatsapp number|your whatsapp|whatsapp contact|where is your office|office address|location|where are you located)\b/,answer:ctx=>'You can reach White Planet Consult at '+ctx.email+' or on WhatsApp ('+ctx.phone+'). We’re based in Abuja, Nigeria. Use the WhatsApp or consultation option below to speak with the team.'},
    {id:'consultationFees',match:/\b(free consultation|service fees?|do you charge|how much do you charge|consultation (?:fee|fees|cost|price)|(?:cost|price|fee) of (?:a )?consultation|how much.*consultation|paid consultation|is consultation free)\b/,answer:()=> 'Our team will explain any applicable consultation or service fees before you commit. I can help you request a consultation, but I don’t have an approved fee schedule to quote.'},
    {id:'consultation',match:/\b(how (?:do|can) i (?:book|schedule|request)|how does (?:the )?consultation work|what happens (?:during|after) (?:the|a) consultation|is (?:the )?appointment confirmed|how to book|how to make an appointment)\b/,answer:()=> 'Choose a preferred date in the consultation request form and tell us what you need help with. Our team will contact you to confirm the appointment and discuss next steps. Selecting a date does not automatically confirm a booking.'},
    {id:'human',match:/\b(speak (?:to|with) (?:a |an |your |the )?(?:human|advis[oe]r|person|team|representative|someone)|talk (?:to|with) (?:a |an |your |the )?(?:human|advis[oe]r|person|team|representative|someone)|human support|real person|customer support)\b/,answer:()=> 'Absolutely. Choose WhatsApp to message the White Planet Consult team directly, or request a consultation so someone can contact you and discuss your needs.'},
    {id:'social',match:/\b(instagram|facebook|tiktok|social media|follow you|follow your page)\b/,answer:()=> 'You can follow White Planet Consult on Instagram, Facebook and TikTok. The official clickable profile links are in our website’s contact section.'},
    {id:'services',match:/\b(what (?:do|does) (?:you|white planet consult) (?:do|offer)|what services|your services|services do you|what can you help|how can you help|what do you specialise|what do you specialize)\b/,answer:()=> 'We support study abroad and university applications, visitor visa and tourism enquiries, flight and accommodation assistance, and international summer school programmes. Which of these would you like to explore?'},
    {id:'unavailable',match:/\b(permanent residency|permanent residence|golden visas?|citizenship|real estate|investment visas?|work permits?|work visas?|employment visas?|job placement|asylum|immigration jobs)\b/,answer:()=> 'Our current services focus on international education, visitor visa and tourism support, and international summer schools. We don’t advertise that service. If your situation is unusual, a team member can help clarify our scope.'},
    {id:'guarantee',match:/\b(guarantee|guaranteed|100%|sure visa|assured visa|success rate|will i definitely get|guarantee admission)\b/,answer:()=> 'We can help you prepare a carefully considered application, but no consultancy can guarantee admission or a visa decision. The relevant institution or authority makes the final decision.'},
    {id:'deception',match:/\b(fake (?:documents?|bank statement|admission|certificate)|forg(?:e|ed|ery)|hide (?:a |my |the )?(?:visa )?refusal|misrepresent|false documents|buy bank statement|lie on|conceal)\b/,answer:()=> 'White Planet Consult supports truthful applications using genuine information and documents. Our team can discuss legitimate ways to prepare your application and address any difficult circumstances.'},
    {id:'refusal',match:/\b(refus(?:al|ed|e)|denied|reject(?:ed|ion)|visa fail|previous refusal|refusals|reapply|re-applying)\b/,answer:()=> 'A previous refusal does not tell us the outcome of a new application. Our advisers can review the refusal reason and your current circumstances, discuss what may need strengthening, and help you plan the next step. Please don’t paste sensitive documents into this chat.'},
    {id:'scholarship',match:/\b(scholarship|scholarships|bursary|bursaries|full[- ]ride|fully funded|funded programme|funded program|financial aid|tuition discount|grant|tuition waiver)\b/,answer:ctx=>'Scholarship availability depends on the institution, programme, intake and your academic profile'+(ctx.country?' for '+ctx.country:'')+'. Some awards are partial and others have additional criteria. We can help you identify opportunities and check the official deadlines; an award is not guaranteed.'},
    {id:'loans',match:/\b(student loan|education loan|study loan|funding loan|finance my study|loan|installment|instalment|payment plan)\b/,answer:()=> 'Some institutions or independent providers may offer payment or financing options, but eligibility and terms vary. Our team can help you identify where to check before you make any commitment. We cannot promise funding or a loan.'},
    {id:'english',match:/\b(ielts|toefl|pte|duolingo|english (?:test|tests|language|proficiency)|medium of instruction|moi|waec english|neco english|without english|language test|english waiver)\b/,answer:ctx=>'English-language requirements vary by institution, course and destination'+(ctx.country?' ('+ctx.country+')':'')+'. Some institutions consider alternative evidence of English proficiency; others require an accepted test. We can check the relevant school and programme requirements with you.'},
    {id:'hnd',match:/\b(hnd|ond|nd qualification|third class|2:2|second class lower|low (?:gpa|cgpa|grade|grades)|pass degree|polytechnic|ordinary diploma|top-up|top up|bad grades|poor grades)\b/,answer:()=> 'Your previous qualification, grades, learning experience and intended programme all matter. Some institutions may consider alternative routes such as a pathway or top-up, depending on their entry criteria. Tell our advisers what you studied and your preferred destination so we can explore realistic options.'},
    {id:'gap',match:/\b(study gap|gap year|gap in (?:my )?studies|graduated.*years ago|too old|age limit|mature student|age restriction|older student|age requirement|work experience instead)\b/,answer:()=> 'A study gap or age alone is not enough to assess your options. The institution and relevant authorities may consider your qualifications, experience, proposed course and circumstances. Our advisers can discuss suitable routes and how to explain your background accurately.'},
    {id:'summerAge',match:/\b(summer school|summer camp|summer programme|summer program|school holiday programme|holiday camp|summer course)\b.*\b(age|year old|year-old|child|children|teen|kid|parent|guardian)\b|\b(age|year old|year-old|child|children|teen|parent|guardian)\b.*\b(summer school|summer camp|summer programme|summer program)\b/,answer:()=> 'Summer programmes have different age groups, eligibility criteria, supervision arrangements and costs. A parent or guardian can contact us to discuss the participant’s age range, interests and destination; please don’t share a child’s personal details in this chat.'},
    {id:'dependants',match:/\b(depend(?:ant|ent)s?|spouse|husband|wife|children|family accompany|bring (?:my |your )?family|bring (?:my |your )?child|travel with (?:my )?family)\b/,answer:ctx=>'Rules and options for accompanying family members vary by country, programme and individual circumstances. '+(ctx.country?'For '+ctx.country+', ':'')+'Our team can help you check the current official information before you make family travel plans.'},
    {id:'work',match:/\b(work (?:and study|while studying|during study|part time|part-time|as a student)|part[- ]time (?:job|work)|student jobs?|working hours|can i work|earn while studying|work after (?:study|graduation)|post[- ]study work)\b/,answer:()=> 'Student work permissions and post-study options vary with the destination, programme and immigration status. Please do not rely on part-time work to fund essential costs without checking the current official rules. Our advisers can help you identify the relevant sources.'},
    {id:'funds',match:/\b(bank statement|proof of funds|proof of fund|financial evidence|financial requirement|sponsor|sponsorship|show money|maintenance funds|bank balance|blocked account)\b/,answer:()=> 'Financial evidence requirements depend on the destination, application type and personal circumstances. Common discussion points include how you plan to cover tuition, living costs or travel, and who is funding you. Never send bank details or account statements in this chat; our team can explain the appropriate documentation route.'},
    {id:'deposit',match:/\b(tuition deposit|school deposit|admission deposit|refund|deposit|cas fee|pay tuition|pay school fees|withdraw(?:al)?|cancell?ation)\b/,answer:()=> 'Deposit amounts, payment deadlines and refund conditions are set by the relevant institution or provider. Our advisers can help you understand the written conditions before you pay. Always confirm official payment instructions and keep receipts.'},
    {id:'payments',match:/\b(pay(?:ment)? (?:method|methods|online|you|white planet|consultancy|your fee)|how (?:do|can) i pay|how to pay|payment details|bank transfer|account number|pay in naira)\b/,answer:()=> 'Please confirm all charges and approved payment instructions directly with the White Planet Consult team before sending money. I do not provide bank account details or accept payments in this chat.'},
    {id:'fees',match:/\b(fee|fees|costs?|price|pricing|budget|afford|affordable|cheap|cheapest|how much|expenses|tuition|living cost|cost of living|charges|charge)\b/,answer:ctx=>'Total costs can include tuition or programme fees, application costs, travel and living expenses. '+(ctx.country?'For '+ctx.country+', the amount will depend on your particular route. ':'')+'We can help you compare options based on your budget. I won’t guess a fee or exchange rate; our advisers can provide confirmed information.'},
    {id:'transcripts',match:/\b(transcript|transcripts|academic record|reference letter|recommendation letter|certificate|certificates|statement of result|academic references)\b/,answer:()=> 'Institutions often ask for evidence of your academic background, and some also request references. The precise requirements depend on the course and institution. We can help you make a checklist and clarify how documents should be submitted.'},
    {id:'statement',match:/\b(sop|statement of purpose|personal statement|motivation letter|study plan|cover letter|letter of intent|application essay|academic cv|resume|research proposal)\b/,answer:()=> 'A strong statement explains your genuine background, why the course fits your goals and what you hope to achieve. We can guide you on structuring and preparing your own accurate materials. Your application should reflect your real experiences.'},
    {id:'admission',match:/\b(admission requirements?|entry requirements?|eligib(?:le|ility)|qualif(?:y|ication|ications)|what grades|can i get admission|academic requirement|university requirements?|minimum grade)\b/,answer:()=> 'Entry requirements depend on your previous qualifications, chosen programme and institution. We can help you assess suitable study levels and institutions, then check their published entry criteria. What is your highest qualification?'},
    {id:'documents',match:/\b(documents?|checklist|what (?:do i|will i) need|what is needed|requirements|passport|waec|neco)\b/,answer:ctx=>ctx.service===services.travel?'For a visitor enquiry, start by considering your trip purpose, intended dates, accommodation and how the trip will be funded. Our team can help identify current official documentation requirements for your destination.':ctx.service===services.study?'For study enquiries, useful starting information includes your academic qualifications, preferred course and destination, and funding plans. Each institution and visa route may ask for different documents, so we’ll help you check the relevant checklist.':'Documentation depends on the application type and destination. Are you interested in studying abroad, a visitor visa, or an international summer programme?'},
    {id:'intakes',match:/\b(intakes?|deadlines?|september|january intake|may intake|next intake|application date|when (?:can|should) i apply|application open|applications open|deferral|defer|start date)\b/,answer:()=> 'Intakes and deadlines vary by country, institution and programme. It’s best to plan early, allowing time for admissions, documents and travel arrangements. Tell us your intended start period so our team can check currently available options.'},
    {id:'processing',match:/\b(processing time|how long|how many days|how many weeks|visa timeline|how fast|how soon|waiting time|decision time|timeline)\b/,answer:()=> 'Timelines depend on the institution or authority, the application type and completeness of the information. We can help you plan around confirmed deadlines, but no particular processing time or decision date can be guaranteed.'},
    {id:'interview',match:/\b(interview|credibility interview|visa interview|mock interview|prepare for interview)\b/,answer:()=> 'We can discuss typical preparation topics such as your study or travel purpose, plans and genuine funding arrangements. Good preparation means being clear, truthful and familiar with your own documents, not memorising invented answers.'},
    {id:'visitorInvitation',match:/\b(invitation letter|invite me|invite letter|sponsor letter|letter of invitation|visiting family|family invitation|invitation from)\b/,answer:()=> 'If someone is inviting you to visit, discuss the purpose of the visit, intended dates and accommodation arrangements. An invitation may be relevant, but the exact documentation and decision depend on the applicable visitor route and individual circumstances.'},
    {id:'studentVisa',match:/\b(student visas?|study permits?|study visas?|cas|i-20|i20|letter of acceptance|offer letter|visa for study|student permit)\b/,answer:()=> 'Once you have identified a study option, we can discuss the student visa or study permit process, the admission documentation and applicable requirements. The relevant authority makes the decision. Our team can guide you using current official information for the destination.'},
    {id:'visitorVisa',match:/\b(visitor visas?|tourist visas?|tourism visas?|visit visas?|schengen visas?|family visits?|business visits?|vacation visas?|visa for tourism)\b/,answer:()=> 'We can support visitor visa and tourism enquiries, including family visits, holidays and conferences. To plan the next step, we’ll need to understand your destination, purpose, intended dates and general travel plans. Requirements vary by destination.'},
    {id:'flights',match:/\b(flight|flights|flight booking|ticket|ticketing|plane ticket|airfare|hotel|accommodation|housing|student residence|where will i stay|airport transfer|insurance)\b/,answer:()=> 'White Planet Consult can assist with flight and accommodation enquiries as part of travel planning. Availability, rates and conditions vary, so our team can discuss your dates, destination and needs before any booking is confirmed.'},
    {id:'summer',match:/\b(summer schools?|summer camps?|summer programmes?|summer programs?|summer courses?|cultural exchange)\b/,answer:()=> 'International summer schools can combine academic learning, language or cultural experiences, and enrichment activities. Programme duration, age eligibility and availability differ. Our team can help explore options based on the participant’s interests and preferred destination.'},
    {id:'destinations',match:/\b(which countries|what countries|where can i study|destinations|countries do you|which country|best country|country is best|compare countries|country comparison|recommend a country)\b/,answer:()=> 'We can discuss the UK, USA, Canada, Australia, Dubai (UAE), Malaysia, Ireland, Italy, Netherlands, Austria, Spain, Hungary, France and Germany. The right destination depends on your goals, qualifications, budget and timing. We can help you compare options rather than promise one country is best for everyone.'},
    {id:'course',match:/\b(which (?:course|programme|program|university|school)|what (?:course|programme|program|university|school)|course selection|choose (?:a )?(?:course|university|school)|university selection|school selection|recommend (?:a )?(?:university|school|course)|change (?:my )?course|career prospects)\b/,answer:()=> 'We can help shortlist programmes based on your education, interests, career goals, budget and preferred destination. Course availability and entry criteria will be checked with the institutions. What subject or career direction interests you?'},
    {id:'application',match:/\b(how (?:do|can) i (?:apply|start)|how to apply|how does (?:the )?(?:process|application) work|apply for admission|application process|where do i start|how to start|help me apply|application support)\b/,answer:()=> 'Start by requesting a consultation or chatting with us on WhatsApp. We’ll discuss your goal, destination, qualifications and timing, then agree on the relevant next steps. You will receive guidance on what to prepare and which requirements to check.'},
  ];

  function create(options={}) {
    const contact = {email: options.email || 'whiteplanetconsultltd@gmail.com', phone: options.phone || '+234 910 075 3065'};
    let state;
    function resetState(){state={service:'',country:'',level:'',purpose:'',course:'',timeline:'',stage:'start'};}
    function result(message,replies=handoffChoices,action=''){return {message,replies:[...new Set(replies)],action};}
    function context(){return {...contact,...state,country:state.country==='Not decided yet'||state.country==='Europe (undecided)'?'':state.country};}
    function greeting(){resetState();return result('Hello! I’m Lady White, White Planet Consult’s virtual education and travel guide. 😊 Ask me a question, or choose what you’re interested in below.',introOptions);}
    function summary(){
      const parts=[];
      if(state.level)parts.push('Study level: '+state.level);
      if(state.course)parts.push('Subject / course: '+state.course);
      if(state.purpose)parts.push('Purpose / interests: '+state.purpose);
      if(state.timeline)parts.push('Preferred timing: '+state.timeline);
      return parts.length?'Enquiry from Lady White\n'+parts.join('\n'):'';
    }
    function snapshot(){return {...state};}
    function countryPrompt(){
      state.stage='country';
      return result('Which destination are you interested in? You can select one below or type its name.',countryChoices);
    }
    function europePrompt(){state.stage='europe';return result('Which European destination interests you?',euroChoices);}
    function afterCountry(){
      if(state.country==='Europe (undecided)'&&state.stage!=='europe')return europePrompt();
      if(state.service===services.study){
        if(state.level)return coursePrompt();
        state.stage='level';
        const place=context().country;
        return result((place?'Great, let’s explore '+place+'. ':'Great! ')+'Which level of study are you interested in?',levelChoices);
      }
      if(state.service===services.travel){
        state.stage='purpose';
        return result('What is the main reason for your trip?', ['Tourism / holiday','Visit family or friends','Business / conference','Other','Not sure yet']);
      }
      if(state.service===services.summer){
        state.stage='purpose';
        return result('What type of summer programme interests you?',['Academic programme','Language or culture','Leadership programme','Not sure yet']);
      }
      state.stage='purpose';return result('Tell me briefly what you’d like help with.',['Not sure yet','Book a consultation','WhatsApp']);
    }
    function coursePrompt(){
      state.stage='course';
      return result('Do you have a subject or course in mind? You can type it or choose “Not sure yet”.',['Not sure yet','Skip for now','Book a consultation']);
    }
    function timePrompt(){state.stage='timeline';return result('When would you ideally like to get started?',timeChoices);}
    function endPrompt(){
      state.stage='done';
      const place=context().country;
      const detail=[state.level&&state.level!=='Not decided yet'?state.level:'',state.course&&state.course!=='Not decided yet'?state.course:'',place].filter(Boolean).join(' · ');
      return result('Thank you'+(detail?' — '+detail:'')+'! Our team can discuss options, requirements and the next steps personally. Would you like to request a consultation or continue on WhatsApp?',handoffChoices);
    }
    function resume(){
      switch(state.stage){
        case 'country':return countryPrompt();
        case 'europe':return europePrompt();
        case 'level':return result('Which level of study are you interested in?',levelChoices);
        case 'course':return coursePrompt();
        case 'purpose':return afterCountry();
        case 'timeline':return timePrompt();
        case 'done':return endPrompt();
        default:
          if(!state.service)return result('What would you like help with?',introOptions);
          return state.country?afterCountry():countryPrompt();
      }
    }
    function faq(text){
      return rules.find(rule=>rule.match.test(text));
    }
    function questionReplies(){
      const steps=state.service||state.stage!=='start'?['Continue my enquiry']:['Study abroad','Visitor visa','Summer schools'];
      return [...steps,'Popular questions','Book a consultation','WhatsApp'];
    }
    function answerRule(rule){return result(rule.answer(context()),questionReplies());}
    function changeService(service,country,level=''){
      if(service!==state.service){state.level='';state.course='';state.purpose='';state.timeline='';state.stage='start';}
      state.service=service;
      if(country)state.country=country;
      if(level)state.level=level;
      if(!state.country)return countryPrompt();
      return afterCountry();
    }
    function respond(raw){
      const value=String(raw||'').trim().slice(0,300);
      const t=normal(value);
      if(!t)return result('What would you like to know?',introOptions);
      // Explicit controls are actions. Questions containing those words are answered normally.
      if(/^(start over|new chat|reset|start again|restart)$/.test(t)) return greeting();
      if(/^(ask another question|another question|i have another question)$/.test(t))return result('Of course! Type your question, or choose a popular topic.',topicChoices);
      if(/^(popular questions|common questions|faqs?|help|questions)$/.test(t))return result('Here are a few things people often ask me. Choose one or type your own question.',topicChoices);
      if(/^(continue my enquiry|continue|continue enquiry|resume|resume enquiry)$/.test(t))return resume();
      if(/^(book(?: a)? consultation|request(?: a)? consultation|book(?: an)? appointment|schedule(?: a)? consultation|book now|yes,? book|talk to (?:an? |your )?(?:advisor|adviser|human)|speak to (?:an? |your )?(?:advisor|adviser|human)|human support|speak to someone|i (?:want|would like|need) to (?:book|schedule|request)(?: an?| my)? (?:consultation|appointment)(?: with (?:you|your team))?)$/.test(t))
        return result('Of course! I’ll take you to the consultation request form. Our team will confirm your preferred date.',[],'book');
      if(/^(open whatsapp|open whats app|go to whatsapp|chat on whatsapp|whatsapp me)$/.test(t))
        return result('I’ll open our official WhatsApp so you can talk with the team.',handoffChoices,'whatsapp');
      if(/^(whatsapp|whats app|chat with team|i want to (?:chat|talk|speak) on whatsapp|contact you on whatsapp)$/.test(t))
        return result('You can continue directly with White Planet Consult on WhatsApp at '+contact.phone+'.',['Open WhatsApp','Book a consultation']);
      if(/^(hi|hello|hey|hello lady white|hi lady white|good morning|good afternoon|good evening|good day|how are you|how are you doing)[!.? ]*$/.test(t))
        return result('Hello! Lovely to have you here. 😊 What would you like to know about study abroad, visitor visas or summer schools?',introOptions);
      if(/^(thank you|thanks|thank you so much|okay thanks|ok thanks|appreciate it|great thanks)[!. ]*$/.test(t))
        return result('You’re very welcome! I’m here if you have another question, or our team can help you personally.',handoffChoices);
      if(/^(yes|yeah|yep|sure|okay|ok|alright|of course|yes please)[!. ]*$/.test(t))
        return result('Happy to help. Would you prefer to request a consultation or chat with our team on WhatsApp?',handoffChoices);
      if(/^(bye|goodbye|no thank you|not now|no thanks)[!. ]*$/.test(t))return result('Thank you for visiting White Planet Consult! Feel free to return whenever you’re ready.',handoffChoices);
      const country=namedCountry(value);
      const inferred=inferService(t);
      const level=levelOf(t);
      const question=/\?|^(how|what|which|where|when|why|can|could|would|do|does|did|is|are|will|should|may|who)\b/.test(t);
      const explicitService=/^(study abroad(?: & admissions)?|visitor visas?(?: & tourism)?|tourism|international summer schools|summer schools?|summer camps?|other \/ not sure yet)$/.test(t);
      // Standalone service buttons begin a short guided flow; actual questions get answered first.
      if(explicitService&&inferred)return changeService(inferred,country,level);
      const rule=faq(t);
      if(country)state.country=country;
      if(inferred&&!state.service){state.service=inferred; if(level)state.level=level;}
      if(level&&state.service===services.study&&level!=='Not decided yet'&&(question||state.stage==='start'))state.level=level;
      // Explicit FAQ topics and questions are handled at any step, without consuming the answer as a course or timing.
      const simpleTopic=!!rule&&(/^(scholarships?|admission requirements?|ielts(?: \/ english tests)?|english tests?|visa refusals?|fees and costs|fees|costs|requirements|documents|student visa|visitor visas?|intakes?|visa interview|proof of funds|tuition|funding|hnd|study gap|dependants?|flight booking|passport|accommodation|visa processing)(?:[?.!])?$/.test(t));
      if(rule&&(question||simpleTopic||state.stage==='start'||state.stage==='done'||/refus|bank statement|scholarship|ielts|without english|guarantee|fake|sponsor|hnd|study gap|dependants|work while/.test(t))){
        return answerRule(rule);
      }
      // When a question is not covered, do not misinterpret it as a personal answer.
      if(question){
        if(state.service&&state.country&&state.stage==='start'&&!rule){
          return afterCountry();
        }
        if(country&&!state.service){
          return result('Are you interested in studying, visiting, or exploring summer programmes in '+country+'?',introOptions);
        }
        return result('That depends on your circumstances, and I don’t want to give you incorrect information. I can help with common study, travel and application questions or connect you with our advisers.',questionReplies());
      }
      if(state.stage==='country'||state.stage==='europe'){
        const selected=specificCountry(value);
        if(selected){
          const wasEurope=state.stage==='europe';
          state.country=wasEurope&&selected==='Not decided yet'?'Europe (undecided)':selected;
          if(state.country==='Europe (undecided)'&&!wasEurope)return europePrompt();
          return afterCountry();
        }
        if(rule)return answerRule(rule);
        return result('I can guide you on the destinations listed here. If your preferred country is not listed, our team can discuss it with you.',[...(state.stage==='europe'?euroChoices:countryChoices),'Book a consultation','WhatsApp']);
      }
      if(state.stage==='level'){
        if(level){state.level=level;return coursePrompt();}
        if(rule)return answerRule(rule);
        return result('Could you select your preferred level of study, or type undergraduate, master’s, PhD or foundation?',levelChoices);
      }
      if(state.stage==='course'){
        if(rule)return answerRule(rule);
        state.course=/^(skip for now|skip|not sure(?: yet)?|not decided(?: yet)?)$/.test(t)?'Not decided yet':value.slice(0,120);
        return timePrompt();
      }
      if(state.stage==='purpose'){
        if(rule&&state.service!==services.travel&&state.service!==services.summer)return answerRule(rule);
        state.purpose=value.slice(0,120);return timePrompt();
      }
      if(state.stage==='timeline'){
        if(rule&&!/^(next academic intake|still exploring|as soon as possible|next 3.6 months)$/.test(t))return answerRule(rule);
        state.timeline=value.slice(0,100);return endPrompt();
      }
      if(state.stage==='done'){
        if(rule)return answerRule(rule);
        if(inferred&&inferred!==state.service)return changeService(inferred,country,level);
        if(country)return afterCountry();
        return result('I’m here to help. Would you like to discuss another topic, or continue with our team?',handoffChoices);
      }
      if(rule)return answerRule(rule);
      if(inferred)return changeService(inferred,country,level);
      if(country){
        if(state.service)return afterCountry();
        return result('Are you planning to study, visit, or explore a summer programme in '+country+'?',introOptions);
      }
      if(state.service)return state.country?afterCountry():countryPrompt();
      return result('I can help with international education, visitor visas, tourism and summer schools. Ask me a question or select one of the options.',introOptions);
    }
    resetState();
    return {reset:greeting,respond,snapshot,summary};
  }
  return {create,topicCount:rules.length};
});
