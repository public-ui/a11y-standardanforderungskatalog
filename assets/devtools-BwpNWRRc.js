import{C as e,D as t,E as n,O as r,S as i,T as a,_,b as s,g,h,k as u,m,v,w as p,x as d,y as l}from"./index-Dgs_RKZx.js";function c(e,t){try{Object.defineProperty((()=>{let e=p().KoliBri;return e===void 0&&(e={},Object.defineProperty(p(),"KoliBri",{value:e,writable:!1})),e})(),e,{get:function(){return t}})}catch{r.debug(`KoliBri property ${e} is already bind.`)}}var o=(e,t)=>r.debug(`${e} ${t?``:`not `}activated`),f=()=>{if(h(),n()&&(m(),c(`a11yColorContrast`,_),c(`querySelector`,v),c(`querySelectorAll`,d),c(`querySelectorColors`,g),c(`utils`,(function(){return i})),c(`parseJson`,s),c(`stringifyJson`,l),o(`Development mode`,n()),o(`Experimental mode`,e()),o(`Color contrast analysis`,t()),setTimeout((()=>{try{let e=a(),t=e?.body;if(e&&t&&typeof e.createElement==`function`){let n=e.createElement(u(`svg`));n.setAttribute(`aria-label`,`KoliBri-DevTools`),n.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),n.setAttribute(`role`,`toolbar`),n.setAttribute(`style`,`position: fixed;color: black;font-size: 200%;bottom: 0.25rem;right: 0.25rem;`),n.innerHTML=`<svg
  xmlns="http://www.w3.org/2000/svg"
  width="50"
  height="50"
  viewBox="0 0 600 600"
>
  <path d="M353 322L213 304V434L353 322Z" fill="#047" />
  <path d="M209 564V304L149 434L209 564Z" fill="#047" />
  <path d="M357 316L417 250L361 210L275 244L357 316Z" fill="#047" />
  <path d="M353 318L35 36L213 300L353 318Z" fill="#047" />
  <path d="M329 218L237 92L250 222L272 241L329 218Z" fill="#047" />
  <path d="M391 286L565 272L421 252L391 286Z" fill="#047" />
</svg>`,t.appendChild(n)}}catch(e){r.debug([`Could not initialize DevTools UI (likely in SSR/test environment):`,e])}}),100),t())){let e=setTimeout((()=>{clearTimeout(e);try{let e=a(),t=e?.body;e&&t&&typeof e.createElement==`function`&&setInterval((()=>{i.queryHtmlElementColors(e.createElement(u(`div`)),_(t),!1,!1)}),1e4)}catch(e){r.debug([`Could not initialize color contrast analysis:`,e])}}),2500)}};export{f as initialize};