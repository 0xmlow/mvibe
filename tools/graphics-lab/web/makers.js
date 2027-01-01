// By Artists, For Artists: tools other artists made, each credited and opened on its maker's own site. Nothing here is copied in.
const TELL='https://github.com/0xmlow/mvibe/issues/new?title=By%20Artists%2C%20For%20Artists';
export function artists({el,btn,go,list}){
  const all=list.flatMap(a=>a.tools.map(t=>({...t,by:a.name}))),kinds=[...new Set(all.map(t=>t.kind))],st={kind:'All',q:''};
  const out=(url,cls,...kids)=>el('a',{href:url,target:'_blank',rel:'noopener noreferrer',className:cls},...kids);
  const card=(t,by)=>{const a=out(t.url,'atool',el('small',{textContent:t.kind}),el('b',{textContent:t.name}),el('span',{textContent:t.about}),el('em',{textContent:[by&&`By ${by}`,t.tag].filter(Boolean).join('. ')}));a.ariaLabel=`${t.name} by ${t.by||by}, opens on their site`;return a};
  const shelf=()=>{const picks=['Frame Studio','Diither','GEOM ASCII Generator','Hydra','Signal Glitch Lab','Space Type Generator','Glyph Drawing Club','FlexReel','Constraint Systems','Turtletoy','Base64 SVG Converter','Silk'].map(n=>all.find(t=>t.name===n)).filter(Boolean);
    return el('section',{},el('header',{},el('h2',{textContent:'By Artists, For Artists'}),el('p',{textContent:`${all.length} tools made by ${list.length} other artists and makers. Each opens on its maker's own site.`}),btn('See all',()=>go('By artists'))),el('div',{className:'shelf'},...picks.map(t=>card(t,t.by))))};
  function page(H){
    const box=el('div',{className:'makers'}),said=el('p',{className:'said',role:'status'}),q=el('input',{type:'search',placeholder:'Find a tool or an artist',ariaLabel:'Find a tool or an artist',value:st.q});
    const chips=el('div',{className:'chips'},...['All',...kinds].map(k=>btn(k,()=>{st.kind=k;for(const c of chips.children)c.ariaPressed=c.textContent===k;show()},{ariaPressed:k===st.kind})));
    const show=()=>{const w=st.q.toLowerCase().split(/\s+/).filter(Boolean);let n=0;
      box.replaceChildren(...list.map(a=>{const T=a.tools.filter(t=>(st.kind==='All'||t.kind===st.kind)&&w.every(x=>[a.name,t.name,t.about,t.kind].join(' ').toLowerCase().includes(x)));n+=T.length;
        return T.length?el('section',{className:'maker'},el('div',{className:'who'},el('h3',{textContent:a.name}),el('p',{textContent:a.about}),out(a.site,'',`Visit ${a.name}`)),el('div',{className:'atools'},...T.map(t=>card(t)))):null}).filter(Boolean));
      said.textContent=n?`${n} tool${n===1?'':'s'}`:'Nothing matches. Try another word or pick All.'};
    q.oninput=()=>{st.q=q.value;show()};show();
    H.replaceChildren(el('div',{className:'byhead'},el('h2',{},el('span',{textContent:'BY ARTISTS,'}),' ',el('span',{textContent:'FOR ARTISTS'})),el('p',{textContent:'Tools other artists made and share, nearly all of them free. Every one opens on its maker\'s own site, and the credit is theirs. Save your work there, then drop it on your board here.'}),el('div',{className:'bysearch'},q,out(TELL,'suggest','Suggest a tool')),chips,said),box,
      el('p',{className:'byfoot'},'Made one of these, and want it changed or taken down? ',out(TELL,'','Tell us'),'. We do not run these sites, so check each one\'s own terms before you sell what you make.'))}
  return{shelf,page,find:all.map(t=>[t.name,`By ${t.by}`,()=>{window.open(t.url,'_blank','noopener,noreferrer')}])}}
