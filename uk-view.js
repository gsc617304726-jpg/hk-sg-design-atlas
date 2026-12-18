function ukCompact(){return matchMedia('(max-width:650px)').matches}
const londonIDs=['ucl','imperial','rca','ual','goldsmiths']
function ukCount(s){return D.programs.filter(p=>p.school===s.id&&eligible(p)).length}
function ukList(schools){
 return ['综合','艺术与设计'].map(k=>{
 const group=schools.filter(s=>s.board===k)
 if(!group.length)return ''
 return '<div class="uk-heading">QS 2026　'+k+'</div>'+group.map(s=>`<button class="schoolrow" data-school="${s.id}"><span class="rank">${s.number}</span><span><strong>${s.name}</strong><small>${s.short} · ${ukCount(s)} 个项目</small></span><span class="arrow">↗</span></button>`).join('')
 }).join('')||'<p class="empty">没有匹配的专业，请尝试其他关键词或切换方向。</p>'
}
function ukMap(){
 const mobile=ukCompact(),list=selectedSchools(),local=list.filter(s=>londonIDs.includes(s.id)).sort((a,b)=>Number(a.board!==b.board)*(a.board==="综合"?-1:1)||a.rank-b.rank),coords=UK_MAP.coords
 const markers=[]
 for(let s of list){
 if(londonIDs.includes(s.id))continue
 const addPin=(k,title,ids)=>{
 let [x,y,l,t]=coords[k],left=l<x,ex=left?l+157:l,ey=t+25
 let count=ids.length
 if(!count)return
 markers.push(`<g class="pin ${state.school===s.id?'selected':''}" tabindex="0" role="button" data-campus="${k}" data-school="${s.id}" aria-label="${title}，${s.name}" style="--delay:-${markers.length*.39}s">
 <circle class="zone-wash" cx="${x}" cy="${y}" r="24"/><circle class="zone-dots" cx="${x}" cy="${y}" r="24"/>
 <polyline class="leader" fill="none" points="${x},${y} ${ex+(left?15:-15)},${ey} ${ex},${ey}"/>
 ${ukDot(x,y,s.board!=='综合')}
 <g class="pin-card"><rect class="label-card" x="${l}" y="${t}" rx="9" width="157" height="50"/><rect class="label-accent" x="${l}" y="${t+12}" width="3" height="26" rx="2"/>
 <text class="short" x="${l+11}" y="${t+21}">${title}</text><text class="pinrank" x="${l+11}" y="${t+39}">${s.board} #${s.number}　·　${count} 项</text></g></g>`)
 }
 let ps=D.programs.filter(p=>p.school===s.id&&eligible(p))
 if(s.id==='glasgow'){addPin(s.id,'GSA · Forres 交互',ps.filter(p=>p.id==='gsa-ixd'));addPin('gsacity','GSA · Glasgow 服务',ps.filter(p=>p.id==='gsa-sd'))}
 else addPin(s.id,s.name,ps)
 }
 const lon=`<g class="pin london-pin" tabindex="0" role="button" aria-label="伦敦院校" data-london="1"><circle class="zone-wash" cx="396" cy="509" r="34"/><circle class="zone-dots" cx="396" cy="509" r="34"/>${ukDot(396,509)}<path d="M404 509H455" stroke="#8364cd" stroke-width="1.3" stroke-dasharray="3 3"/><rect x="449" y="487" width="129" height="45" rx="10" fill="#5141cc"/><text x="461" y="514" style="font-size:14px;fill:white">伦敦 · ${local.length} 校　↗</text></g>`
 const right=local.length?`<g transform="translate(610 115)" class="ukLondon"><rect class="inset" width="280" height="398" rx="24"/><text x="22" y="36" class="ukcaps">LONDON  /  伦敦</text><text x="22" y="59" class="minor">同城院校索引　·　${local.reduce((n,s)=>n+ukCount(s),0)} 个项目</text>
 ${local.map((s,i)=>`<g class="pin" role="button" tabindex="0" data-school="${s.id}" aria-label="${s.name}" style="--delay:-${i*.47}s" transform="translate(15 ${78+61*i})"><rect class="label-card" width="250" height="54" rx="10"/>${ukDot(21,27,s.board!=='综合')}<text x="44" y="22" class="short">${s.name}</text><text x="44" y="41" class="pinrank">${s.short}　·　${s.board} #${s.number}</text><text x="225" y="30" class="short">↗</text></g>`).join('')}</g><path d="M578 509Q593 509 610 480" fill="none" stroke="#ab9bdb" stroke-dasharray="3 4"/>`:''
 return `<g class="uk-chart"><text x="28" y="48" class="region-title">英国</text><text x="28" y="70" class="region-en">UNITED KINGDOM</text>${UK_MAP.land}<g class="map-pins">${markers.join('')}${local.length?lon:''}</g>${mobile?'':right}<g class="compass" transform="translate(542 68)"><text y="-18" text-anchor="middle">N</text><path d="M0 -12 L-5 6 0 3 5 6Z"/></g></g>`
}
function ukDot(x,y,art=false){return `<g class="beacon ${art?'rose':''}" transform="translate(${x} ${y})"><circle class="pin-glow" r="17"/><circle class="pulse pulse-one" r="8"/><circle class="pulse pulse-two" r="8"/><circle class="pin-disc" r="8"/><circle class="pin-core" r="3.7"/></g>`}
function ukMount(list){
 const el=$('#map')
 if(!$('#ukPortfolio')){
 const select=document.createElement('select')
 select.id='ukPortfolio';select.className='uk-select';select.setAttribute('aria-label','按作品集要求筛选')
 select.innerHTML=['全部作品集要求','必交','按阶段','按背景','鼓励提交','可选','未列必交'].map((t,i)=>'<option value="'+(i?t:'')+'">'+t+'</option>').join('')
 select.value=state.port||''
 select.onchange=()=>{state.port=select.value;state.school=null;$('#sheet').innerHTML='';updateMap()}
 $('.sidebar .chips').after(select)
 }
 el.setAttribute('viewBox',ukCompact()?'0 0 596 615':'0 0 900 620')
 $('#schoollist').innerHTML=ukList(list)
 const local=list.filter(s=>londonIDs.includes(s.id))
 const open=()=>{$('#sheet').innerHTML='<aside class="sheet"><button class="close" id="closesheet" aria-label="关闭">×</button><div class="eyebrow">LONDON</div><h2>伦敦院校</h2>'+ukList(local)+'</aside>';bindSchools();$('#closesheet').onclick=()=>{$('#sheet').innerHTML='';state.school=null}}
 const pin=$('[data-london]')
 if(pin){pin.onclick=open;pin.onkeydown=e=>{if(['Enter',' '].includes(e.key)){e.preventDefault();open()}}}
 $('.mapcredits').innerHTML='<a href="https://www.naturalearthdata.com/" target="_blank" rel="noopener">Natural Earth · 1:50m 海岸线 ↗</a>'
 $('.mapnote').textContent='按城市定位 · 连接线为示意 · 伦敦合并展示'
 const caption=$('.sidebar footer')
 caption.innerHTML='QS 2026 综合与艺术设计分榜排序<br>网页更新于 '+D.verified
 if(state.school&&!list.some(s=>s.id===state.school)){$('#sheet').innerHTML='';state.school=null}
}
function ukSources(p){
 const desc=u=>u.includes('topuniversities')?'QS 排名':u.includes('website-files')?'GSA 官方指南':u.includes('prospects.ac.uk')?'Prospects':u.includes('service.gov.uk')?'英国政府职业资料':u.includes('intogames.org')?'Into Games':u.includes('iim.fr')?'IIM':u.includes('ied.edu')?'IED':u.includes('programme-spec')||u.includes('.pdf')?'文档原文':new URL(u).hostname.replace(/^www\./,'')
 return p.urls.length?`<div class="uk-links">${p.urls.map((u,i)=>`<a target="_blank" rel="noopener noreferrer" href="${esc(u)}">${i===0&&p.owner?'专业官网':esc(desc(u))} ↗</a>`).join('')}</div>`:''
}
function ukPage(p){
 const pr=p.owner?P(p.owner):null
 const pic=p.images[0],isCareer=p.category==='jobs'
 const tip=['专业介绍','研究与教学','课程单元','材料要求'][p.tab]
 const source=(p.images||[]).map((path,i)=>{
  const label=p.captions?.[i]||p.caption
  const url=(i===0?p.dest:null)||p.originals?.[i]||p.urls[0]
  const caption=i?'查阅对应原文':pr?'查阅'+tip+'原文':'查看岗位职责'
  const link=url&&(!i||url.split('#')[0]!==p.originals?.[i-1]?.split('#')[0])?`<a class="uk-open" href="${esc(url)}" target="_blank" rel="noopener noreferrer">${caption} ↗</a>`:''
  const ref=p.images.length>1?(i+1)+' / '+p.images.length+'　':''
  return `<div style="margin-bottom:16px"><button type="button" class="shot" data-image="${asset(path)}"><img src="${asset(path)}" alt="${esc(p.title+' · '+label)}"><span>${ref}${esc(label)}　·　点击放大 ↗</span></button>${link}</div>`
 }).join('')
 const origin=!pic&&pr?`<a class="uk-open" href="${esc(p.dest)}" target="_blank" rel="noopener noreferrer">查阅${tip}原文 ↗</a>`:''
 const inner=`<div class="highlight">${esc(p.highlight)}</div>${p.tables.map(tablehtml).join('')}${p.texts.map(t=>`<div class="textpart ${t.role==='label'?'label':''}">${esc(t.text)}</div>`).join('')}`
 let extra=''
 if(p.list)extra='<div class="uk-picks">'+p.list.map(id=>`<a href="${route('program/'+id+'/apply')}">${S(P(id).school).short} · ${P(id).name} ↗</a>`).join('')+'</div>'
 const archived=p.slide&&p.slide<=84&&p.n!==3&&p.n!==4?`<details><summary>查看早期 PPT 第 ${p.slide} 页（历史版本）</summary><p>旧稿内容可能与当前招生资料不同，申请请以上方更新及官网为准。</p><img class="slideimg" data-level="uk" data-slide="${p.slide}" alt="历史资料"></details>`:''
 return `<article class="uk-article"><div class="sectiontitle"><h2>${esc(p.title)}</h2><a href="${route('page/'+p.n)}">资料 ${String(p.n).padStart(3,'0')} ↗</a></div>
 <div class="${pic?'evidence':''}">${pic?'<div>'+source+'</div>':''}<div class="uk-copy">${inner}${!pic?origin:''}</div></div>${extra}
 ${ukSources(p)}<p class="uk-foot">${isCareer?'职业资料用于了解工作任务，不代表当前有空缺。':pr?['项目练习为学习建议，学制按全日制说明。','依据公开教师名单或研究成果整理，具体授课与指导人选以院系安排为准。','课程举例含 2026/27 公布版本，选修和学分可能调整。','IELTS 以总分 / 单项最低分表示。未列必交的项目仍可能要求补件。'][p.tab]:'网页更新于 '+D.verified}</p>${archived}</article>`
}
function ukJobLinks(jobs,p){
 return `<div class="highlight"><strong>从「${esc(p.key)}」开始准备求职作品</strong><br>${esc(p.project)}</div><div class="uk-jobs">${jobs.map(j=>`<section><h3><a href="${route('job/'+j.id)}">${esc(j.name)} ↗</a></h3><p>${esc(j.task)}</p><p><strong>作品集重点　</strong>${esc(j.evidence||j.practice)}</p><a target="_blank" rel="noopener noreferrer" href="${esc(j.url)}">${esc(j.label)} ↗</a>${j.also?`<p><small>延伸阅读　<a target="_blank" rel="noopener noreferrer" href="${esc(j.also.url)}">${esc(j.also.label)} ↗</a></small></p>`:''}</section>`).join('')}</div><p class="uk-foot">以上链接介绍岗位职责与技能，供选课和准备作品集使用。具体招聘以雇主当期公告为准。</p>`
}
