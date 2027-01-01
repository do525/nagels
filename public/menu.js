import {$} from './ui.js';

export function initMenu(){
  const menu=$('#site-menu'),open=$('#open-menu');
  const studio=()=>{if($('#workspace').hidden)$('#back-studio').click()};
  open.onclick=()=>{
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
      if(['open-designer','inspire','singles','full-sets'].includes(target))studio();
      $('#'+target).click();
      if(target==='full-sets'||target==='singles')$('.library').scrollIntoView({block:'start'});
    };
  }
}
