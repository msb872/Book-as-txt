(()=>{'use strict';
const KEY='book_as_txt_studio_v2', $=id=>document.getElementById(id), fa=n=>new Intl.NumberFormat('fa-IR').format(n);
const defaultBook=()=>({version:3,title:'کتاب جدید',author:'',subtitle:'',coverStyle:'modern',coverNote:'',publisher:'',pageNumberStyle:'fa',pageSize:'A5',pageMargin:'normal',fontSize:'12',lineHeight:'1.8',font:'Tahoma, Arial, sans-serif',header:'',footer:'',oddHeader:'',evenHeader:'',oddFooter:'',evenFooter:'',watermark:'',chapterStart:'new',notes:[],bibliography:'',activeId:'c1',chapters:[{id:'c1',title:'فصل اول',html:'<h1>فصل اول</h1><p>نوشتن کتاب خود را از اینجا آغاز کنید...</p>'}]});
let book=load(),saveTimer;
function load(){try{const x=JSON.parse(localStorage.getItem(KEY));if(x&&Array.isArray(x.chapters)&&x.chapters.length)return x}catch(e){}return defaultBook()}
function cleanHtml(html){const doc=new DOMParser().parseFromString('<div>'+String(html||'')+'</div>','text/html'),root=doc.body.firstElementChild;root.querySelectorAll('script,style,iframe,object,embed,form,svg,video,audio').forEach(n=>n.remove());root.querySelectorAll('*').forEach(el=>[...el.attributes].forEach(a=>{const v=a.value.trim();if(/^on/i.test(a.name)||a.name==='srcdoc'||(a.name==='href'&&!/^(https?:|mailto:|#)/i.test(v))||(a.name==='src'&&!/^(https?:|data:image\/(png|jpeg|jpg|gif|webp);base64,)/i.test(v)))el.removeAttribute(a.name)}));return root.innerHTML}
function active(){return book.chapters.find(c=>c.id===book.activeId)||book.chapters[0]}
function persist(){clearTimeout(saveTimer);$('saveStatus').textContent='در حال ذخیره...';saveTimer=setTimeout(()=>{try{localStorage.setItem(KEY,JSON.stringify(book));$('saveStatus').textContent='ذخیره شد · '+new Date().toLocaleTimeString('fa-IR',{hour:'2-digit',minute:'2-digit'})}catch(e){$('saveStatus').textContent='فضای ذخیره‌سازی کافی نیست؛ خروجی JSON بگیرید'}},300)}
function syncMeta(){book.title=$('bookTitle').value;book.author=$('bookAuthor').value;book.pageSize=$('pageSize').value;book.pageMargin=$('pageMargin').value;book.fontSize=$('fontSize').value;book.lineHeight=$('lineHeight').value;book.font=$('bookFont').value;book.header=$('runningHeader').value;book.footer=$('runningFooter').value;book.subtitle=$('bookSubtitle').value;book.coverStyle=$('coverStyle').value;book.coverNote=$('coverNote').value;book.publisher=$('publisherName').value;book.pageNumberStyle=$('pageNumberStyle').value;book.oddHeader=$('oddHeader').value;book.evenHeader=$('evenHeader').value;book.oddFooter=$('oddFooter').value;book.evenFooter=$('evenFooter').value;book.watermark=$('watermarkText').value;book.chapterStart=$('chapterStart').value;$('paperBookTitle').textContent=book.header||book.title;$('paperAuthor').textContent=book.author;$('paperFooterText').textContent=book.footer||'Book-as-txt';applyPageSettings();persist()}
function renderList(){const list=$('chapterList');list.replaceChildren();book.chapters.forEach((c,i)=>{const b=document.createElement('button');b.className='chapter-item'+(c.id===book.activeId?' active':'');b.type='button';b.textContent=fa(i+1)+' · '+c.title;b.addEventListener('click',()=>switchChapter(c.id));list.append(b)});$('chapterCount').textContent=fa(book.chapters.length)+' فصل'}
function countWords(){const t=$('chapterEditor').innerText.trim();$('wordCount').textContent=fa(t?t.split(/\s+/).length:0)+' واژه'}
function renderActive(){const c=active();if(!c)return;$('currentChapterHeading').textContent=c.title;$('chapterEditor').innerHTML=cleanHtml(c.html);$('paperBookTitle').textContent=book.header||book.title;$('paperAuthor').textContent=book.author;$('paperFooterText').textContent=book.footer||'Book-as-txt';$('chapterEditor').style.fontFamily=book.font;applyPageSettings();countWords();renderList()}
function saveActive(){const c=active();if(c)c.html=cleanHtml($('chapterEditor').innerHTML)}
function applyPageSettings(){const paper=$('paper'),editor=$('chapterEditor');if(!paper||!editor)return;const sizes={A5:['148mm','210mm'],A4:['210mm','297mm'],Letter:['8.5in','11in']},size=sizes[book.pageSize]||sizes.A5,margins={normal:'18mm',narrow:'12mm',wide:'25mm'};paper.style.setProperty('--page-width',size[0]);paper.style.setProperty('--page-height',size[1]);paper.style.setProperty('--page-margin',margins[book.pageMargin]||margins.normal);paper.style.fontFamily=book.font;editor.style.fontSize=(Number(book.fontSize)||12)+'pt';editor.style.lineHeight=String(Number(book.lineHeight)||1.8);$('layoutStatus').textContent=book.pageSize+' · حاشیه '+(book.pageMargin==='wide'?'زیاد':book.pageMargin==='narrow'?'کم':'استاندارد')+' · '+fa(Number(book.fontSize)||12)+' پوینت'}
function switchChapter(id){saveActive();book.activeId=id;renderActive();persist()}
function addChapter(){saveActive();const n=book.chapters.length+1,id='c'+Date.now(),title='فصل '+fa(n);book.chapters.push({id,title,html:'<h1>'+title+'</h1><p>متن فصل را اینجا بنویسید...</p>'});book.activeId=id;renderActive();persist()}
function escapeText(s){return String(s||'').replace(/[&<>"]/g,ch=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;'}[ch]))}
function slug(s){return String(s||'book').trim().replace(/[^\u0600-\u06FF\w-]+/g,'-').replace(/^-|-$/g,'')||'book'}
function pageNumber(n){return book.pageNumberStyle==='en'?String(n):fa(n)}
function romanNumber(n){let out='';[[1000,'M'],[900,'CM'],[500,'D'],[400,'CD'],[100,'C'],[90,'XC'],[50,'L'],[40,'XL'],[10,'X'],[9,'IX'],[5,'V'],[4,'IV'],[1,'I']].forEach(([v,s])=>{while(n>=v){out+=s;n-=v}});return out.toLowerCase()}
function cssString(value){return String(value||'').replace(/\\/g,'\\\\').replace(/"/g,'\\"').replace(/[\\r\\n]/g,' ')}
function createCoverElement(){
 const cover=document.createElement('div');cover.className='preview-cover-art cover-style-'+(book.coverStyle||'modern');
 const title=document.createElement('h1');title.className='cover-title';title.textContent=book.title||'کتاب جدید';cover.append(title);
 if(book.subtitle){const sub=document.createElement('p');sub.className='cover-subtitle';sub.textContent=book.subtitle;cover.append(sub)}
 if(book.coverNote){const note=document.createElement('p');note.className='cover-note';note.textContent=book.coverNote;cover.append(note)}
 if(book.author){const author=document.createElement('p');author.className='cover-author';author.textContent=book.author;cover.append(author)}
 if(book.publisher){const publisher=document.createElement('p');publisher.className='cover-publisher';publisher.textContent=book.publisher;cover.append(publisher)}
 return cover
}
function download(name,data,type){const blob=new Blob([data],{type}),url=URL.createObjectURL(blob),a=document.createElement('a');a.href=url;a.download=name;document.body.append(a);a.click();a.remove();setTimeout(()=>URL.revokeObjectURL(url),1000)}
function collectVisualItems(){const figures=[],tables=[];book.chapters.forEach((c,ci)=>{const d=new DOMParser().parseFromString('<div>'+cleanHtml(c.html)+'</div>','text/html'),root=d.body.firstElementChild;root.querySelectorAll('figure').forEach((el,i)=>figures.push({id:'figure-'+ci+'-'+(i+1),chapter:c.title,caption:el.querySelector('figcaption')?.textContent.trim()||'تصویر بدون زیرنویس'}));root.querySelectorAll('table').forEach((el,i)=>tables.push({id:'table-'+ci+'-'+(i+1),chapter:c.title,caption:el.querySelector('caption')?.textContent.trim()||'جدول بدون عنوان'}));});return {figures,tables}}
function chapterBody(c,index){const d=new DOMParser().parseFromString('<div>'+cleanHtml(c.html)+'</div>','text/html'),r=d.body.firstElementChild,h=r.querySelector('h1');if(h)h.remove();r.querySelectorAll('sup[data-note-id]').forEach(ref=>{const id=ref.getAttribute('data-note-id'),note=(book.notes||[]).find(n=>n.id===id);if(note){const a=d.createElement('a');a.href='#note-'+id;a.className='book-footnote-ref';a.textContent=ref.textContent||'†';ref.replaceWith(a)}else ref.replaceWith(d.createTextNode(ref.textContent||''))});r.querySelectorAll('figure').forEach((el,i)=>el.id='figure-'+index+'-'+(i+1));r.querySelectorAll('table').forEach((el,i)=>el.id='table-'+index+'-'+(i+1));return r.innerHTML}
function buildBookHtml(){
 saveActive();
 const title=escapeText(book.title||'کتاب'),author=escapeText(book.author),subtitle=escapeText(book.subtitle),note=escapeText(book.coverNote),publisher=escapeText(book.publisher);
 const header=escapeText(book.header||book.title);
 const toc=book.chapters.map((c,i)=>'<li><a href="#chapter-'+i+'">'+(i+1)+'. '+escapeText(c.title)+'</a>'+(window.bookStudioChapterPages&&window.bookStudioChapterPages[c.id]?' <span class="toc-page">'+pageNumber(window.bookStudioChapterPages[c.id])+'</span>':'')+'</li>').join('');
 const sections=book.chapters.map((c,i)=>'<section class="chapter" id="chapter-'+i+'"><h1>'+(i+1)+'. '+escapeText(c.title)+'</h1>'+chapterBody(c,i)+'</section>').join('');
 const cover='<header class="cover cover-style-'+(book.coverStyle||'modern')+'"><div class="cover-inner"><h1>'+title+'</h1>'+(subtitle?'<p class="cover-subtitle">'+subtitle+'</p>':'')+(note?'<p class="cover-note">'+note+'</p>':'')+(author?'<p class="cover-author">'+author+'</p>':'')+(publisher?'<p class="cover-publisher">'+publisher+'</p>':'')+'</div></header>';
 const pageCounter=book.pageNumberStyle==='en'?'decimal':'persian';
 const pageHeightMm=({A5:210,A4:297,Letter:279.4})[book.pageSize]||210;
 const marginMm=({normal:18,narrow:12,wide:25})[book.pageMargin]||18;
 const coverHeight=(pageHeightMm-2*marginMm)+'mm';
 const styles='*{box-sizing:border-box}body{font-family:'+book.font+';direction:rtl;line-height:'+String(Number(book.lineHeight)||1.8)+';font-size:'+String(Number(book.fontSize)||12)+'pt;color:#263746;max-width:760px;margin:40px auto;padding:0 24px}.cover{height:'+coverHeight+';min-height:'+coverHeight+';display:flex;align-items:center;justify-content:center;text-align:center;padding:10mm;break-after:page;page-break-after:always}.cover-inner{position:relative;z-index:1;width:100%;display:flex;flex-direction:column;align-items:center;justify-content:center}.cover h1{font-size:2.5em;line-height:1.55;margin:0 0 15px}.cover-subtitle{font-size:1.1em;margin:0 0 25px}.cover-note{font-size:.85em;margin:0 0 40px}.cover-author{font-size:1.05em;font-weight:bold;margin-top:30px}.cover-publisher{font-size:.8em;margin-top:12px}.cover-style-modern{background:linear-gradient(145deg,#173b59,#285d7d 58%,#83a9bd);color:white;position:relative;overflow:hidden}.cover-style-modern:before{content:"";position:absolute;width:72%;height:72%;border:1px solid #ffffff40;border-radius:50%;top:-22%;left:-24%}.cover-style-classic{background:#f7f1e5;color:#3b3025;border:9px double #9b8054}.cover-style-minimal{background:white;color:#20384b;border-top:9px solid #315b82;border-bottom:1px solid #dce4eb}.toc{break-after:page;page-break-after:always}.toc h1{color:#183b56;border-bottom:1px solid #dce4eb;padding-bottom:10px}.toc ol{padding-right:24px}.toc li{padding:7px 0;border-bottom:1px dotted #c8d2dc}.toc a{color:inherit;text-decoration:none}.toc-page{float:left;color:#78838d;font-variant-numeric:tabular-nums}.chapter{break-before:'+(book.chapterStart==='right'?'right':'page')+';page-break-before:'+(book.chapterStart==='right'?'right':'always')+'}.chapter h1{color:#183b56;border-bottom:1px solid #ddd;padding-bottom:12px}img{max-width:100%;height:auto;break-inside:avoid}figure{margin:18px auto;text-align:center;break-inside:avoid}figcaption{font-size:.85em;color:#687989;margin-top:6px}body:before{content:"'+cssString(book.watermark)+'";position:fixed;inset:40% 0 auto;text-align:center;font-size:38pt;font-weight:800;color:rgba(60,75,90,.08);transform:rotate(-32deg);pointer-events:none;z-index:-1}table{width:100%;border-collapse:collapse;margin:18px 0}td,th{border:1px solid #aebbc5;padding:7px}th{background:#edf3f7}blockquote{border-right:3px solid #8ab;padding:8px 18px;background:#f7f9fb}.book-page-break{break-before:page;page-break-before:always;height:0;border:0;margin:0}@counter-style persian{system:numeric;symbols:"۰" "۱" "۲" "۳" "۴" "۵" "۶" "۷" "۸" "۹";suffix:""}@page{size:'+book.pageSize+';margin:'+(book.pageMargin==='wide'?'25mm':book.pageMargin==='narrow'?'12mm':'18mm')+'}@page :right{@top-center{content:"'+cssString(book.oddHeader||header)+'";font-size:9pt;color:#78838d;border-bottom:1px solid #ddd;width:100%;padding-bottom:5mm}@bottom-center{content:"'+cssString(book.oddFooter||book.footer)+'";font-size:9pt;color:#78838d}}@page :left{@top-center{content:"'+cssString(book.evenHeader||header)+'";font-size:9pt;color:#78838d;border-bottom:1px solid #ddd;width:100%;padding-bottom:5mm}@bottom-center{content:"'+cssString(book.evenFooter||book.footer)+'";font-size:9pt;color:#78838d}}@page cover{@top-center{content:none}@bottom-center{content:none}}@page toc{counter-reset:page 0;@top-center{content:"فهرست مطالب";font-size:9pt;color:#78838d}@bottom-center{content:counter(page,lower-roman);font-size:9pt;color:#78838d}}@page mainmatter{counter-reset:page 0;@top-center{content:"'+cssString(header)+'";font-size:9pt;color:#78838d}@bottom-center{content:"صفحه " counter(page,'+pageCounter+');font-size:9pt;color:#78838d}}.cover{page:cover}.toc{page:toc}.chapter{page:mainmatter}@media(max-width:700px){body{margin:15px auto}}@media print{body{margin:0;max-width:none;padding:0}}';
 const visuals=collectVisualItems(),notes=(book.notes||[]).filter(n=>n&&n.text),refs=String(book.bibliography||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);let back='';if(visuals.figures.length)back+='<section class="backmatter"><h1>فهرست تصاویر</h1><ol>'+visuals.figures.map(x=>'<li><a href="#'+x.id+'">'+escapeText(x.caption)+'</a> · '+escapeText(x.chapter)+'</li>').join('')+'</ol></section>';if(visuals.tables.length)back+='<section class="backmatter"><h1>فهرست جدول‌ها</h1><ol>'+visuals.tables.map(x=>'<li><a href="#'+x.id+'">'+escapeText(x.caption)+'</a> · '+escapeText(x.chapter)+'</li>').join('')+'</ol></section>';if(notes.length)back+='<section class="backmatter" id="endnotes"><h1>یادداشت‌ها</h1><ol>'+notes.map(n=>'<li id="note-'+escapeText(n.id)+'">'+escapeText(n.text)+'</li>').join('')+'</ol></section>';if(refs.length)back+='<section class="backmatter" id="bibliography"><h1>کتابنامه</h1><ol>'+refs.map(x=>'<li>'+escapeText(x)+'</li>').join('')+'</ol></section>';return '<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><meta name="viewport" content="width=device-width,initial-scale=1"><title>'+title+'</title><style>'+styles+'</style></head><body>'+cover+'<nav class="toc"><h1>فهرست مطالب</h1><ol>'+toc+'</ol></nav>'+sections+back+'</body></html>'
}
function paragraphBoundaries(paragraph){
 const doc=paragraph.ownerDocument,walker=doc.createTreeWalker(paragraph,NodeFilter.SHOW_TEXT),items=[];let node;
 while((node=walker.nextNode())){const text=node.nodeValue||'';for(let i=0;i<text.length;i++){if(/\\s/.test(text[i]))items.push({node,offset:i+1})}if(text.length)items.push({node,offset:text.length})}
 const seen=new Set();return items.filter(x=>{const k=x.node===items[0]?.node?x.offset:null;const key=items.indexOf(x);if(seen.has(key))return false;seen.add(key);return true})
}
function rangeFragment(paragraph,start,end){
 const range=document.createRange();if(start)range.setStart(start.node,start.offset);else range.selectNodeContents(paragraph);
 if(end)range.setEnd(end.node,end.offset);else range.setEndAfter(paragraph.lastChild||paragraph);
 return range.cloneContents()
}
function measureParagraphFragment(paragraph,fragment,width){
 const probe=document.createElement('div'),style=getComputedStyle(paragraph);
 probe.style.cssText='position:absolute;visibility:hidden;left:-100000px;top:0;width:'+width+'px;direction:'+style.direction+';font-family:'+style.fontFamily+';font-size:'+style.fontSize+';font-weight:'+style.fontWeight+';font-style:'+style.fontStyle+';line-height:'+style.lineHeight+';letter-spacing:'+style.letterSpacing+';text-align:'+style.textAlign+';white-space:normal;overflow-wrap:anywhere;box-sizing:border-box';
 const p=paragraph.cloneNode(false);p.style.margin=style.margin;p.style.padding=style.padding;p.style.border=style.border;p.append(fragment);probe.append(p);document.body.append(probe);const height=p.getBoundingClientRect().height;probe.remove();return height
}
function splitParagraphForPage(paragraph,available){
 const points=paragraphBoundaries(paragraph);if(points.length<2)return null;
 const width=paragraph.getBoundingClientRect().width;if(!width)return null;
 let lo=0,hi=points.length-1,best=-1;
 while(lo<=hi){const mid=(lo+hi)>>1,frag=rangeFragment(paragraph,null,points[mid]),h=measureParagraphFragment(paragraph,frag.cloneNode(true),width);if(h<=available+1){best=mid;lo=mid+1}else hi=mid-1}
 if(best<0||best>=points.length-1)return null;
 const cut=points[best],first=rangeFragment(paragraph,null,cut),rest=rangeFragment(paragraph,cut,null);
 const a=paragraph.cloneNode(false),b=paragraph.cloneNode(false);a.append(first);b.append(rest);
 return {first:a,rest:b}
}

function buildPaginationPreview(){
 saveActive();const dialog=$('paginationDialog');if(!dialog.open)dialog.showModal();const host=$('paginationPages');host.replaceChildren();
 const size=({A5:['148mm','210mm'],A4:['210mm','297mm'],Letter:['8.5in','11in']})[book.pageSize]||['148mm','210mm'];
 const margin=({normal:'18mm',narrow:'12mm',wide:'25mm'})[book.pageMargin]||'18mm';
 let pages=[],body=null,oversized=0,chapterPages={};
 function makePage(kind='body'){const page=document.createElement('article');page.className='preview-page preview-'+kind+'-page';page.dataset.pageKind=kind;page.style.setProperty('--preview-width',size[0]);page.style.setProperty('--preview-height',size[1]);page.style.setProperty('--preview-margin',margin);page.style.fontFamily=book.font;
 const head=document.createElement('header');head.className='preview-running-header';head.textContent=kind==='cover'?'':kind==='toc'?'فهرست مطالب':(book.header||book.title);
 body=document.createElement('div');body.className='preview-page-content';body.style.fontSize=(Number(book.fontSize)||12)+'pt';body.style.lineHeight=String(Number(book.lineHeight)||1.8);
 const bodyIndex=kind==='body'?pages.filter(p=>p.dataset.pageKind==='body').length+1:0;page.dataset.pageSide=bodyIndex%2?'odd':'even';const odd=bodyIndex%2===1;head.textContent=kind==='cover'?'':kind==='toc'?'فهرست مطالب':(odd?(book.oddHeader||book.header||book.title):(book.evenHeader||book.header||book.title));const foot=document.createElement('footer');foot.className='preview-running-footer';foot.textContent=kind==='cover'?'':(odd?(book.oddFooter||book.footer||book.author||''):(book.evenFooter||book.footer||book.author||''));page.append(head,body,foot);if(kind==='body'&&book.watermark){const wm=document.createElement('div');wm.className='preview-watermark';wm.textContent=book.watermark;page.append(wm)}host.append(page);pages.push(page)}
 function overflow(){return body.scrollHeight>body.clientHeight+1}
 function hasContent(){return body.childNodes.length>0}
 function appendGroup(nodes){
   const fragment=document.createDocumentFragment();nodes.forEach(n=>fragment.append(n));body.append(fragment);
   if(overflow()&&body.childNodes.length>nodes.length){
     nodes.forEach(n=>n.remove());makePage();nodes.forEach(n=>body.append(n));
   }
   // A paragraph is the only text block that may flow across pages. Keep its
   // inline markup intact by splitting a DOM Range at a word boundary.
   if(overflow()&&nodes.length===1&&nodes[0].nodeType===1&&nodes[0].tagName==='P'&&body.childNodes.length===1){
     let current=nodes[0],guard=0;
     while(overflow()&&guard++<100){
       const split=splitParagraphForPage(current,body.clientHeight);
       if(!split){oversized++;break}
       current.replaceWith(split.first);
       makePage();
       body.append(split.rest);
       current=split.rest;
     }
     if(overflow()&&guard>=100)oversized++;
   }else if(overflow()&&body.childNodes.length===nodes.length&&nodes.length===1&&nodes[0].nodeType===1&&nodes[0].tagName==='IMG'){
     // Scale a standalone image to the usable height of the page while
     // preserving its aspect ratio.
     const img=nodes[0];img.style.maxWidth='100%';img.style.maxHeight=Math.max(80,body.clientHeight-8)+'px';img.style.width='auto';img.style.height='auto';img.style.objectFit='contain';img.style.display='block';img.style.marginInline='auto';
     if(overflow())oversized++;
   }else if(overflow()&&body.childNodes.length===nodes.length&&nodes.length===1&&nodes[0].nodeType===1&&nodes[0].tagName==='TABLE'){
     // Split long tables by rows. Repeat the table header on continuation
     // pages and never split an individual row.
     const sourceTable=nodes[0],rows=Array.from(sourceTable.rows);
     if(rows.length&&!rows.some(row=>Array.from(row.cells).some(cell=>cell.rowSpan>1))){
       const makeTableSegment=()=>{
         const table=sourceTable.cloneNode(false);
         Array.from(sourceTable.children).filter(el=>/^(CAPTION|COLGROUP)$/.test(el.tagName)).forEach(el=>table.append(el.cloneNode(true)));
         if(sourceTable.tHead)table.append(sourceTable.tHead.cloneNode(true));
         const tbody=document.createElement('tbody');table.append(tbody);body.append(table);return tbody;
       };
       sourceTable.remove();let tbody=makeTableSegment();
       rows.forEach(row=>{
         const copy=row.cloneNode(true);tbody.append(copy);
         if(overflow()&&tbody.rows.length>1){
           copy.remove();makePage();tbody=makeTableSegment();tbody.append(copy);
         }
         if(overflow()&&tbody.rows.length===1)oversized++;
       });
     }else oversized++;
   }else if(overflow()&&body.childNodes.length===nodes.length){
     // Other indivisible blocks are kept together and reported if too tall.
     oversized++;
   }
 }
 makePage('cover');body.append(createCoverElement());
 makePage('toc');
 const tocHeading=document.createElement('h1');tocHeading.className='preview-toc-title';tocHeading.textContent='فهرست مطالب';body.append(tocHeading);
 const tocRows=[];
 book.chapters.forEach((chapter,index)=>{
   const row=document.createElement('div');row.className='preview-toc-entry';
   const label=document.createElement('span');label.className='toc-label';label.textContent=(index+1)+'. '+chapter.title;
   const leader=document.createElement('span');leader.className='toc-leader';
   const number=document.createElement('span');number.className='toc-page';number.textContent='…';
   row.append(label,leader,number);body.append(row);tocRows.push({row,number,chapter});
   if(overflow()&&body.childNodes.length>2){row.remove();makePage('toc');const continued=document.createElement('h2');continued.className='preview-toc-title';continued.textContent='فهرست مطالب · ادامه';body.append(continued,row)}
   if(overflow()&&body.childNodes.length<=2)oversized++;
 });
 const mainMatterStart=pages.length;
 makePage('body');
 book.chapters.forEach((chapter,index)=>{if(hasContent()){makePage();const bodyCount=pages.filter(p=>p.dataset.pageKind==='body').length;if(book.chapterStart==='right'&&bodyCount%2===0)makePage()}chapterPages[chapter.id]=pages.filter(p=>p.dataset.pageKind==='body').length;const source=document.createElement('div');source.innerHTML=cleanHtml(chapter.html);
 const heading=document.createElement('h1');heading.className='preview-chapter-title';heading.textContent=(index+1)+'. '+chapter.title+' · صفحه '+pageNumber(chapterPages[chapter.id]);
 const nodes=[heading,...Array.from(source.childNodes).map(n=>n.cloneNode(true))];
 for(let i=0;i<nodes.length;i++){
   const node=nodes[i];
   if(node.nodeType===1&&node.classList.contains('book-page-break')){if(hasContent())makePage();continue}
   const group=[node];
   if(node.nodeType===1&&/^H[1-6]$/.test(node.tagName)&&i+1<nodes.length&&!nodes[i+1].classList?.contains('book-page-break'))group.push(nodes[++i]);
   appendGroup(group);
 }
 });
 const visuals=collectVisualItems();const addBackmatter=(title,lines)=>{if(!lines.length)return;makePage();const h=document.createElement('h1');h.className='preview-chapter-title';h.textContent=title;appendGroup([h]);lines.forEach(line=>{const p=document.createElement('p');p.textContent=line;appendGroup([p])})};addBackmatter('فهرست تصاویر',visuals.figures.map((x,i)=>(i+1)+'. '+x.caption+' · '+x.chapter));addBackmatter('فهرست جدول‌ها',visuals.tables.map((x,i)=>(i+1)+'. '+x.caption+' · '+x.chapter));const notes=(book.notes||[]).filter(n=>n&&n.text);addBackmatter('یادداشت‌ها',notes.map((n,i)=>(i+1)+'. '+n.text));const refs=String(book.bibliography||'').split(/\r?\n/).map(x=>x.trim()).filter(Boolean);addBackmatter('کتابنامه',refs);
 const bodyPageCount=pages.filter(page=>page.dataset.pageKind==='body').length;
 tocRows.forEach(item=>{item.number.textContent=chapterPages[item.chapter.id]===undefined?'':pageNumber(chapterPages[item.chapter.id])});
 let frontNumber=0,bodyNumber=0;
 pages.forEach(page=>{
   const kind=page.dataset.pageKind,footer=page.querySelector('.preview-running-footer');
   if(kind==='cover')return;
   const n=document.createElement('span');n.className='preview-page-number';
   if(kind==='toc'){frontNumber++;n.textContent='صفحه '+romanNumber(frontNumber)}
   else{bodyNumber++;n.textContent='صفحه '+pageNumber(bodyNumber)+' از '+pageNumber(bodyPageCount)}
   footer.append(' · ',n);
 });
 window.bookStudioChapterPages=chapterPages;
 pages.forEach(page=>page.querySelectorAll('.preview-chapter-title').forEach(h=>{const m=h.textContent.match(/ · صفحه (.+)$/);if(m)h.dataset.chapterPage=m[1]}));
 $('paginationSummary').textContent=fa(pages.length)+' صفحه · '+fa(book.chapters.length)+' فصل · جلد بدون شماره، فهرست با اعداد رومی، متن اصلی از صفحه ۱'+(oversized?' · '+fa(oversized)+' بلوک بلندتر از ظرفیت صفحه':'');
}

function printPaginationPreview(){
 const pages=[...$('paginationPages').querySelectorAll('.preview-page')];if(!pages.length){buildPaginationPreview();return}
 const w=window.open('','_blank');if(!w){alert('برای چاپ، اجازه بازشدن پنجره جدید را در مرورگر فعال کنید.');return}
 const markup=pages.map(p=>'<section class="print-page '+p.className+'">'+p.innerHTML+'</section>').join('');
 if($('paginationDialog').open)$('paginationDialog').close();
 const styles=`*{box-sizing:border-box}html,body{margin:0;padding:0;direction:rtl;font-family:${book.font};color:#263746}.print-page{position:relative}.preview-watermark{position:absolute;inset:0;display:grid;place-items:center;pointer-events:none;z-index:0;font-size:34pt;font-weight:800;color:rgba(60,75,90,.09);transform:rotate(-32deg);white-space:nowrap}.preview-page-content,.preview-running-header,.preview-running-footer{position:relative;z-index:1}.preview-page{position:relative}.preview-page-content figure{margin:5mm auto;text-align:center;break-inside:avoid}.preview-page-content figcaption{font-size:9pt;color:#687989;margin-top:2mm}.print-page{width:${({A5:'148mm',A4:'210mm',Letter:'8.5in'})[book.pageSize]||'148mm'};height:${({A5:'210mm',A4:'297mm',Letter:'11in'})[book.pageSize]||'210mm'};padding:${({normal:'18mm',narrow:'12mm',wide:'25mm'})[book.pageMargin]||'18mm'};display:flex;flex-direction:column;overflow:hidden;break-after:page;page-break-after:always;font-size:${Number(book.fontSize)||12}pt;line-height:${Number(book.lineHeight)||1.8}}.print-page:last-child{break-after:auto;page-break-after:auto}.preview-running-header{flex:none;font-size:8pt;color:#8995a0;border-bottom:1px solid #e6ebef;padding-bottom:5mm;margin-bottom:5mm}.preview-page-content{flex:1;min-height:0;overflow:hidden;overflow-wrap:anywhere}.preview-page-content h1.preview-chapter-title{font-size:19pt;color:#183b56;border-bottom:1px solid #e4e9ef;padding-bottom:3mm;margin:0 0 6mm;break-after:avoid}.preview-page-content h1,.preview-page-content h2,.preview-page-content h3{break-after:avoid}.preview-page-content p{margin:0 0 4mm;orphans:3;widows:3}.preview-page-content img,.preview-page-content table{max-width:100%;break-inside:avoid;page-break-inside:avoid}.preview-page-content tr{break-inside:avoid;page-break-inside:avoid}.preview-page-content table{border-collapse:collapse}.preview-page-content td,.preview-page-content th{border:1px solid #aebbc5;padding:2mm}.preview-running-footer{flex:none;border-top:1px solid #e6ebef;padding-top:4mm;margin-top:4mm;font-size:8pt;color:#8995a0;display:flex;justify-content:space-between}.preview-cover-page .preview-running-header,.preview-cover-page .preview-running-footer{display:none}.preview-cover-page .preview-page-content{display:flex;align-items:stretch}.preview-cover-art{width:100%;height:100%;padding:16% 11%;display:flex;flex-direction:column;justify-content:center;text-align:center}.cover-style-modern{background:linear-gradient(145deg,#173b59,#285d7d 58%,#83a9bd);color:#fff}.cover-style-classic{background:#f7f1e5;color:#3b3025;border:7px double #9b8054}.cover-style-minimal{background:#fff;color:#20384b;border-top:9px solid #315b82}.cover-title{font-size:30px;font-weight:800;line-height:1.55;margin:0 0 15px}.cover-subtitle{font-size:15px;margin:0 0 26px}.cover-note{font-size:11px;margin:0 0 38px}.cover-author{font-size:15px;font-weight:700;margin-top:auto}.cover-publisher{font-size:10px;margin-top:12px}.preview-toc-title{font-size:20pt;color:#183b56;border-bottom:1px solid #dce4eb;padding-bottom:4mm;margin:0 0 8mm}.preview-toc-entry{display:flex;align-items:baseline;gap:8px;padding:2.5mm 0;border-bottom:1px dotted #c8d2dc;font-size:11pt}.preview-toc-entry .toc-label{flex:1}.preview-toc-entry .toc-leader{flex:1;border-bottom:1px dotted #b9c5cf;min-width:12px}.preview-toc-entry .toc-page{color:#526b80;white-space:nowrap}@page{size:${book.pageSize};margin:0}@media print{body{-webkit-print-color-adjust:exact;print-color-adjust:exact}}`;
 w.document.open();w.document.write('<!doctype html><html lang="fa" dir="rtl"><head><meta charset="utf-8"><title>'+escapeText(book.title)+'</title><style>'+styles+'</style></head><body>'+markup+'</body></html>');w.document.close();setTimeout(()=>{w.focus();w.print()},500)
}

function runPreflight(){saveActive();const errors=[],warnings=[],seen=new Set(),used=new Set();let images=0,figures=0,tables=0;book.chapters.forEach((c,i)=>{const title=c.title.trim().toLocaleLowerCase();if(!title)errors.push('فصل '+(i+1)+' عنوان ندارد.');if(seen.has(title))warnings.push('عنوان فصل تکراری: '+c.title);seen.add(title);const d=new DOMParser().parseFromString('<div>'+cleanHtml(c.html)+'</div>','text/html'),root=d.body.firstElementChild;root.querySelectorAll('h1,h2,h3,h4,h5,h6').forEach(h=>{if(!h.textContent.trim())warnings.push('عنوان خالی در فصل '+c.title)});root.querySelectorAll('img').forEach(img=>{images++;if(!img.getAttribute('alt')?.trim())errors.push('تصویر بدون متن جایگزین در فصل '+c.title)});root.querySelectorAll('figure').forEach(f=>{figures++;if(!f.querySelector('figcaption')?.textContent.trim())warnings.push('تصویر بدون زیرنویس در فصل '+c.title)});root.querySelectorAll('table').forEach(t=>{tables++;if(!t.querySelector('caption')?.textContent.trim())warnings.push('جدول بدون عنوان در فصل '+c.title)});root.querySelectorAll('sup[data-note-id]').forEach(n=>used.add(n.getAttribute('data-note-id')))});const notes=book.notes||[],ids=new Set(notes.map(n=>n.id));used.forEach(id=>{if(!ids.has(id))errors.push('ارجاع به یادداشت حذف‌شده وجود دارد')});notes.forEach(n=>{if(!used.has(n.id))warnings.push('یادداشت بدون ارجاع: '+n.text.slice(0,50))});alert(['گزارش کنترل پیش از خروجی','فصل‌ها: '+book.chapters.length+' | تصاویر: '+images+' | شکل‌ها: '+figures+' | جدول‌ها: '+tables+' | یادداشت‌ها: '+notes.length,'خطاها: '+errors.length,'هشدارها: '+warnings.length,'',...errors.map(x=>'خطا: '+x),...warnings.map(x=>'هشدار: '+x)].join('\n'))}
function exportHtml(){buildPaginationPreview();if($('paginationDialog').open)$('paginationDialog').close();download(slug(book.title)+'.html',buildBookHtml(),'text/html;charset=utf-8');persist()}
function printBook(){buildPaginationPreview();printPaginationPreview();persist()}
function exportJson(){saveActive();book.version=4;download(slug(book.title)+'-project.json',JSON.stringify(book,null,2),'application/json;charset=utf-8');persist()}
function importJson(file){if(!file)return;if(file.size>30*1024*1024){alert('حجم فایل پروژه بیش از ۳۰ مگابایت است.');return}const reader=new FileReader();reader.onload=()=>{try{const data=JSON.parse(reader.result);if(!data||!Array.isArray(data.chapters)||!data.chapters.length||data.chapters.length>300)throw new Error('ساختار پروژه معتبر نیست');if(!confirm('پروژه فعلی با اطلاعات فایل جایگزین شود؟'))return;book={...defaultBook(),...data,subtitle:String(data.subtitle||'').slice(0,180),coverStyle:['modern','classic','minimal'].includes(data.coverStyle)?data.coverStyle:'modern',coverNote:String(data.coverNote||'').slice(0,180),publisher:String(data.publisher||'').slice(0,120),pageNumberStyle:data.pageNumberStyle==='en'?'en':'fa',pageMargin:['normal','narrow','wide'].includes(data.pageMargin)?data.pageMargin:'normal',fontSize:['11','12','13','14','15'].includes(String(data.fontSize))?String(data.fontSize):'12',lineHeight:['1.6','1.8','2','2.2'].includes(String(data.lineHeight))?String(data.lineHeight):'1.8',title:String(data.title||'کتاب جدید').slice(0,200),author:String(data.author||'').slice(0,120),pageSize:['A4','A5','Letter'].includes(data.pageSize)?data.pageSize:'A5',font:['Tahoma, Arial, sans-serif','Arial, sans-serif','Georgia, serif','Vazirmatn, Tahoma, sans-serif'].includes(data.font)?data.font:'Tahoma, Arial, sans-serif',header:String(data.header||'').slice(0,200),footer:String(data.footer||'').slice(0,200),oddHeader:String(data.oddHeader||'').slice(0,200),evenHeader:String(data.evenHeader||'').slice(0,200),oddFooter:String(data.oddFooter||'').slice(0,200),evenFooter:String(data.evenFooter||'').slice(0,200),watermark:String(data.watermark||'').slice(0,100),chapterStart:data.chapterStart==='right'?'right':'new',notes:Array.isArray(data.notes)?data.notes.slice(0,500).map((n,i)=>({id:String(n.id||'note-'+i).slice(0,80),text:String(n.text||'').slice(0,3000)})):[],bibliography:String(data.bibliography||'').slice(0,30000),chapters:data.chapters.map((c,i)=>({id:String(c.id||'c'+i).slice(0,80),title:String(c.title||'فصل '+(i+1)).slice(0,200),html:cleanHtml(c.html)}))};if(!book.chapters.some(c=>c.id===book.activeId))book.activeId=book.chapters[0].id;$('bookTitle').value=book.title;$('bookAuthor').value=book.author;$('pageSize').value=book.pageSize;$('pageMargin').value=book.pageMargin||'normal';$('fontSize').value=book.fontSize||'12';$('lineHeight').value=book.lineHeight||'1.8';$('bookFont').value=book.font;$('runningHeader').value=book.header||'';$('runningFooter').value=book.footer||'';$('bookSubtitle').value=book.subtitle||'';$('coverStyle').value=book.coverStyle||'modern';$('coverNote').value=book.coverNote||'';$('publisherName').value=book.publisher||'';$('pageNumberStyle').value=book.pageNumberStyle||'fa';$('oddHeader').value=book.oddHeader||'';$('evenHeader').value=book.evenHeader||'';$('oddFooter').value=book.oddFooter||'';$('evenFooter').value=book.evenFooter||'';$('watermarkText').value=book.watermark||'';$('chapterStart').value=book.chapterStart||'new';$('bibliographyText').value=book.bibliography||'';renderActive();syncMeta();alert('پروژه با موفقیت بازیابی شد.')}catch(e){alert('فایل JSON معتبر نیست یا ساختار آن پشتیبانی نمی‌شود.')}};reader.readAsText(file)}
$('bookTitle').value=book.title;$('bookAuthor').value=book.author;$('pageSize').value=book.pageSize;$('pageMargin').value=book.pageMargin;$('fontSize').value=book.fontSize;$('lineHeight').value=book.lineHeight;$('bookFont').value=book.font;$('runningHeader').value=book.header||'';$('runningFooter').value=book.footer||'';$('bookSubtitle').value=book.subtitle||'';$('coverStyle').value=book.coverStyle||'modern';$('coverNote').value=book.coverNote||'';$('publisherName').value=book.publisher||'';$('pageNumberStyle').value=book.pageNumberStyle||'fa';$('oddHeader').value=book.oddHeader||'';$('evenHeader').value=book.evenHeader||'';$('oddFooter').value=book.oddFooter||'';$('evenFooter').value=book.evenFooter||'';$('watermarkText').value=book.watermark||'';$('chapterStart').value=book.chapterStart||'new';$('bibliographyText').value=book.bibliography||'';
['bookTitle','bookAuthor','pageSize','pageMargin','fontSize','lineHeight','bookFont','runningHeader','runningFooter','bookSubtitle','coverStyle','coverNote','publisherName','pageNumberStyle','oddHeader','evenHeader','oddFooter','evenFooter','watermarkText','chapterStart'].forEach(id=>$(id).addEventListener('change',()=>{syncMeta();renderActive()}));
$('bibliographyText').addEventListener('input',e=>{book.bibliography=e.target.value.slice(0,30000);persist()});
$('footnoteBtn').addEventListener('click',()=>{const text=prompt('متن یادداشت پایانی را وارد کنید:');if(!text||!text.trim())return;const id='note-'+Date.now().toString(36)+'-'+Math.random().toString(36).slice(2,7);book.notes=Array.isArray(book.notes)?book.notes:[];book.notes.push({id,text:text.trim().slice(0,3000)});document.execCommand('insertHTML',false,'<sup class="book-footnote-ref" data-note-id="'+id+'">'+book.notes.length+'</sup>');$('chapterEditor').focus();saveActive();persist()});
$('preflightBtn').addEventListener('click',runPreflight);
$('chapterRefBtn').addEventListener('click',()=>{const options=book.chapters.map((c,i)=>(i+1)+'. '+c.title).join('\n');const value=prompt('شماره فصل مقصد را وارد کنید:\n'+options);const index=Number(value)-1;if(!Number.isInteger(index)||index<0||index>=book.chapters.length){alert('شماره فصل معتبر نیست.');return}const label='فصل '+(index+1)+' · '+book.chapters[index].title;document.execCommand('insertHTML',false,'<a href="#chapter-'+index+'">'+escapeText(label)+'</a>');$('chapterEditor').focus();saveActive();persist()});
$('chapterEditor').addEventListener('input',()=>{saveActive();countWords();persist()});
$('chapterEditor').addEventListener('paste',e=>{e.preventDefault();const cd=e.clipboardData,html=cd.getData('text/html');if(html)document.execCommand('insertHTML',false,cleanHtml(html));else document.execCommand('insertText',false,cd.getData('text/plain'));saveActive();countWords();persist()});
document.querySelectorAll('[data-command]').forEach(b=>b.addEventListener('click',()=>{document.execCommand(b.dataset.command,false,b.dataset.value||null);$('chapterEditor').focus();saveActive();persist()}));
$('linkBtn').addEventListener('click',()=>{const url=prompt('نشانی پیوند را وارد کنید:');if(url&&/^https?:\/\//i.test(url)){document.execCommand('createLink',false,url);saveActive();persist()}});
$('tableBtn').addEventListener('click',()=>{const rows=Math.max(1,Math.min(20,parseInt(prompt('تعداد ردیف‌ها؟','3'),10)||0)),cols=Math.max(1,Math.min(10,parseInt(prompt('تعداد ستون‌ها؟','3'),10)||0));let html='<table><tbody>';for(let r=0;r<rows;r++){html+='<tr>';for(let c=0;c<cols;c++)html+=(r===0?'<th>سرستون</th>':'<td>متن</td>');html+='</tr>'}html+='</tbody></table><p></p>';document.execCommand('insertHTML',false,html);$('chapterEditor').focus();saveActive();persist()});
$('imageBtn').addEventListener('click',()=>$('imageInput').click());
$('captionBtn').addEventListener('click',()=>{const sel=window.getSelection(),node=sel&&sel.anchorNode;let img=node&&(node.nodeType===1?node:node.parentElement);if(img&&!img.matches('img'))img=img.closest('img');if(!img){alert('ابتدا روی تصویر موردنظر کلیک کنید و سپس زیرنویس را اضافه کنید.');return}const caption=prompt('زیرنویس تصویر را وارد کنید:');if(caption===null)return;let figure=img.closest('figure');if(!figure){figure=document.createElement('figure');img.parentNode.insertBefore(figure,img);figure.append(img)}let cap=figure.querySelector('figcaption');if(!cap){cap=document.createElement('figcaption');figure.append(cap)}cap.textContent=caption.trim();saveActive();persist()});
$('pageBreakBtn').addEventListener('click',()=>{const marker='<div class="book-page-break" contenteditable="false"><span>پایان صفحه</span></div><p><br></p>';document.execCommand('insertHTML',false,marker);$('chapterEditor').focus();saveActive();persist()});
$('imageInput').addEventListener('change',e=>{const f=e.target.files[0];if(!f)return;if(!/^image\/(png|jpeg|jpg|gif|webp)$/.test(f.type)||f.size>8*1024*1024){alert('فرمت تصویر باید PNG، JPG، GIF یا WebP و حداکثر ۸ مگابایت باشد.');e.target.value='';return}const reader=new FileReader();reader.onload=()=>{document.execCommand('insertHTML',false,'<img src="'+reader.result+'" alt="'+escapeText(f.name)+'">');saveActive();persist()};reader.readAsDataURL(f);e.target.value=''});
$('addChapterBtn').addEventListener('click',addChapter);
$('renameChapterBtn').addEventListener('click',()=>{const c=active(),v=prompt('عنوان فصل:',c.title);if(v&&v.trim()){c.title=v.trim();renderActive();persist()}});
$('deleteChapterBtn').addEventListener('click',()=>{if(book.chapters.length===1){alert('کتاب باید دست‌کم یک فصل داشته باشد.');return}if(!confirm('این فصل حذف شود؟'))return;book.chapters=book.chapters.filter(c=>c.id!==book.activeId);book.activeId=book.chapters[0].id;renderActive();persist()});
$('paginationPreviewBtn').addEventListener('click',buildPaginationPreview);$('printPaginationBtn').addEventListener('click',printPaginationPreview);$('closePaginationBtn').addEventListener('click',()=>$('paginationDialog').close());$('exportHtmlBtn').addEventListener('click',exportHtml);$('exportPdfBtn').addEventListener('click',printBook);$('exportJsonBtn').addEventListener('click',exportJson);$('importJsonInput').addEventListener('change',e=>{importJson(e.target.files[0]);e.target.value=''});
$('newBookBtn').addEventListener('click',()=>$('newBookDialog').showModal());
$('confirmNewBook').addEventListener('click',e=>{e.preventDefault();const title=$('newBookTitle').value.trim()||'کتاب جدید';if(!confirm('پروژه فعلی با کتاب جدید جایگزین می‌شود. ادامه می‌دهید؟'))return;book=defaultBook();book.title=title;$('bookTitle').value=title;$('bookAuthor').value='';$('pageSize').value='A5';$('pageMargin').value='normal';$('fontSize').value='12';$('lineHeight').value='1.8';$('bookFont').value=book.font;$('runningHeader').value='';$('runningFooter').value='';$('bookSubtitle').value='';$('bibliographyText').value='';$('coverStyle').value='modern';$('coverNote').value='';$('publisherName').value='';$('pageNumberStyle').value='fa';$('newBookDialog').close();renderActive();syncMeta()});
renderActive();syncMeta();
})();