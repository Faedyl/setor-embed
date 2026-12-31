"use strict";var SetorEmbed=(()=>{var H=Object.defineProperty;var W=Object.getOwnPropertyDescriptor;var Y=Object.getOwnPropertyNames;var V=Object.prototype.hasOwnProperty;var K=(e,t)=>{for(var o in t)H(e,o,{get:t[o],enumerable:!0})},G=(e,t,o,r)=>{if(t&&typeof t=="object"||typeof t=="function")for(let n of Y(t))!V.call(e,n)&&n!==o&&H(e,n,{get:()=>t[n],enumerable:!(r=W(t,n))||r.enumerable});return e};var X=e=>G(H({},"__esModule",{value:!0}),e);var le={};K(le,{DEFAULT_BASE_URL:()=>R,SetorPortalElement:()=>S,buildPortalUrl:()=>h,closeAll:()=>A,default:()=>ae,defineSetorPortalElement:()=>O,mount:()=>k,open:()=>x,parseEmbedMessage:()=>E,resolveAllowedOrigin:()=>v,resolvePortalBase:()=>U});var Q=new Set(["setor:ready","setor:resize","setor:join","setor:upload","setor:complete"]);function E(e,t){if(!t||e.origin!==t)return null;let o=e.data;if(!o||typeof o!="object")return null;let r=o;if(r.source!=="setor-embed"||typeof r.type!="string"||!Q.has(r.type)||typeof r.workspace!="string"||typeof r.request!="string")return null;if(r.type==="setor:resize"){let n=Number(r.height);return!Number.isFinite(n)||n<=0?null:{source:"setor-embed",version:Number(r.version??1),type:"setor:resize",workspace:r.workspace,request:r.request,height:Math.ceil(n)}}return r}var R="https://setor.id",Z=/^[a-z0-9](?:[a-z0-9-]{0,118}[a-z0-9])?$/i;function ee(e){let t=(e??R).trim(),o;try{o=new URL(t)}catch{throw new Error(`Invalid Setor.id baseUrl: "${t}".`)}if(o.protocol!=="https:"&&o.protocol!=="http:")throw new Error(`Unsupported protocol for baseUrl: "${o.protocol}".`);return o.origin}function I(e,t){let o=e.trim();if(!Z.test(o))throw new Error(`Invalid Setor.id ${t} slug: "${e}".`);return o}function U(e){if(e.url&&e.url.trim().length>0){let n;try{n=new URL(e.url.trim())}catch{throw new Error(`Invalid Setor.id portal URL: "${e.url}".`)}if(n.protocol!=="https:"&&n.protocol!=="http:")throw new Error(`Unsupported protocol for portal URL: "${n.protocol}".`);if(n.pathname.split("/").filter(Boolean).length<2)throw new Error(`Setor.id portal URL must include workspace and request slugs: "${e.url}".`);return n}if(!e.workspace||!e.request)throw new Error("Provide either `url` or both `workspace` and `request`.");let t=ee(e.baseUrl),o=I(e.workspace,"workspace"),r=I(e.request,"request");return new URL(`/${encodeURIComponent(o)}/${encodeURIComponent(r)}`,t)}function h(e){let t=U(e);(e.mode??"modal")==="popup"?t.searchParams.delete("embed"):t.searchParams.set("embed","1");let r=e.prefill?.name?.trim(),n=e.prefill?.phone?.trim();return r&&t.searchParams.set("name",r.slice(0,120)),n&&t.searchParams.set("phone",n.slice(0,40)),t.toString()}function v(e){return U(e).origin}var P="#1F4E5F",F="setor-embed-overlay-styles",T=new Set;function te(){if(typeof document>"u"||document.getElementById(F))return;let e=document.createElement("style");e.id=F,e.textContent=`
.setor-embed-backdrop {
	position: fixed;
	inset: 0;
	z-index: 2147483000;
	background: rgba(17, 22, 19, 0.56);
	display: flex;
	align-items: center;
	justify-content: center;
	padding: 16px;
	box-sizing: border-box;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
.setor-embed-backdrop--drawer {
	justify-content: flex-end;
	align-items: stretch;
	padding: 0;
}
.setor-embed-dialog {
	position: relative;
	width: 100%;
	max-width: 720px;
	height: min(88vh, 780px);
	background: #ffffff;
	border-radius: 12px;
	box-shadow: 0 24px 64px rgba(0, 0, 0, 0.24);
	display: flex;
	flex-direction: column;
	overflow: hidden;
	box-sizing: border-box;
}
.setor-embed-dialog--drawer {
	max-width: 540px;
	height: 100vh;
	border-radius: 0;
}
.setor-embed-bar {
	display: flex;
	align-items: center;
	justify-content: space-between;
	gap: 12px;
	padding: 10px 14px;
	border-bottom: 1px solid #e2e5e3;
	background: #f8f9f8;
	flex-shrink: 0;
}
.setor-embed-bar-title {
	font-size: 13px;
	font-weight: 600;
	color: #141715;
	white-space: nowrap;
	overflow: hidden;
	text-overflow: ellipsis;
}
.setor-embed-bar-actions {
	display: flex;
	align-items: center;
	gap: 10px;
	flex-shrink: 0;
}
.setor-embed-ext-link {
	font-size: 12.5px;
	font-weight: 500;
	color: var(--setor-accent, ${P});
	text-decoration: none;
}
.setor-embed-ext-link:hover {
	text-decoration: underline;
}
.setor-embed-close {
	width: 30px;
	height: 30px;
	border: 1px solid #cfd4d1;
	background: #ffffff;
	color: #141715;
	border-radius: 6px;
	font-size: 18px;
	line-height: 1;
	cursor: pointer;
	display: inline-flex;
	align-items: center;
	justify-content: center;
}
.setor-embed-close:hover {
	background: #f0f2f1;
}
.setor-embed-close:focus-visible {
	outline: 2px solid var(--setor-accent, ${P});
	outline-offset: 2px;
}
.setor-embed-frame-wrap {
	position: relative;
	flex: 1 1 auto;
	background: #ffffff;
}
.setor-embed-loading {
	position: absolute;
	inset: 0;
	display: flex;
	align-items: center;
	justify-content: center;
	font-size: 14px;
	color: #535855;
	background: #ffffff;
	pointer-events: none;
}
.setor-embed-iframe {
	display: block;
	width: 100%;
	height: 100%;
	border: 0;
	background: #ffffff;
}
`,document.head.appendChild(e)}function _(e,t){switch(e.type){case"setor:ready":t.onReady?.(e);break;case"setor:resize":t.onResize?.(e);break;case"setor:join":t.onJoin?.(e);break;case"setor:upload":t.onUpload?.(e);break;case"setor:complete":t.onComplete?.(e);break}}function j(e,t){let o=document.createElement("iframe");return o.src=e,o.title=t,o.className="setor-embed-iframe",o.allow="clipboard-write",o.loading="eager",o}function A(){for(let e of Array.from(T))e()}function x(e){let t=e.mode??"modal",o=h({...e,mode:t}),r=h({...e,mode:"popup"}),n=v(e),d=e.title??"Portal Setor.id";if(t==="popup"){let J=Math.max(0,Math.round(window.screenX+(window.outerWidth-680)/2)),D=Math.max(0,Math.round(window.screenY+(window.outerHeight-780)/2)),C=window.open(o,"setor_portal_popup",`popup=yes,width=680,height=780,left=${J},top=${D},noopener=yes`),q=()=>{C&&!C.closed&&C.close(),e.onClose?.()};return{iframe:null,popup:C,close:q,destroy:q}}if(t==="inline")throw new Error("Use SetorEmbed.mount(target, options) for inline mode.");te();let u=document.body.style.overflow,s=document.activeElement,a=document.createElement("div");a.className=`setor-embed-backdrop${t==="drawer"?" setor-embed-backdrop--drawer":""}`,a.style.setProperty("--setor-accent",e.accent||P);let f=document.createElement("div");f.className=`setor-embed-dialog${t==="drawer"?" setor-embed-dialog--drawer":""}`,f.setAttribute("role","dialog"),f.setAttribute("aria-modal","true"),f.setAttribute("aria-label",d);let p=document.createElement("div");p.className="setor-embed-bar";let l=document.createElement("span");l.className="setor-embed-bar-title",l.textContent=d;let i=document.createElement("div");i.className="setor-embed-bar-actions";let m=document.createElement("a");m.className="setor-embed-ext-link",m.href=r,m.target="_blank",m.rel="noopener",m.textContent="Buka di tab baru \u2197";let c=document.createElement("button");c.type="button",c.className="setor-embed-close",c.setAttribute("aria-label","Tutup portal"),c.textContent="\xD7",i.append(m,c),p.append(l,i);let L=document.createElement("div");L.className="setor-embed-frame-wrap";let w=document.createElement("div");w.className="setor-embed-loading",w.textContent="Memuat portal Setor.id\u2026";let y=j(o,d);y.addEventListener("load",()=>{w.remove()}),L.append(w,y),f.append(p,L),a.appendChild(f),document.body.appendChild(a),document.body.style.overflow="hidden";let z=!1,$=g=>{if(y.contentWindow&&g.source!==y.contentWindow)return;let M=E(g,n);M&&(M.type==="setor:ready"&&w.remove(),_(M,e))},B=g=>{g.key==="Escape"&&b()},N=g=>{g.target===a&&b()},b=()=>{z||(z=!0,T.delete(b),window.removeEventListener("message",$),window.removeEventListener("keydown",B),a.removeEventListener("click",N),c.removeEventListener("click",b),a.remove(),document.body.style.overflow=u,s?.focus?.(),e.onClose?.())};return T.add(b),window.addEventListener("message",$),window.addEventListener("keydown",B),a.addEventListener("click",N),c.addEventListener("click",b),c.focus(),{iframe:y,popup:null,close:b,destroy:b}}function k(e,t){let o=typeof e=="string"?document.querySelector(e):e;if(!o)throw new Error("SetorEmbed.mount target element was not found.");let r=h({...t,mode:"inline"}),n=v(t),d=Math.max(240,Math.round(t.minHeight??480)),u=t.title??"Portal Setor.id",s=j(r,u);s.style.width="100%",s.style.minHeight=`${d}px`,s.style.height=`${d}px`,s.style.border="0",s.style.display="block",s.style.borderRadius="8px";let a=p=>{if(s.contentWindow&&p.source!==s.contentWindow)return;let l=E(p,n);if(l){if(l.type==="setor:resize"){let i=Math.max(d,Math.min(4e3,l.height));s.style.height=`${i}px`}_(l,t)}};return window.addEventListener("message",a),o.replaceChildren(s),{iframe:s,destroy:()=>{window.removeEventListener("message",a),s.remove()}}}var oe=["workspace","request","url","base-url","mode","label","accent","variant","prefill-name","prefill-phone","min-height"],re=new Set(["modal","drawer","inline","popup"]);function ne(e){let t=(e??"modal").trim().toLowerCase();return re.has(t)?t:"modal"}var se=typeof HTMLElement<"u"?HTMLElement:class{},S=class extends se{constructor(){super();this.shadow=null;this.mountHandle=null;this.openHandle=null;typeof this.attachShadow=="function"&&(this.shadow=this.attachShadow({mode:"open"}))}static get observedAttributes(){return oe}connectedCallback(){this.render()}disconnectedCallback(){this.cleanup()}attributeChangedCallback(){this.isConnected&&this.render()}getTargetOptions(){let o=this.getAttribute("workspace")??void 0,r=this.getAttribute("request")??void 0,n=this.getAttribute("url")??void 0,d=this.getAttribute("base-url")??void 0,u=this.getAttribute("prefill-name")??void 0,s=this.getAttribute("prefill-phone")??void 0;return{workspace:o,request:r,url:n,baseUrl:d,prefill:u||s?{name:u,phone:s}:void 0}}emit(o,r){this.dispatchEvent(new CustomEvent(o,{detail:r,bubbles:!0,composed:!0}))}cleanup(){this.mountHandle?.destroy(),this.mountHandle=null,this.openHandle?.destroy(),this.openHandle=null}render(){if(!this.shadow)return;this.cleanup();let o=ne(this.getAttribute("mode")),r=this.getAttribute("accent")?.trim()||"#1F4E5F",n=this.getAttribute("label")?.trim()||"Setor Berkas",d=this.getAttribute("variant")?.trim().toLowerCase()==="outline"?"outline":"solid",u=Number(this.getAttribute("min-height")??480)||480,s=this.getTargetOptions(),a=document.createElement("style");if(a.textContent=`
:host {
	display: inline-block;
	font-family: -apple-system, BlinkMacSystemFont, "Segoe UI", Roboto, sans-serif;
}
:host([mode="inline"]) {
	display: block;
	width: 100%;
}
.setor-trigger {
	appearance: none;
	display: inline-flex;
	align-items: center;
	justify-content: center;
	gap: 8px;
	padding: 10px 18px;
	border-radius: 8px;
	border: 1.5px solid ${r};
	background: ${d==="outline"?"#ffffff":r};
	color: ${d==="outline"?r:"#ffffff"};
	font-family: inherit;
	font-size: 14px;
	font-weight: 600;
	line-height: 1.25;
	cursor: pointer;
	transition: opacity 0.15s ease, transform 0.1s ease;
}
.setor-trigger:hover {
	opacity: 0.92;
}
.setor-trigger:active {
	transform: translateY(1px);
}
.setor-trigger:focus-visible {
	outline: 3px solid ${r};
	outline-offset: 2px;
}
.setor-inline-wrap {
	width: 100%;
}
.setor-error {
	margin: 0;
	padding: 10px 12px;
	border-radius: 6px;
	border: 1px solid #d59a9a;
	background: #fdf2f2;
	color: #8e1f1f;
	font-size: 13px;
}
`,!!!(s.url||s.workspace&&s.request)){let i=document.createElement("p");i.className="setor-error",i.textContent="Setor.id embed: set `url` or both `workspace` and `request`.",this.shadow.replaceChildren(a,i);return}let p={onReady:i=>this.emit("setor-ready",i),onJoin:i=>this.emit("setor-join",i),onUpload:i=>this.emit("setor-upload",i),onComplete:i=>this.emit("setor-complete",i),onClose:()=>{this.openHandle=null,this.emit("setor-close")}};if(o==="inline"){let i=document.createElement("div");i.className="setor-inline-wrap",this.shadow.replaceChildren(a,i);try{this.mountHandle=k(i,{...s,minHeight:u,title:n,...p})}catch(m){let c=document.createElement("p");c.className="setor-error",c.textContent=m instanceof Error?m.message:"Unable to load Setor.id portal.",this.shadow.replaceChildren(a,c)}return}let l=document.createElement("button");l.type="button",l.className="setor-trigger",l.textContent=n,l.addEventListener("click",()=>{this.openHandle?.close(),this.openHandle=x({...s,mode:o,accent:r,title:n,...p})}),this.shadow.replaceChildren(a,l)}};function O(e="setor-portal"){typeof customElements<"u"&&!customElements.get(e)&&customElements.define(e,S)}O("setor-portal");var ie={open:x,mount:k,closeAll:A,buildPortalUrl:h,resolveAllowedOrigin:v,parseEmbedMessage:E,defineSetorPortalElement:O};var ae=ie;return X(le);})();
if(typeof window!=="undefined"){window.SetorEmbed=Object.assign({},window.SetorEmbed,SetorEmbed.default||{});}
