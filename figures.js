// Kétfázisú gyakorlat-illusztrációk: Everkinetic, CC BY-SA 4.0 (lásd img/LICENSE.md)
export const figure = (ex, cls = '', act = 'pause') => ex.img ? `<button type="button" class="fig ${cls}${ex.one ? ' still' : ''}" data-act="${act}" data-id="${ex.id}" aria-label="${ex.name}, ${act === 'zoom' ? 'nagyítás' : 'mozgás megállítása vagy indítása'}">
  <img src="img/${ex.img}-1.webp" alt="" decoding="async">${ex.one ? '' : `<img src="img/${ex.img}-2.webp" alt="" decoding="async">`}</button>` : '';
