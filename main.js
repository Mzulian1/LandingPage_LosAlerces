(function(){
var reduce=matchMedia('(prefers-reduced-motion: reduce)').matches;
var hd=document.getElementById('hd');
function sol(){hd.classList.toggle('sol',scrollY>window.innerHeight*.85)}
addEventListener('scroll',sol,{passive:true});sol();
// marquee text (static fallback)
var tk=document.getElementById('tk');
for(var i=0;i<8;i++){var s=document.createElement('span');s.textContent='Excelencia clínica con calor de hogar';tk.appendChild(s)}
if(reduce||!window.gsap||!window.ScrollTrigger){return}
gsap.registerPlugin(ScrollTrigger);
var lenis=window.Lenis?new Lenis({duration:1.15,easing:function(t){return Math.min(1,1.001-Math.pow(2,-10*t))},smoothWheel:true}):null;
if(lenis){lenis.on('scroll',ScrollTrigger.update);gsap.ticker.add(function(t){lenis.raf(t*1000)});gsap.ticker.lagSmoothing(0);
 document.querySelectorAll('a[href^="#"]').forEach(function(a){a.addEventListener('click',function(e){var t=document.querySelector(a.getAttribute('href'));if(t){e.preventDefault();lenis.scrollTo(t,{offset:a.getAttribute('href')==='#lineas'?0:-60})}})})}
// HERO
var tl=gsap.timeline({defaults:{ease:'power4.out'}});
tl.from('.hero .eyebrow',{y:20,opacity:0,duration:.8})
  .from('.hero .ln>span',{yPercent:110,duration:1.2,stagger:.12},'-=.5')
  .from('.hero .row',{y:24,opacity:0,duration:1},'-=.7')
  .from('.hero .big8',{opacity:0,scale:.92,duration:1.6},0.2);
gsap.to('.hero .big8',{yPercent:-12,xPercent:-3,ease:'none',scrollTrigger:{trigger:'.hero',start:'top top',end:'bottom top',scrub:true}});
gsap.to('#tk',{xPercent:-50,ease:'none',duration:40,repeat:-1});
// MANIFIESTO: palabras
var lead=document.getElementById('lead');var words=lead.textContent.split(' ');lead.textContent='';
words.forEach(function(w,i){var s=document.createElement('span');s.className='w';s.textContent=w+(i<words.length-1?' ':'');lead.appendChild(s)});
gsap.to('#lead .w',{opacity:1,stagger:.1,ease:'none',scrollTrigger:{trigger:'#lead',start:'top 82%',end:'bottom 45%',scrub:true}});
gsap.from('.manif .cols p',{y:36,opacity:0,duration:1,stagger:.15,ease:'power3.out',scrollTrigger:{trigger:'.manif .cols',start:'top 85%'}});
gsap.from('.manif .quote',{opacity:0,y:30,duration:1,scrollTrigger:{trigger:'.manif .quote',start:'top 92%'}});
gsap.from('.alexito .disc',{scale:.8,opacity:0,duration:1.2,ease:'power3.out',scrollTrigger:{trigger:'.alexito',start:'top 85%'}});
gsap.fromTo('#alx',{yPercent:6,rotate:-3},{yPercent:-6,rotate:3,ease:'none',scrollTrigger:{trigger:'.manif',start:'top bottom',end:'bottom top',scrub:true}});
// LINEAS: horizontal pin en escritorio
var mm=gsap.matchMedia();
mm.add('(min-width: 901px)',function(){
 var track=document.getElementById('track');var panels=gsap.utils.toArray('.panel');
 var dist=function(){return track.scrollWidth-innerWidth};
 var cnt=document.getElementById('cnt');
 var tw=gsap.to(track,{x:function(){return -dist()},ease:'none',scrollTrigger:{trigger:'#lineas',start:'top top',end:function(){return '+='+dist()},pin:true,scrub:.8,invalidateOnRefresh:true,
  onUpdate:function(self){gsap.set('#prog',{scaleX:self.progress});var n=Math.min(8,Math.round(self.progress*7)+1);cnt.textContent='0'+n}}});
 panels.forEach(function(p){
  gsap.from(p.querySelectorAll('.ico,h3,.def,.eyebrow'),{y:50,opacity:0,stagger:.08,duration:.9,ease:'power3.out',scrollTrigger:{trigger:p,containerAnimation:tw,start:'left 75%',toggleActions:'play none none reverse'}});
  gsap.from(p.querySelectorAll('.pr li'),{x:60,opacity:0,stagger:.09,duration:.8,ease:'power3.out',scrollTrigger:{trigger:p,containerAnimation:tw,start:'left 60%',toggleActions:'play none none reverse'}});
  gsap.fromTo(p.querySelector('.num'),{xPercent:20},{xPercent:-20,ease:'none',scrollTrigger:{trigger:p,containerAnimation:tw,start:'left right',end:'right left',scrub:true}});
 });
});
mm.add('(max-width: 900px)',function(){
 gsap.utils.toArray('.panel').forEach(function(p){gsap.from(p.children,{y:40,opacity:0,stagger:.12,duration:.9,ease:'power3.out',scrollTrigger:{trigger:p,start:'top 80%'}})});
});
// CONTACTO / FOOTER
gsap.from('.cont h2',{y:50,opacity:0,duration:1.1,ease:'power3.out',scrollTrigger:{trigger:'.cont',start:'top 75%'}});
gsap.from('.cont dl div',{y:30,opacity:0,stagger:.12,duration:.8,ease:'power3.out',scrollTrigger:{trigger:'.cont dl',start:'top 85%'}});
gsap.from('footer .row>*',{y:30,opacity:0,stagger:.15,duration:.9,scrollTrigger:{trigger:'footer',start:'top 85%'}});
addEventListener('load',function(){ScrollTrigger.refresh()});
})();
