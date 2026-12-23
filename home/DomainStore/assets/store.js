(function(){var g=document.getElementById('grid');if(!g)return;var q=document.getElementById('q'),so=document.getElementById('sort'),ct=document.getElementById('count'),cat='';
var items=[].slice.call(g.children);
function run(){var t=q.value.trim().toLowerCase(),n=0;
items.forEach(function(el){var ok=(!cat||el.getAttribute('data-cat')===cat)&&(!t||el.getAttribute('data-q').indexOf(t)>-1);el.hidden=!ok;if(ok)n++;});
var k=so.value;items.slice().sort(function(a,b){var pa=+a.getAttribute('data-price'),pb=+b.getAttribute('data-price');
if(k==='plh')return pa-pb;if(k==='phl')return pb-pa;if(k==='az')return a.getAttribute('data-d').localeCompare(b.getAttribute('data-d'));
return a.getAttribute('data-rank')-b.getAttribute('data-rank');}).forEach(function(el){g.appendChild(el);});
ct.textContent=n+(n===1?' domain':' domains');}
q.addEventListener('input',run);so.addEventListener('change',run);
[].forEach.call(document.querySelectorAll('.chip'),function(b){b.addEventListener('click',function(){cat=b.getAttribute('data-cat');
[].forEach.call(document.querySelectorAll('.chip'),function(x){x.setAttribute('aria-pressed',x===b?'true':'false');});run();});});})();
