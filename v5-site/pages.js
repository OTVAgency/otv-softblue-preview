/* v5-site subpages: scroll reveals, process card glow, sticky CTA, preview-only qualify form */
(function(){
  var b=document.getElementById('stickyCta');
  if(b){var f=function(){b.classList.toggle('show',window.scrollY>520)};window.addEventListener('scroll',f,{passive:true});f();}
})();
(function(){
  var root=document.documentElement;
  var reduce=window.matchMedia&&window.matchMedia('(prefers-reduced-motion: reduce)').matches;
  if(!root.classList.contains('js-reveal')||reduce){root.classList.remove('js-reveal');return;}
  var groups=[['.offer-details > *',90],['.pg-process .eyebrow, .pg-process h2',90],['.pg-quote',0],['.pg-faq > .eyebrow, .pg-faq > h2',90],['.pg-faq .faq-item',70],['.pg-final-inner > *',90],['.legal > *',40],['.site-footer .footer-inner > *',90]];
  var items=[];
  groups.forEach(function(g){[].slice.call(document.querySelectorAll(g[0])).forEach(function(el,i){el.setAttribute('data-reveal','');el.style.setProperty('--reveal-delay',(i*g[1])+'ms');items.push(el);});});
  var proc=document.querySelector('.pg-process');
  if(proc){proc.classList.add('proc-armed');}
  function runProcess(){
    if(!proc||proc.classList.contains('proc-play'))return;
    [].slice.call(proc.querySelectorAll('.steps li')).forEach(function(li,i){li.style.setProperty('--pg-delay',(250+i*700)+'ms');});
    void proc.offsetWidth;proc.classList.add('proc-play');
  }
  var io=new IntersectionObserver(function(en){en.forEach(function(x){if(!x.isIntersecting)return;x.target.classList.add('is-visible');if(x.target===proc)runProcess();io.unobserve(x.target);});},{threshold:0.12,rootMargin:'0px 0px -8% 0px'});
  items.forEach(function(el){io.observe(el);});
  if(proc)io.observe(proc);
  window.addEventListener('load',function(){setTimeout(function(){items.forEach(function(el){if(el.getBoundingClientRect().bottom<0)el.classList.add('is-visible');});if(proc&&proc.getBoundingClientRect().bottom<0)runProcess();},300);});
})();
(function(){
  var n=document.querySelector('.otv-qualify form'); if(!n) return;
  var MAP={website:'Website',landing:'Landing page',branding:'Branding, marketing and print',social:'Social media management',video:'Video editing and content creation',audit:'Website audit',other:'Other'};
  var SOCIAL=MAP.social, TOTAL=4, step=1;
  function q(k){return n.querySelector('.otv-q-'+k);}
  function val(el){var c=el&&el.querySelector('input:checked');return c?c.value:'';}
  function isSocial(){return val(q('service'))===SOCIAL;}
  function shown(el){
    if(!el.classList.contains('otv-step-'+step))return false;
    if(el===q('project'))return !isSocial();
    if(el===q('monthly'))return isSocial();
    if(el===q('website'))return !val(q('nowebsite'));
    return true;
  }
  var label=n.querySelector('.otv-progress-label'),bar=n.querySelector('.otv-progress span'),back=n.querySelector('.otv-back'),next=n.querySelector('.otv-next'),sub=n.querySelector('.wpforms-submit-container'),note=n.querySelector('.otv-preview-note');
  function go(s,focus){
    step=s;
    [].slice.call(n.querySelectorAll('.otv-step')).forEach(function(el){el.classList.toggle('otv-step-hidden',!shown(el));});
    back.hidden=step===1; next.hidden=step===TOTAL; sub.hidden=step!==TOTAL;
    bar.style.width=(step/TOTAL*100)+'%'; label.textContent='Step '+step+' of '+TOTAL;
    if(focus){var l=n.querySelector('.otv-step-'+step+':not(.otv-step-hidden) .wpforms-field-label');if(l){l.setAttribute('tabindex','-1');l.focus();}}
  }
  function err(el,msg){var o=el.querySelector('.otv-step-error');if(o)o.remove();if(!msg)return true;var p=document.createElement('p');p.className='otv-step-error';p.setAttribute('role','alert');p.textContent=msg;el.appendChild(p);return false;}
  function validate(){
    var ok=true,first=null;
    [].slice.call(n.querySelectorAll('.otv-step-'+step)).forEach(function(el){
      var msg='';
      if(shown(el)){
        var radios=el.querySelectorAll('input[type=radio]'),inp=el.querySelector('input[type=text], input[type=email]');
        var req=el===q('business')||el===q('goal')||el===q('email')||el===q('website')||el===q('name');
        if(radios.length&&radios[0].required&&!val(el))msg='Please choose one.';
        else if(inp&&req&&!inp.value.trim())msg='This field is required.';
        else if(inp&&inp.type==='email'&&inp.value&&!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(inp.value.trim()))msg='Please enter a valid email address.';
      }
      if(!err(el,msg)){ok=false;first=first||el.querySelector('input, select');}
    });
    if(first)first.focus();
    return ok;
  }
  next.addEventListener('click',function(){if(validate())go(step+1,true);});
  back.addEventListener('click',function(){go(Math.max(1,step-1),true);});
  n.addEventListener('keydown',function(e){if(e.key==='Enter'&&step<TOTAL&&e.target.tagName==='INPUT'){e.preventDefault();next.click();}});
  n.addEventListener('change',function(e){
    var s=e.target.closest('.otv-step');
    if(s===q('service')){var o=q(isSocial()?'project':'monthly');[].slice.call(o.querySelectorAll('input')).forEach(function(i){i.checked=false;});}
    if(s===q('nowebsite')&&val(q('nowebsite'))){q('website').querySelector('input').value='';err(q('website'),'');}
    if(s)err(s,'');
    go(step,false);
  });
  /* Preview only: never post from the preview. */
  n.addEventListener('submit',function(e){e.preventDefault();if(!validate())return;note.hidden=false;});
  var pre=MAP[new URLSearchParams(window.location.search).get('service')];
  if(pre){[].slice.call(q('service').querySelectorAll('input[type=radio]')).forEach(function(i){if(i.value===pre)i.checked=true;});}
  go(1,false);
})();
