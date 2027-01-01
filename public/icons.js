const icons={
  menu:'<path d="M3 5.5h18M3 12h18M3 18.5h18"/>',
  collection:'<rect x="3" y="5" width="4" height="14" rx="2"/><rect x="10" y="3" width="4" height="16" rx="2"/><rect x="17" y="6" width="4" height="13" rx="2"/>',
  calendar:'<rect x="3" y="5" width="18" height="16" rx="3"/><path d="M7 3v4m10-4v4M3 10h18m-13 5 3 3 5-5"/>',
  person:'<circle cx="12" cy="7.5" r="4"/><path d="M4.5 21v-1a7.5 6 0 0 1 15 0v1Z"/>',
  journal:'<path d="M12 6C9 4 5 4 2 5v14c3-1 7-1 10 1 3-2 7-2 10-1V5c-3-1-7-1-10 1v14M6 9h2m8 0h2M6 13h2m8 0h2"/>',
  share:'<path d="M12 15V2m-5 5 5-5 5 5M7 11H4a1 1 0 0 0-1 1v8a1 1 0 0 0 1 1h16a1 1 0 0 0 1-1v-8a1 1 0 0 0-1-1h-3"/>',
  polish:'<path d="M9 10V3Q9 2 10 2H14Q15 2 15 3V10M8 10H16Q19 10 19 14V19Q19 22 16 22H8Q5 22 5 19V14Q5 10 8 10ZM8 14V17"/>',
  bookmark:'<path d="M6 3a1 1 0 0 0-1 1v17l7-4.5 7 4.5V4a1 1 0 0 0-1-1z"/>',
  heart:'<path d="M20.7 5.5a5.6 5.6 0 0 0-8 .2L12 6.5l-.8-.8a5.6 5.6 0 0 0-7.9 7.9l8.7 8 8.7-8a5.75 5.75 0 0 0 0-8.1Z"/>',
  shop:'<path d="M4.6 3h14.8L22 9a3.35 3.35 0 0 1-6.7 0 3.3 3.3 0 0 1-6.6 0A3.35 3.35 0 0 1 2 9zM4 13v8h16v-8M9 21v-6h5v6M9 3l-.3 6m6.3-6 .3 6"/>',
  hand:'<path d="M7.5 12V5a1.6 1.6 0 0 1 3.2 0v5.5-7.3a1.6 1.6 0 0 1 3.2 0V10 4.4a1.6 1.6 0 0 1 3.2 0V11 7a1.6 1.6 0 0 1 3.2 0v7.5A7.5 7.5 0 0 1 12.8 22h-.4a8 8 0 0 1-5.6-2.3L2 14a1.9 1.9 0 0 1 2.8-2.5l2.7 2.3z"/>',
  camera:'<rect x="2" y="6" width="20" height="15" rx="3"/><path d="m7 6 1.75-3h6.5L17 6"/><circle cx="12" cy="13" r="4"/>',
  image:'<rect x="3" y="3" width="18" height="18" rx="2.8"/><circle cx="8.5" cy="8.5" r="1.7"/><path d="m3.3 17.5 4-4a2 2 0 0 1 2.8 0l1 1L16 10a2 2 0 0 1 2.6.1l2.4 2.7M11 14.5l2.8 2.8"/>',
  undo:'<path d="M4 5v6h6M4 11c2-3.1 4.6-5 8.6-5A7.4 7.4 0 0 1 20 13.4C20 17 17.2 20 13.5 20H9"/>',
  redo:'<path d="M20 5v6h-6m6 0c-2-3.1-4.6-5-8.6-5A7.4 7.4 0 0 0 4 13.4C4 17 6.8 20 10.5 20H15"/>',
  expand:'<path d="M4 9V4h5m6 0h5v5M4 15v5h5m6 0h5v-5"/>',
  down:'<path d="m6 9 6 6 6-6"/>',
  next:'<path d="m9 6 6 6-6 6"/>',
  back:'<path d="m15 6-6 6 6 6"/>',
  search:'<circle cx="10.5" cy="10.5" r="7.5"/><path d="m16 16 5.5 5.5"/>',
  sliders:'<circle cx="8" cy="7" r="2.5"/><circle cx="16" cy="17" r="2.5"/><path d="M3 7h2.5m5 0H21M3 17h10.5m5 0H21"/>',
  shuffle:'<path d="M3 6h2c5.8 0 7 12 13 12h3m-3-3 3 3-3 3M3 18h2c2 0 3.3-1.3 4.4-2.9M14.4 8.1C15.5 6.7 16.7 6 18 6h3m-3-3 3 3-3 3"/>',
  check:'<path d="m4.5 12 5 5 10-10"/>',
  close:'<path d="m6 6 12 12M6 18 18 6"/>',
  plus:'<path d="M5 12h14M12 5v14"/>',
  trash:'<path d="M3 6h18M6 6l1 15h10l1-15M9 6V3h6v3m-5 4 .3 7M14 10l-.3 7"/>',
  edit:'<path d="M4 16 16 4a2.8 2.8 0 0 1 4 4L8 20l-5 1ZM14 6l4 4"/>',
  download:'<path d="M12 3v12m-5-5 5 5 5-5M4 16v5h16v-5"/>',
  copy:'<rect x="8" y="8" width="13" height="13" rx="2"/><path d="M16 5V3H3v13h2"/>',
  rotate:'<path d="M4 10a8 8 0 1 1 1 7M3 4v7h7"/>',
  flip:'<path d="M19 8A8 8 0 0 0 5 6L3 9m18-6v6h-6m-10 7a8 8 0 0 0 14 2l2-3M3 21v-6h6"/>',
  cameraSwitch:'<path d="M3 13V8a2 2 0 0 1 2-2h2l2-3h6l2 3h2a2 2 0 0 1 2 2v10a2 2 0 0 1-2 2h-4M7 16h6l-3-3m3 3-3 3"/>'
};
export const icon=(name,size=20)=>'<svg width="'+size+'" height="'+size+'" viewBox="0 0 24 24" fill="none" stroke="currentColor" stroke-width="1.8" stroke-linecap="round" stroke-linejoin="round" aria-hidden="true">'+icons[name]+'</svg>';
export function hydrate(el=document){
  el.querySelectorAll('i[data-i]').forEach(i=>i.outerHTML=icon(i.dataset.i,i.dataset.size||20));
}
