const menuButton=document.querySelector('.menu-toggle');const nav=document.querySelector('.nav');menuButton.addEventListener('click',()=>{const open=nav.classList.toggle('open');menuButton.setAttribute('aria-expanded',String(open));});document.querySelectorAll('.nav a').forEach(a=>a.addEventListener('click',()=>{nav.classList.remove('open');menuButton.setAttribute('aria-expanded','false');}));document.querySelectorAll('.filter').forEach(button=>button.addEventListener('click',()=>{document.querySelectorAll('.filter').forEach(b=>b.classList.remove('active'));button.classList.add('active');const value=button.dataset.filter;document.querySelectorAll('.project-card').forEach(card=>{card.hidden=value!=='all'&&card.dataset.category!==value;});}));document.getElementById('current-year').textContent=new Date().getFullYear();

// Reveal content gently as it enters the viewport. Keep content visible without JS/observer support.
if('IntersectionObserver' in window && !window.matchMedia('(prefers-reduced-motion: reduce)').matches){
 const revealTargets=document.querySelectorAll('.section-head,.category-card,.about-photo,.about-content,.service,.video-frame,.experience-list article,.contact>.kicker,.contact>h2,.contact>p,.contact-links');
 revealTargets.forEach((el,index)=>{el.classList.add('reveal');if(el.classList.contains('project-card'))el.style.setProperty('--reveal-delay',`${(index%3)*85}ms`)});
 const observer=new IntersectionObserver((entries)=>{entries.forEach(entry=>{if(entry.isIntersecting){entry.target.classList.add('is-visible');observer.unobserve(entry.target)}})},{threshold:.09,rootMargin:'0px 0px -35px 0px'});
 revealTargets.forEach(el=>observer.observe(el));
}


// Focus carousel: all three visible cards remain entirely inside their stage.
document.querySelectorAll('.focus-carousel').forEach(carousel=>{
  const cards=[...carousel.querySelectorAll('.focus-card')];
  const videos=carousel.dataset.videos.split('|');
  const count=carousel.querySelector('.focus-count');
  const watch=carousel.querySelector('.focus-watch');
  let active=0, startX=null;
  function render(){
    cards.forEach((card,i)=>{
      let delta=i-active;
      if(delta>cards.length/2)delta-=cards.length;
      if(delta<-cards.length/2)delta+=cards.length;
      card.dataset.pos=delta===0?'center':delta===-1?'left':delta===1?'right':'hidden';
      card.setAttribute('aria-pressed',String(i===active));
      card.tabIndex=Math.abs(delta)<=1?0:-1;
    });
    count.textContent=String(active+1).padStart(2,'0')+' / '+String(cards.length).padStart(2,'0');
    watch.href='https://youtu.be/'+videos[active];
  }
  cards.forEach((card,i)=>card.addEventListener('click',()=>{
    if(i===active)window.open('https://youtu.be/'+videos[i],'_blank','noopener,noreferrer');
    else {active=i;render();}
  }));
  carousel.querySelector('.focus-prev').addEventListener('click',()=>{active=(active-1+cards.length)%cards.length;render();});
  carousel.querySelector('.focus-next').addEventListener('click',()=>{active=(active+1)%cards.length;render();});
  const stage=carousel.querySelector('.focus-stage');
  stage.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
  stage.addEventListener('touchend',e=>{if(startX===null)return;const dx=e.changedTouches[0].clientX-startX;startX=null;if(Math.abs(dx)>45){active=(active+(dx<0?1:-1)+cards.length)%cards.length;render();}},{passive:true});
  render();
});


// Mobile tap and keyboard activation retriggers the same icon animation.
document.querySelectorAll('#services .service').forEach(row=>{
 let timeout;
 const animate=()=>{row.classList.remove('is-animating');void row.offsetWidth;row.classList.add('is-animating');clearTimeout(timeout);timeout=setTimeout(()=>row.classList.remove('is-animating'),650)};
 row.addEventListener('click',animate);
 row.addEventListener('keydown',e=>{if(e.key==='Enter'||e.key===' '){e.preventDefault();animate()}});
});
