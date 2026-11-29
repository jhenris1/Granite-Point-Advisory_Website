/* Granite Point Advisory — shared behavior for every page:
   FAQ accordion, mobile menu, nav dropdowns, Calendly (popup + inline), mobile call/book bar. */

function gpToggleFaq(btn){
  var item = btn.parentElement;
  var isOpen = item.classList.contains('is-open');
  var list = item.parentElement;
  list.querySelectorAll('.gp-faq-item').forEach(function(i){
    i.classList.remove('is-open');
    i.querySelector('.gp-faq-a').style.maxHeight = null;
    i.querySelector('.gp-faq-q').setAttribute('aria-expanded','false');
  });
  if(!isOpen){
    item.classList.add('is-open');
    var panel = item.querySelector('.gp-faq-a');
    panel.style.maxHeight = panel.scrollHeight + 'px';
    btn.setAttribute('aria-expanded','true');
  }
}

(function(){
  document.querySelectorAll('.gp-faq-q').forEach(function(b){
    b.addEventListener('click', function(){ gpToggleFaq(b); });
  });

  /* mobile menu */
  var btn = document.getElementById('gpMenuBtn'), menu = document.getElementById('gpMenu');
  function setMenu(open){
    if(!btn || !menu) return;
    menu.classList.toggle('is-open', open);
    btn.setAttribute('aria-expanded', open ? 'true' : 'false');
    btn.setAttribute('aria-label', open ? 'Close menu' : 'Open menu');
  }
  if(btn && menu){
    btn.addEventListener('click', function(){ setMenu(!menu.classList.contains('is-open')); });
    menu.addEventListener('click', function(e){ if(e.target.closest('a')) setMenu(false); });
  }

  /* desktop dropdowns (hover opens via CSS; click/keyboard handled here) */
  var dds = document.querySelectorAll('.gp-dd');
  function closeAll(except){
    dds.forEach(function(d){
      if(d === except) return;
      d.classList.remove('is-open');
      d.querySelector('.gp-dd-btn').setAttribute('aria-expanded','false');
    });
  }
  dds.forEach(function(d){
    var b = d.querySelector('.gp-dd-btn');
    b.addEventListener('click', function(e){
      e.stopPropagation();
      var open = !d.classList.contains('is-open');
      closeAll(d);
      d.classList.toggle('is-open', open);
      b.setAttribute('aria-expanded', open ? 'true' : 'false');
    });
    d.addEventListener('focusout', function(e){ if(!d.contains(e.relatedTarget)) { d.classList.remove('is-open'); b.setAttribute('aria-expanded','false'); } });
  });
  document.addEventListener('click', function(){ closeAll(null); });
  document.addEventListener('keydown', function(e){ if(e.key === 'Escape'){ closeAll(null); setMenu(false); } });
})();

/* Calendly: load only when needed */
(function(){
  var CAL_URL = 'https://calendly.com/jason-granitepointadvisory/30min?hide_gdpr_banner=1&primary_color=2350f0';
  var ready = null;
  function load(){
    if(ready) return ready;
    ready = new Promise(function(resolve, reject){
      var css = document.createElement('link');
      css.rel = 'stylesheet';
      css.href = 'https://assets.calendly.com/assets/external/widget.css';
      document.head.appendChild(css);
      var s = document.createElement('script');
      s.src = 'https://assets.calendly.com/assets/external/widget.js';
      s.async = true;
      s.onload = function(){ window.Calendly ? resolve() : reject(); };
      s.onerror = reject;
      document.body.appendChild(s);
    });
    ready.catch(function(){});
    return ready;
  }
  window.gpCalendlyLoad = load;

  /* links marked data-calendly-popup open the scheduler in an overlay;
     if Calendly is blocked or slow, they fall through to the Calendly page itself */
  document.querySelectorAll('a[data-calendly-popup]').forEach(function(a){
    a.addEventListener('mouseenter', load, { once: true });
    a.addEventListener('click', function(e){
      if(e.metaKey || e.ctrlKey || e.shiftKey || e.button !== 0) return;
      e.preventDefault();
      var done = false;
      var fallback = setTimeout(function(){ if(!done){ done = true; window.location.href = a.href; } }, 4000);
      load().then(function(){
        if(done) return;
        done = true; clearTimeout(fallback);
        Calendly.initPopupWidget({ url: CAL_URL });
      }, function(){
        if(done) return;
        done = true; clearTimeout(fallback);
        window.location.href = a.href;
      });
    });
  });

  /* homepage inline scheduler: preload as it approaches */
  var inline = document.querySelector('.calendly-inline-widget');
  if(inline){
    if('IntersectionObserver' in window){
      var near = new IntersectionObserver(function(en){ if(en[0].isIntersecting){ load(); near.disconnect(); } }, { rootMargin: '1000px 0px' });
      near.observe(inline);
    } else { load(); }
    document.querySelectorAll('a[href="#contact"], a[href="/#contact"]').forEach(function(a){ a.addEventListener('click', load); });
    window.addEventListener('load', function(){ setTimeout(load, 3500); });
  }

  /* hide the mobile call/book bar once the page's booking section is on screen */
  var target = document.querySelector('[data-mbar-hide]'), bar = document.getElementById('gpMbar');
  if(target && bar && 'IntersectionObserver' in window){
    new IntersectionObserver(function(en){ bar.classList.toggle('is-hidden', en[0].isIntersecting); }, { threshold: 0.08 }).observe(target);
  }
})();
