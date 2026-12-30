/**
 * Bundled by jsDelivr using Rollup v4.62.2 and esbuild v0.28.1.
 * Original file: /npm/extend@1.2.1/index.js
 *
 * Do NOT use SRI with dynamically generated files! More information: https://www.jsdelivr.com/using-sri-with-dynamic-files
 */
var l,y;function v(){if(y)return l;y=1;var s=Object.prototype.hasOwnProperty,_=Object.prototype.toString;function p(e){if(!e||_.call(e)!=="[object Object]"||e.nodeType||e.setInterval)return!1;var o=s.call(e,"constructor"),a=s.call(e.constructor.prototype,"isPrototypeOf");if(e.constructor&&!o&&!a)return!1;var r;for(r in e);return r===void 0||s.call(e,r)}return l=function e(){var o,a,r,n,f,c,t=arguments[0]||{},i=1,d=arguments.length,u=!1;for(typeof t=="boolean"&&(u=t,t=arguments[1]||{},i=2),typeof t!="object"&&typeof t!="function"&&(t={});i<d;i++)if((o=arguments[i])!=null)for(a in o)r=t[a],n=o[a],t!==n&&(u&&n&&(p(n)||(f=Array.isArray(n)))?(f?(f=!1,c=r&&Array.isArray(r)?r:[]):c=r&&p(r)?r:{},t[a]=e(u,c,n)):n!==void 0&&(t[a]=n));return t},l}var g=v();export{g as default};
