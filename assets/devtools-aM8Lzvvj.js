import{C as e,D as t,E as n,O as r,S as i,T as a,_ as o,b as s,g as c,h as l,k as u,m as d,v as f,w as p,x as m,y as h}from"./index-thp-pkfR.js";function g(e,t){try{Object.defineProperty((()=>{let e=p().KoliBri;return e===void 0&&(e={},Object.defineProperty(p(),"KoliBri",{value:e,writable:!1})),e})(),e,{get:function(){return t}})}catch{r.debug(`KoliBri property ${e} is already bind.`)}}var _=(e,t)=>r.debug(`${e} ${t?``:`not `}activated`),v=()=>{if(l(),n()&&(d(),g(`a11yColorContrast`,o),g(`querySelector`,f),g(`querySelectorAll`,m),g(`querySelectorColors`,c),g(`utils`,(function(){return i})),g(`parseJson`,s),g(`stringifyJson`,h),_(`Development mode`,n()),_(`Experimental mode`,e()),_(`Color contrast analysis`,t()),setTimeout((()=>{try{let e=a(),t=e?.body;if(e&&t&&typeof e.createElement==`function`){let n=e.createElement(u(`svg`));n.setAttribute(`aria-label`,`KoliBri-DevTools`),n.setAttribute(`xmlns`,`http://www.w3.org/2000/svg`),n.setAttribute(`role`,`toolbar`),n.setAttribute(`style`,`position: fixed;color: black;font-size: 200%;bottom: 0.25rem;right: 0.25rem;`),n.innerHTML=`<svg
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
</svg>`,t.appendChild(n)}}catch(e){r.debug([`Could not initialize DevTools UI (likely in SSR/test environment):`,e])}}),100),t())){let e=setTimeout((()=>{clearTimeout(e);try{let e=a(),t=e?.body;e&&t&&typeof e.createElement==`function`&&setInterval((()=>{i.queryHtmlElementColors(e.createElement(u(`div`)),o(t),!1,!1)}),1e4)}catch(e){r.debug([`Could not initialize color contrast analysis:`,e])}}),2500)}};export{v as initialize};