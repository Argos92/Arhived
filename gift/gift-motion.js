'use strict';
(() => {
  const root=document.documentElement;
  const osMotion=matchMedia('(prefers-reduced-motion: reduce)');
  const toggle=document.querySelector('#gift-motion-toggle');
  const unwrapButton=document.querySelector('#unwrap');
  const loopToggle=document.querySelector('#hero-loop-toggle');
  const gsap=window.gsap;
  let paused=false,opened=false,recipient='Маме',context=null,unwrapTimeline=null;
  let loopPaused=false,heroVisible=true,loopTimer=null;
  const animateAllowed=()=>!!gsap&&!osMotion.matches&&!paused;
  const canLoop=()=>animateAllowed()&&!loopPaused&&heroVisible&&!document.hidden;
  const cancelLoop=()=>{if(loopTimer!==null){clearTimeout(loopTimer);loopTimer=null;}};
  function scheduleLoop(delay=2200){cancelLoop();if(canLoop())loopTimer=setTimeout(()=>{loopTimer=null;if(canLoop())setOpened(!opened);},delay);}
  function setOpened(value){
    opened=value;unwrapButton.setAttribute('aria-expanded',String(opened));
    unwrapButton.innerHTML=(opened?'Завернуть снова':'Развернуть подарок')+' <span aria-hidden="true">'+(opened?'−':'+')+'</span>';
    document.body.classList.toggle('gift-unwrapped',opened);
    if(unwrapTimeline&&animateAllowed())opened?unwrapTimeline.play():unwrapTimeline.reverse();
  }
  function syncLoop(){
    cancelLoop();
    if(!canLoop()){if(unwrapTimeline)unwrapTimeline.pause();return;}
    if(unwrapTimeline&&unwrapTimeline.progress()>0&&unwrapTimeline.progress()<1)unwrapTimeline.resume();else scheduleLoop(1200);
  }
  if(gsap&&window.ScrollTrigger)gsap.registerPlugin(window.ScrollTrigger);

  function setupMotion(){
    cancelLoop();
    if(gsap){gsap.killTweensOf('.gift-parallax, [data-dedication], #request');gsap.set('.gift-parallax, [data-dedication], #request',{clearProps:'transform'});}
    if(context){context.revert();context=null;}
    unwrapTimeline=null;
    const active=animateAllowed();
    root.dataset.giftMotion=active?'full':'reduce';
    root.classList.toggle('motion-ready',active);
    root.classList.toggle('motion-disabled',!active);
    document.body.classList.toggle('gift-unwrapped',opened);
    if(toggle){
    toggle.setAttribute('aria-pressed',String(!active));
    toggle.disabled=osMotion.matches||!gsap;
    toggle.textContent=osMotion.matches?'Анимации отключены в системе':!gsap?'Анимации недоступны':paused?'Включить анимации':'Остановить анимации';
    }
    loopToggle.disabled=!active;loopToggle.setAttribute('aria-pressed',String(loopPaused));
    if(!active||!window.ScrollTrigger)return;
    context=gsap.matchMedia();
    context.add('(prefers-reduced-motion: no-preference)',()=>{
      const intro=gsap.timeline({defaults:{ease:'power3.out'}});
      intro.fromTo('.gift-object',{rotationZ:-13,y:32,scale:.94},{rotationZ:-8,y:0,scale:1,duration:1.15})
        .fromTo('.opening-copy',{y:25},{y:0,duration:.8},.18)
        ;

      unwrapTimeline=gsap.timeline({paused:true,defaults:{ease:'power3.inOut'}})
        .to('.gift-tag',{rotationZ:16,y:-55,x:35,scale:.25,opacity:0,duration:.65},0)
        .to('.ribbon-horizontal',{scaleX:0,duration:.8},.1)
        .to('.ribbon-vertical',{scaleY:0,duration:.8},.22)
        .fromTo('.fold-left',{rotationY:0},{rotationY:-125,duration:1.1},.35)
        .fromTo('.fold-right',{rotationY:0},{rotationY:125,duration:1.1},.48);
      unwrapTimeline.progress(opened?1:0,true).pause();
      unwrapTimeline.eventCallback('onComplete',()=>scheduleLoop());
      unwrapTimeline.eventCallback('onReverseComplete',()=>scheduleLoop());

      gsap.to('.hero-gift',{y:-30,ease:'none',scrollTrigger:{trigger:'.gift-hero',start:'top top',end:'bottom top',scrub:1}});
      gsap.to('.gift-object',{rotationZ:0,ease:'none',scrollTrigger:{trigger:'.gift-hero',start:'top -80px',end:'bottom 35%',scrub:1}});
      gsap.to('.chapter-seam',{borderRadius:'0px 0px 0px 0px',ease:'none',scrollTrigger:{trigger:'.online-chapter',start:'top bottom',end:'top 30%',scrub:true}});
      gsap.fromTo('.online-preview',{y:65,rotationZ:3,scale:.97},{y:-12,rotationZ:0,scale:1,ease:'none',scrollTrigger:{trigger:'.online-layout',start:'top 90%',end:'center 45%',scrub:1}});
      gsap.fromTo('.online-notes article',{y:24},{y:0,stagger:.12,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.online-notes',start:'top 85%',once:true}});
      gsap.fromTo('.bridge-words',{xPercent:8},{xPercent:-22,ease:'none',scrollTrigger:{trigger:'.memory-bridge',start:'top bottom',end:'bottom top',scrub:1}});
      gsap.fromTo('.print-curtain',{scaleY:.1},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.print-chapter',start:'top bottom',end:'top 15%',scrub:1}});
      gsap.fromTo('.classic-piece .art-stage img',{rotationZ:-6,x:-12,y:30,scale:.92},{rotationZ:0,x:0,y:0,scale:1,ease:'none',scrollTrigger:{trigger:'.print-gallery',start:'top 95%',end:'center 65%',scrub:1}});
      gsap.fromTo('.fan-piece .art-stage img',{rotationZ:7,x:12,y:34,scale:.9},{rotationZ:0,x:0,y:0,scale:1,ease:'none',scrollTrigger:{trigger:'.fan-piece',start:'top 95%',end:'center 65%',scrub:1}});
      gsap.fromTo('.gift-benefits .chapter-heading > *',{y:32},{y:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:{trigger:'.gift-benefits',start:'top 85%',once:true}});
      document.querySelectorAll('.benefits-grid article').forEach(article=>{
        gsap.fromTo(article.children,{y:30},{y:0,stagger:.1,duration:.85,ease:'power3.out',scrollTrigger:{trigger:article,start:'top 88%',once:true}});
      });
      gsap.fromTo('.time-display strong',{y:60},{y:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:'.time-display',start:'top 88%',once:true}});
      gsap.fromTo('.preparation li',{y:26},{y:0,stagger:.12,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.preparation',start:'top 90%',once:true}});
      gsap.fromTo('.footer-fold',{scaleY:.15},{scaleY:1,ease:'none',scrollTrigger:{trigger:'.gift-footer',start:'top bottom',end:'top 20%',scrub:1}});
      gsap.fromTo('.footer-gift',{y:30},{y:0,ease:'none',scrollTrigger:{trigger:'.gift-footer',start:'top 90%',end:'top 20%',scrub:1}});

      const stage=document.querySelector('.hero-gift');
      const parallax=document.querySelector('.gift-parallax');
      const fine=matchMedia('(pointer: fine)');
      const move=event=>{
        if(!fine.matches||!animateAllowed())return;
        const r=stage.getBoundingClientRect();
        gsap.to(parallax,{rotationY:((event.clientX-r.left)/r.width-.5)*9,rotationX:-((event.clientY-r.top)/r.height-.5)*6,duration:.65,ease:'power3.out',overwrite:'auto'});
      };
      const leave=()=>gsap.to(parallax,{rotationY:0,rotationX:0,duration:.7,ease:'power3.out',overwrite:'auto'});
      stage.addEventListener('pointermove',move);stage.addEventListener('pointerleave',leave);
      return()=>{stage.removeEventListener('pointermove',move);stage.removeEventListener('pointerleave',leave);gsap.killTweensOf(parallax);gsap.set(parallax,{clearProps:'transform'});};
    });
    requestAnimationFrame(()=>window.ScrollTrigger.refresh());
    scheduleLoop(1500);
  }

  unwrapButton.addEventListener('click',()=>{
    loopPaused=true;cancelLoop();loopToggle.setAttribute('aria-pressed','true');loopToggle.textContent='Продолжить цикл';setOpened(!opened);
  });
  loopToggle.addEventListener('click',()=>{loopPaused=!loopPaused;loopToggle.setAttribute('aria-pressed',String(loopPaused));loopToggle.textContent=loopPaused?'Продолжить цикл':'Приостановить цикл';syncLoop();});
  document.addEventListener('visibilitychange',syncLoop);
  if('IntersectionObserver' in window)new IntersectionObserver(entries=>{heroVisible=entries[0].isIntersecting;syncLoop();},{threshold:.1}).observe(document.querySelector('.gift-hero'));
  document.querySelectorAll('[data-recipient]').forEach(button=>button.addEventListener('click',()=>{
    recipient=button.dataset.recipient;
    document.querySelectorAll('[data-recipient]').forEach(b=>b.setAttribute('aria-pressed',String(b===button)));
    document.querySelectorAll('[data-dedication]').forEach(e=>{e.textContent=recipient+', с любовью.';if(animateAllowed())gsap.fromTo(e,{y:12},{y:0,duration:.6,ease:'power3.out',overwrite:'auto'});});
  }));
  document.querySelectorAll('[data-open]').forEach(button=>button.addEventListener('click',()=>{
    const field=document.querySelector('#lead-research');
    if(!field.value.trim())field.value='Подарок '+recipient.toLowerCase()+'. Дата праздника: ';
    if(animateAllowed())gsap.fromTo('#request',{y:22},{y:0,duration:.6,ease:'power3.out'});
  }));
  toggle?.addEventListener('click',()=>{paused=!paused;setupMotion();});
  osMotion.addEventListener('change',setupMotion);
  document.querySelector('.skip').addEventListener('click',()=>document.querySelector('#main').focus({preventScroll:true}));
  setupMotion();
})();
