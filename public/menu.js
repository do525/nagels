import {$,modal,dialog} from './ui.js';
import {library} from './collection.js';
import {marineTitle,marineSets} from './marine.js';
import {shapeFor,lengthFor} from './shapes.js';
import {icon} from './icons.js';

export function initMenu(thumb,chooseSet,showSingles){
  const menu=$('#site-menu'),open=$('#open-menu'),highlight=$('#menu-marine');
  const studio=()=>{if($('#workspace').hidden)$('#back-studio').click()};
  const looks=()=>marineSets.filter(s=>!library.blocked.has(s.number));
  const hasSingles=()=>library.items.some(d=>d.collection===marineTitle);
  open.onclick=()=>{
    const set=looks()[0];
    highlight.hidden=!set&&!hasSingles();
    highlight.querySelector('.set-preview')?.remove();
    if(set)highlight.lastElementChild.before(thumb(set.nails,true));
    open.setAttribute('aria-expanded','true');
    menu.showModal();menu.scrollTop=0;
  };
  menu.onclose=()=>open.setAttribute('aria-expanded','false');
  menu.addEventListener('click',e=>{
    if(e.target.closest('button'))menu.close();
    if(e.target===menu&&e.clientX<menu.getBoundingClientRect().left)menu.close();
  },true);
  for(const button of document.querySelectorAll('[data-go]')){
    const target=button.dataset.go;
    button.onclick=()=>{
      if(['open-designer','inspire','full-sets'].includes(target))studio();
      $('#'+target).click();
      if(target==='full-sets')$('.library').scrollIntoView({block:'start'});
    };
  }
  highlight.onclick=()=>{
    studio();
    const available=looks();
    if(!available.length)return showSingles(marineTitle);
    modal(marineTitle,`
      <div id="marine-selection">
        <p>Kies een set om de vorm, lengte en versieringen te passen.</p>
        <div id="marine-looks"></div>
        <div class="marine-footer">
          <label><input id="marine-both" type="checkbox" checked> Beide handen</label>
          <button class="link" id="marine-singles">Losse nagels ${icon('next',16)}</button>
        </div>
      </div>`);
    for(const set of available){
      const b=document.createElement('button');
      b.innerHTML='<span><small>#'+set.number+'</small><strong>'+set.name+'</strong><span>'+
        shapeFor(set.nails[2]).name+' · '+lengthFor(set.nails[2]).name+'</span></span>'+icon('next',17);
      b.prepend(thumb(set.nails));
      b.onclick=()=>{chooseSet(set,$('#marine-both').checked);window.scrollTo(0,0)};
      $('#marine-looks').append(b);
    }
    $('#marine-singles').hidden=!hasSingles();
    $('#marine-singles').onclick=()=>{dialog.close();showSingles(marineTitle)};
  };
}
