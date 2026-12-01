
// Dynamic portfolio data; edit data/projects.js through the editor or GitHub.
(function(){
 const data=window.PORTFOLIO_DATA;
 if(!data)return;
 const safe=(v)=>String(v??"").replace(/[&<>"']/g, c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
 const youtubeId=(value)=>{
   const s=String(value||'').trim();
   if(/^[\w-]{11}$/.test(s))return s;
   try{const u=new URL(s);if(u.hostname==="youtu.be"||u.hostname==="www.youtu.be")return u.pathname.split('/')[1];if(u.hostname.endsWith("youtube.com"))return u.searchParams.get('v')||u.pathname.split('/').filter(Boolean).pop()}catch{}
   return '';
 };
 function loadCarousel(id,category){
   const el=document.querySelector(`[data-carousel="${id}"]`);if(!el)return;
   const items=(data.projects?.[category]||[]).filter(x=>youtubeId(x.youtube));
   const stage=el.querySelector('.focus-stage'),count=el.querySelector('.focus-count'),watch=el.querySelector('.focus-watch');
   const label=el.closest('.work-video-collection')?.querySelector('.collection-heading span');
   if(label)label.textContent=String(items.length).padStart(2,'0')+' PROJECTS';
   if(!items.length){stage.innerHTML='<p class="empty-project">New projects coming soon.</p>';count.textContent="00 / 00";watch.hidden=true;return;}
   stage.innerHTML=items.map((item,i)=>{
     const vid=youtubeId(item.youtube);
     return `<button type="button" class="focus-card" data-index="${i}" aria-label="Select ${safe(item.title)}"><span class="focus-image"><img alt="${safe(item.title)} thumbnail" loading="lazy" src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg"><span class="focus-play" aria-hidden="true">▶</span></span><span class="focus-meta"><strong>${safe(item.title)}</strong><small>${safe(item.role)}</small><small>${safe(item.production)}</small></span></button>`
   }).join("");
   const cards=[...stage.querySelectorAll('.focus-card')];let active=0,startX=null;
   function render(){
     const n=cards.length;
     cards.forEach((card,i)=>{
       let delta=i-active;
       if(delta>n/2)delta-=n;if(delta<-n/2)delta+=n;
       card.dataset.pos=delta===0?'center':delta===-1?'left':delta===1?'right':'hidden';
       card.setAttribute('aria-pressed',String(i===active));
       card.tabIndex=Math.abs(delta)<=1?0:-1;
     });
     count.textContent=`${String(active+1).padStart(2,'0')} / ${String(n).padStart(2,'0')}`;
     watch.href='https://youtu.be/'+youtubeId(items[active].youtube);
   }
   cards.forEach((card,i)=>card.addEventListener('click',()=>{
     if(i===active)window.open('https://youtu.be/'+youtubeId(items[i].youtube),'_blank','noopener,noreferrer');
     else{active=i;render()}
   }));
   el.querySelector('.focus-prev')?.addEventListener('click',()=>{active=(active-1+cards.length)%cards.length;render()});
   el.querySelector('.focus-next')?.addEventListener('click',()=>{active=(active+1)%cards.length;render()});
   stage.addEventListener('touchstart',e=>{startX=e.touches[0].clientX},{passive:true});
   stage.addEventListener('touchend',e=>{if(startX==null)return;const dx=e.changedTouches[0].clientX-startX;startX=null;if(Math.abs(dx)>40){active=(active+(dx<0?1:-1)+cards.length)%cards.length;render()}},{passive:true});
   render();
 }
 // Defer so existing V17 script has finished adding its listeners; replace nodes in place.
 loadCarousel('music-projects','Music Videos');loadCarousel('podcast-projects','Podcasts');
 const featured=youtubeId(data.featuredYoutube);
 if(featured){
   document.querySelectorAll('#featured-video a').forEach(a=>a.href='https://youtu.be/'+featured);
   const img=document.querySelector('#featured-video img');
   if(img)img.src='https://i.ytimg.com/vi/'+featured+'/hqdefault.jpg';
 }
 const gallery=document.getElementById('bts-gallery');
 if(gallery){
   const entries=Array.isArray(data.behindTheScenes)?data.behindTheScenes:[];
   gallery.innerHTML=entries.length?entries.map((item,i)=>{
     const title=safe(item.title||'On Set');let media='';
     if(item.type==='youtube'||item.type==='video'){
       const vid=youtubeId(item.youtube||item.src);
       if(!vid)return '';
       media=`<img loading="lazy" alt="${title}" src="https://i.ytimg.com/vi/${vid}/hqdefault.jpg"><span class="bts-play">▶</span>`;
       return `<a class="bts-item" target="_blank" rel="noopener noreferrer" href="https://youtu.be/${vid}"><span class="bts-media">${media}</span><span class="bts-title">${title}</span><small>${safe(item.description||'Behind the scenes video')}</small></a>`;
     }
     const src=String(item.src||'');
     if(!src||src.startsWith('javascript:')||src.startsWith('data:'))return '';
     return `<button class="bts-item" type="button" data-image="${safe(src)}" data-title="${title}"><span class="bts-media"><img loading="lazy" alt="${title}" src="${safe(src)}"></span><span class="bts-title">${title}</span><small>${safe(item.description||'Behind the scenes photo')}</small></button>`;
   }).join(''):'<p class="empty-project">Behind-the-scenes moments are coming soon.</p>';
   const modal=document.createElement('dialog');modal.className='bts-dialog';
   modal.innerHTML='<button type="button" aria-label="Close image" class="bts-close">✕</button><img alt=""><p></p>';
   document.body.appendChild(modal);
   modal.querySelector('.bts-close').addEventListener('click',()=>modal.close());
   modal.addEventListener('click',e=>{if(e.target===modal)modal.close()});
   gallery.querySelectorAll('[data-image]').forEach(b=>b.addEventListener('click',()=>{
     modal.querySelector('img').src=b.dataset.image;modal.querySelector('img').alt=b.dataset.title;
     modal.querySelector('p').textContent=b.dataset.title;
     modal.showModal();
   }));
 }
})();
