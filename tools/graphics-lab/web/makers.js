// By Artists, For Artists: tools artists made, tools made for artists, and skills for AI helpers.
// Tools are links to their makers' own sites, never copies. The lab's own skills live in skills/ as .md (to read) and .zip (to add to Claude).
const TELL='https://github.com/0xmlow/mvibe/issues/new?title=By%20Artists%2C%20For%20Artists';
const SETS=[['by','By artists'],['for','For artists'],['skills','Skills']];
const INTRO={by:'Tools made by artists and makers, each on its maker\'s own site. The credit is theirs.',for:'Good tools for any studio, sorted by the job. Most are free, and the card says when one is not.',skills:'A skill is a page of instructions that teaches an AI helper one job. In Claude, add the zip under Skills in your settings. Anywhere else, copy it and paste it before your question.'};
export function artists({el,btn,go,say,list}){
  const D={by:list.by||[],for:list.for||[],skills:list.skills||[]},picks=list.picks,flat=s=>D[s].flatMap(a=>a.tools.map(t=>({...t,by:t.by||(s==='by'?a.name:'')}))),count=s=>D[s].reduce((n,a)=>n+a.tools.length,0);
  const st={set:'by',kind:'All',q:''},tools=[...flat('by'),...flat('for')];
  const fine=picks?el('section',{className:'picks',ariaLabel:picks.name},el('h3',{textContent:picks.name}),el('p',{textContent:picks.about}),el('div',{className:'atools'})):null;
  const out=(url,cls,...kids)=>el('a',{href:url,target:'_blank',rel:'noopener noreferrer',className:cls},...kids);
  const line=(t,by)=>[by&&`By ${by}`,t.tag].filter(Boolean).join('. ');
  const copy=async t=>{try{const r=await fetch(`skills/${t.file}.md`);if(!r.ok)throw 0;await navigator.clipboard.writeText(await r.text());say(`${t.name} copied. Paste it into any AI chat.`)}catch{say('That did not copy. Use Download instead.')}};
  const card=(t,by,kind=true)=>{const top=kind?[el('small',{textContent:t.kind})]:[];
    if(t.file)return el('div',{className:'atool own'},...top,el('b',{textContent:t.name}),el('span',{textContent:t.about}),el('div',{className:'get'},el('a',{href:`skills/${t.file}.zip`,download:`${t.file}.zip`,textContent:'Download',ariaLabel:`Download ${t.name}`}),btn('Copy',()=>copy(t),{ariaLabel:`Copy ${t.name}`})));
    const a=out(t.url,'atool',...top,el('b',{textContent:t.name}),el('span',{textContent:t.about}),el('em',{textContent:line(t,by)}));a.ariaLabel=`${t.name}${t.by||by?` by ${t.by||by}`:''}, opens on their site`;return a};
  if(fine)fine.lastChild.append(...picks.tools.map(t=>{const a=card(t,'');a.rel='sponsored noopener';return a}));
  const shelf=()=>{const picks=['Frame Studio','Diither','Electric Zine Maker','Hydra','Signal Glitch Lab','Space Type Generator','Glaze','Glyph Drawing Club','Krita','Downpour','GEOM ASCII Generator','Orca','Turtletoy','Decker'].map(n=>tools.find(t=>t.name===n)).filter(Boolean);
    return el('section',{},el('header',{},el('h2',{textContent:'By Artists, For Artists'}),el('p',{textContent:`${tools.length} tools and ${count('skills')} AI skills for your studio.`}),btn('See all',()=>go('By artists'))),el('div',{className:'shelf'},...picks.map(t=>card(t,t.by))))};
  function page(H){
    const box=el('div',{className:'makers'}),said=el('p',{className:'said',role:'status'}),intro=el('p',{className:'intro'}),q=el('input',{type:'search',placeholder:'Find a tool, skill or artist',ariaLabel:'Find a tool, skill or artist',value:st.q}),chips=el('div',{className:'chips'});
    const sets=el('div',{className:'sets'},...SETS.map(([k,n])=>{const b=btn('',()=>{st.set=k;st.kind='All';st.q=q.value='';show()});b.dataset.set=k;b.append(el('b',{textContent:n}),el('small',{textContent:count(k)}));return b}));
    const part=(s,a,T)=>{const by=s==='by';return el('section',{className:'maker'},el('div',{className:'who'},el('h3',{textContent:a.name}),...(a.about?[el('p',{textContent:a.about})]:[]),...(a.own?[el('p',{textContent:'Written for this lab with AI help.'})]:[]),...(a.site?[out(a.site,'',`Visit ${a.name}`)]:[])),el('div',{className:'atools'},...T.map(t=>card(t,by?'':t.by,by))))};
    const show=()=>{const w=st.q.toLowerCase().split(/\s+/).filter(Boolean),find=w.length>0;let n=0;
      for(const b of sets.children)b.ariaPressed=!find&&b.dataset.set===st.set;intro.hidden=chips.hidden=find;intro.textContent=INTRO[st.set];
      const kinds=['All',...new Set(D[st.set].flatMap(a=>a.tools.map(t=>t.kind)))];chips.replaceChildren(...kinds.map(k=>btn(k,()=>{st.kind=k;show()},{ariaPressed:k===st.kind})));
      box.replaceChildren(...(find?SETS.map(s=>s[0]):[st.set]).flatMap(s=>D[s].map(a=>{const T=a.tools.filter(t=>find?w.every(x=>[a.name,t.name,t.about,t.kind,t.by,t.tag].join(' ').toLowerCase().includes(x)):st.kind==='All'||t.kind===st.kind);n+=T.length;return T.length?part(s,a,T):null}).filter(Boolean)));
      said.textContent=find?(n?`${n} found in everything`:'Nothing matches. Try another word.'):`${n} ${st.set==='skills'?'skill':'tool'}${n===1?'':'s'}`};
    q.oninput=()=>{st.q=q.value;show()};show();
    H.replaceChildren(el('div',{className:'byhead'},el('h2',{},el('span',{textContent:'BY ARTISTS,'}),' ',el('span',{textContent:'FOR ARTISTS'})),sets,intro,el('div',{className:'bysearch'},q,out(TELL,'suggest','Suggest a tool'),...(fine?[btn('What MLow uses',()=>fine.scrollIntoView({behavior:matchMedia('(prefers-reduced-motion:reduce)').matches?'auto':'smooth'}),{className:'suggest'})]:[])),chips,said),box,...(fine?[fine]:[]),
      el('p',{className:'byfoot'},'Made one of these, and want it changed or taken down? ',out(TELL,'','Tell us'),'. We do not run these sites or skills. Check each one\'s terms before you sell what you make, and read a skill before you add it, since some can run code on your computer.'))}
  const open=t=>()=>{window.open(t.url,'_blank','noopener,noreferrer')};
  return{shelf,page,find:[...(picks?picks.tools.map(t=>[t.name,`MLow uses this. ${t.tag}`,open(t)]):[]),...tools.map(t=>[t.name,t.by?`By ${t.by}`:`For artists, ${t.kind}`,open(t)]),...flat('skills').map(t=>[t.name,'AI skill',t.url?open(t):()=>{Object.assign(st,{set:'skills',kind:t.kind,q:''});go('By artists')}])]}}
