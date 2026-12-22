const MAX_FILES = 500; const MAX_SIZE = 10*1024*1024;
const ACCEPTED = ['txt','bat','css','js','html','json','xml','md','csv','log'];
let files = []; let idCounter = 1; let categories = new Set(); let openStates = {}; let undoData = null; let searchResults = []; let searchTimer = null;

function escapeHtml(t){if(!t)return '';return t.replace(/[&<>"']/g,function(m){return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m];});}

function toast(msg,type,dur){type=type||'info';dur=dur||2500;var el=document.createElement('div');el.className='toast '+type;el.textContent=msg;document.getElementById('toastContainer').appendChild(el);requestAnimationFrame(function(){el.classList.add('show');});setTimeout(function(){el.classList.remove('show');setTimeout(function(){el.remove();},300);},dur);}

function download(name,content,mime){var blob=new Blob([content],{type:mime+';charset=utf-8'});var url=URL.createObjectURL(blob);var a=document.createElement('a');a.href=url;a.download=name;document.body.appendChild(a);a.click();a.remove();setTimeout(function(){URL.revokeObjectURL(url);},100);}

function updateInfo(){var bar=document.getElementById('infoBar');if(bar)bar.textContent='📊 فایل‌ها: '+files.length+' | دسته‌ها: '+categories.size;}

function updateCatList(){var list=document.getElementById('catList');if(!list)return;list.innerHTML='';var arr=Array.from(categories).sort();for(var i=0;i<arr.length;i++){var opt=document.createElement('option');opt.value=arr[i];list.appendChild(opt);}}

function saveToDB(){try{var data={files:files,openStates:openStates,idCounter:idCounter};localStorage.setItem('t2h_v5_full',JSON.stringify(data));}catch(e){}}

function loadFromDB(){try{var raw=localStorage.getItem('t2h_v5_full');if(!raw)return false;var data=JSON.parse(raw);if(Array.isArray(data.files)){files=data.files;openStates=data.openStates||{};idCounter=data.idCounter||Math.max.apply(null,files.map(f=>f.id||0))+1;if(isNaN(idCounter))idCounter=1;categories=new Set(files.map(f=>f.category));return true;}}catch(e){}return false;}

function render(){var container=document.getElementById('filesList');if(!container)return;container.innerHTML='';if(files.length===0){categories=new Set();updateCatList();container.innerHTML='<div style="text-align:center;padding:50px 20px;color:#888"><div style="font-size:60px">📂</div><p style="font-size:18px;margin-top:12px">هنوز فایلی اضافه نشده است</p><p>فایل‌های خود را بکشید و رها کنید</p></div>';updateInfo();return;}categories=new Set(files.map(f=>f.category));updateCatList();var catArr=Array.from(categories).sort();

for (let ci = 0; ci < catArr.length; ci++) {

    let cat = catArr[ci];

    let catFiles = files.filter(f => f.category === cat);

    if (!catFiles.length) continue;

    let box = document.createElement("div");
    box.className = "category-box";

    let header = document.createElement("div");
    header.className = "category-header";

    let isOpen = openStates[cat] !== false;

    let arrow = document.createElement("span");
    arrow.className = "arrow" + (isOpen ? "" : " collapsed");
    arrow.textContent = "▼";

    let title = document.createElement("h2");
    title.textContent = cat;

    title.addEventListener("click", function (e) {
        e.stopPropagation();
        editCatName(this, cat);
    });

    let count = document.createElement("span");
    count.className = "count";
    count.textContent = catFiles.length + " فایل";

    let actions = document.createElement("div");
    actions.className = "cat-actions";

    let pBtn = document.createElement("button");
    pBtn.textContent = "🖨️";
    pBtn.title = "پرینت دسته";

    pBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        printCategory(cat);
    });

    let cBtn = document.createElement("button");
    cBtn.textContent = "📋";
    cBtn.title = "کپی دسته";

    cBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        copyCategory(cat);
    });

    let studioBtn = document.createElement("button");
    studioBtn.textContent = "📖";
    studioBtn.title = "ساخت فصل‌های کتاب از فایل‌های TXT این دسته";
    studioBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        const hasTxt = catFiles.some(file => /\\.txt$/i.test(file.name || ""));
        if (!hasTxt) {
            toast("⚠️ این دسته فایل TXT ندارد", "warning");
            return;
        }
        window.location.href = "./book-studio.html?category=" + encodeURIComponent(cat);
    });

    let dBtn = document.createElement("button");
    dBtn.className = "danger";
    dBtn.textContent = "🗑️";
    dBtn.title = "حذف دسته";

    dBtn.addEventListener("click", function (e) {
        e.stopPropagation();
        deleteCategory(cat);
    });

    actions.appendChild(pBtn);
    actions.appendChild(cBtn);
    actions.appendChild(studioBtn);
    actions.appendChild(dBtn);

    header.appendChild(arrow);
    header.appendChild(title);
    header.appendChild(count);
    header.appendChild(actions);

    let filesContainer = document.createElement("div");
    filesContainer.className = "files-container";
    filesContainer.style.display = isOpen ? "block" : "none";

    header.addEventListener("click", function () {

        const opened = filesContainer.style.display === "block";

        filesContainer.style.display = opened ? "none" : "block";

        arrow.classList.toggle("collapsed", opened);

        openStates[cat] = !opened;

        saveToDB();

    });

    box.appendChild(header);
    box.appendChild(filesContainer);

    let sorted = [...catFiles].sort((a, b) =>
        a.name.localeCompare(b.name)
    );




for (let fi = 0; fi < sorted.length; fi++) {

    let file = sorted[fi];

    let item = document.createElement("div");
    item.className = "file-item";

    let fh = document.createElement("div");
    fh.className = "file-header";

    let farrow = document.createElement("span");
    farrow.className = "arrow";
    farrow.textContent = "▶";

    let fn = document.createElement("span");
    fn.className = "fname";
    fn.textContent = file.name;

    fn.addEventListener("click", function (e) {
        e.stopPropagation();
        editFileName(this, file);
    });

    let fa = document.createElement("div");
    fa.className = "file-actions";

    let copyFileBtn = document.createElement("button");
    copyFileBtn.textContent = "📋";
    copyFileBtn.title = "کپی محتوا";

    copyFileBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        navigator.clipboard.writeText(file.content)
            .then(() => toast("✅ کپی شد", "success"))
            .catch(() => toast("❌ خطا", "error"));

    });

    let printFileBtn = document.createElement("button");
    printFileBtn.className = "success";
    printFileBtn.textContent = "🖨️";
    printFileBtn.title = "پرینت فایل";

    printFileBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        printFile(file);

    });

    let deleteFileBtn = document.createElement("button");
    deleteFileBtn.className = "danger";
    deleteFileBtn.textContent = "🗑️";
    deleteFileBtn.title = "حذف فایل";

    deleteFileBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        deleteFile(file.id);

    });

    fa.appendChild(copyFileBtn);
    fa.appendChild(printFileBtn);
    fa.appendChild(deleteFileBtn);

    fh.appendChild(farrow);
    fh.appendChild(fn);
    fh.appendChild(fa);

    let fc = document.createElement("div");
    fc.className = "file-content";
    fc.style.display = "none";

    let ta = document.createElement("textarea");
    ta.value = file.content;

    ta.addEventListener("input", function () {

        file.content = this.value;

        searchDo();

        saveToDB();

    });

    let ca = document.createElement("div");
    ca.className = "content-actions";

    let saveBtn = document.createElement("button");
    saveBtn.textContent = "💾 ذخیره";

    saveBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        saveToDB();

        toast("✅ ذخیره شد", "success");

    });

    let dlBtn = document.createElement("button");
    dlBtn.textContent = "⬇️ دانلود";

    dlBtn.addEventListener("click", function (e) {

        e.stopPropagation();

        download(
    file.name.replace(/[\\/:*?"<>|]/g, "_"),
    file.content,
    "text/plain"
);

    });

    ca.appendChild(saveBtn);
    ca.appendChild(dlBtn);

    fc.appendChild(ta);
    fc.appendChild(ca);

    item.appendChild(fh);
    item.appendChild(fc);

    fh.addEventListener("click", function () {

        const opened = fc.style.display === "block";

        fc.style.display = opened ? "none" : "block";

        farrow.textContent = opened ? "▶" : "▼";

        farrow.classList.toggle("open", !opened);

    });

    filesContainer.appendChild(item);

}



container.appendChild(box);}updateInfo();}

function editCatName(el,old){var input=document.createElement('input');input.type='text';input.value=old;input.className='inline-edit';el.replaceWith(input);input.focus();input.select();var cancelled=false;function done(){if(cancelled)return;var val=input.value.trim();if(!val){toast('نام نمی‌تواند خالی باشد','warning');input.focus();return;}if(val===old){input.replaceWith(el);return;}if(categories.has(val)){toast('نام تکراری است','warning');input.focus();return;}categories.delete(old);categories.add(val);for(var i=0;i<files.length;i++){if(files[i].category===old)files[i].category=val;}render();searchDo();saveToDB();toast('✅ نام تغییر کرد','success');}input.addEventListener('blur',done);input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();this.blur();}else if(e.key==='Escape'){cancelled=true;this.replaceWith(el);}});}

function editFileName(el,file){var input=document.createElement('input');input.type='text';input.value=file.name;input.className='inline-edit';input.style.maxWidth='200px';el.replaceWith(input);input.focus();input.select();var cancelled=false;function done(){if(cancelled)return;var val=input.value.trim();if(!val){toast('نام نمی‌تواند خالی باشد','warning');input.focus();return;}if(val===file.name){input.replaceWith(el);return;}if(files.some(f=>f.category===file.category&&f.name===val&&f.id!==file.id)){toast('نام تکراری است','warning');input.focus();return;}file.name=val;render();searchDo();saveToDB();toast('✅ نام تغییر کرد','success');}input.addEventListener('blur',done);input.addEventListener('keydown',function(e){if(e.key==='Enter'){e.preventDefault();this.blur();}else if(e.key==='Escape'){cancelled=true;this.replaceWith(el);}});}

function deleteFile(id){var file=files.find(f=>f.id===id);if(!file)return;undoData={action:'file',file:JSON.parse(JSON.stringify(file)),cat:file.category};document.getElementById('undoBtn').disabled=false;files=files.filter(f=>f.id!==id);render();searchDo();saveToDB();toast('🗑️ "'+file.name+'" حذف شد','warning');}

function deleteCategory(cat){var count=files.filter(f=>f.category===cat).length;if(count===0)return;if(!confirm('آیا دسته "'+cat+'" و '+count+' فایل آن حذف شود؟'))return;var deleted=files.filter(f=>f.category===cat).map(f=>JSON.parse(JSON.stringify(f)));undoData={action:'cat',cat:cat,files:deleted};document.getElementById('undoBtn').disabled=false;files=files.filter(f=>f.category!==cat);categories.delete(cat);render();searchDo();saveToDB();toast('🗑️ دسته "'+cat+'" حذف شد','warning');}

function undo(){if(!undoData)return;if(undoData.action==='file'){files.push({id:idCounter++,name:undoData.file.name,content:undoData.file.content,category:undoData.cat});categories.add(undoData.cat);toast('↩️ فایل بازگردانی شد','success');}else if(undoData.action==='cat'){for(var i=0;i<undoData.files.length;i++){files.push({id:idCounter++,name:undoData.files[i].name,content:undoData.files[i].content,category:undoData.cat});}categories.add(undoData.cat);toast('↩️ دسته "'+undoData.cat+'" بازگردانی شد','success');}undoData=null;document.getElementById('undoBtn').disabled=true;render();searchDo();saveToDB();}

function clearAll(){if(files.length===0){toast('چیزی برای پاک کردن نیست','warning');return;}if(!confirm('همه فایل‌ها پاک شوند؟'))return;undoData={action:'cat',cat:'همه',files:files.map(f=>JSON.parse(JSON.stringify(f)))};document.getElementById('undoBtn').disabled=false;files=[];categories.clear();render();searchDo();saveToDB();toast('🗑️ همه پاک شدند','warning');}

function printFile(file){try{var win=window.open('','_blank','width=800,height=600');if(!win){toast('❌ پنجره مسدود شده','error');return;}var html='<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>'+escapeHtml(file.name)+'</title><style>body{font-family:Tahoma,sans-serif;padding:30px;direction:rtl;color:#333}h1{color:#1565c0}pre{background:#f5f5f5;padding:20px;border-radius:8px;white-space:pre-wrap;word-break:break-word}</style></head><body><h1>📄 '+escapeHtml(file.name)+'</h1><pre>'+escapeHtml(file.content)+'</pre><script>setTimeout(function(){window.print();setTimeout(function(){window.close()},500)},500)<\/script></body></html>';win.document.write(html);win.document.close();}catch(e){toast('❌ خطا در پرینت','error');}}

function printCategory(cat){try{var catFiles=files.filter(f=>f.category===cat);if(catFiles.length===0){toast('فایلی نیست','warning');return;}var win=window.open('','_blank','width=900,height=700');if(!win){toast('❌ پنجره مسدود شده','error');return;}var html='<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>'+escapeHtml(cat)+'</title><style>body{font-family:Tahoma,sans-serif;padding:30px;direction:rtl;background:#f5f5f5;color:#333}.item{background:#fff;padding:15px;border-radius:8px;margin-bottom:20px}.fname{font-weight:700;color:#2c3e50}pre{background:#f9f9f9;padding:12px;border-radius:6px;white-space:pre-wrap;word-break:break-word}</style></head><body><h1>📁 '+escapeHtml(cat)+' ('+catFiles.length+' فایل)</h1>';for(var i=0;i<catFiles.length;i++){html+='<div class="item"><div class="fname">📄 '+escapeHtml(catFiles[i].name)+'</div><pre>'+escapeHtml(catFiles[i].content)+'</pre></div>';}html+='<script>setTimeout(function(){window.print();setTimeout(function(){window.close()},500)},500)<\/script></body></html>';win.document.write(html);win.document.close();}catch(e){toast('❌ خطا در پرینت','error');}}

function copyCategory(cat){var catFiles=files.filter(f=>f.category===cat);if(catFiles.length===0){toast('فایلی نیست','warning');return;}var text='';for(var i=0;i<catFiles.length;i++){text+='===== '+catFiles[i].name+' =====\n'+catFiles[i].content+'\n\n';}navigator.clipboard.writeText(text).then(function(){toast('✅ محتوای '+catFiles.length+' فایل کپی شد','success');}).catch(function(){toast('❌ خطا در کپی','error');});}

function searchDo(){var input=document.getElementById('searchInput');var resultsDiv=document.getElementById('searchResults');var actions=document.getElementById('searchActions');var stats=document.getElementById('searchStats');var notice=document.getElementById('searchNotice');if(!input||!resultsDiv)return;var q=input.value.trim();resultsDiv.innerHTML='';searchResults=[];if(actions)actions.classList.remove('show');if(notice)notice.classList.remove('show');if(!q){resultsDiv.innerHTML='<p style="color:#888">🔍 عبارتی وارد نشده است.</p>';return;}var results=[];var lower=q.toLowerCase();for(var i=0;i<files.length;i++){var f=files[i];if(f.content.toLowerCase().includes(lower)){var lines=f.content.split('\n');for(var j=0;j<lines.length;j++){if(lines[j].toLowerCase().includes(lower)){results.push({id:f.id,name:f.name,cat:f.category,line:j+1,text:lines[j]});}}}}if(results.length===0){resultsDiv.innerHTML='<p style="color:#888">🔍 نتیجه‌ای یافت نشد.</p>';return;}var countDiv=document.createElement('div');countDiv.style.cssText='font-weight:700;margin-bottom:8px;color:var(--primary-light)';countDiv.textContent='✅ '+results.length+' نتیجه';resultsDiv.appendChild(countDiv);var maxShow=Math.min(50,results.length);for(var k=0;k<maxShow;k++){var r=results[k];var escapedQ=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');var regex=new RegExp(escapedQ,'gi');var highlighted=escapeHtml(r.text).replace(regex,function(m){return '<mark>'+m+'</mark>';});var div=document.createElement('div');div.innerHTML='<b>📄</b> '+escapeHtml(r.name)+' | <b>📁</b> '+escapeHtml(r.cat)+' | <b>🔢</b> خط '+r.line+'<br>'+highlighted;resultsDiv.appendChild(div);}if(results.length>maxShow){var more=document.createElement('div');more.style.cssText='color:#888;font-style:italic';more.textContent='... و '+(results.length-maxShow)+' نتیجه دیگر';resultsDiv.appendChild(more);}searchResults=results;if(actions){actions.classList.add('show');if(stats)stats.textContent='📊 '+results.length+' نتیجه';}if(notice){notice.textContent='🔍 '+results.length+' نتیجه برای "'+q+'" یافت شد.';notice.classList.add('show');}}

function printSearchResults(){if(!searchResults||searchResults.length===0){toast('❌ نتیجه‌ای نیست','error');return;}var q=document.getElementById('searchInput').value.trim()||'جستجو';var date=new Date().toLocaleDateString('fa-IR');try{var win=window.open('','_blank','width=900,height=700');if(!win){toast('❌ پنجره مسدود شده','error');return;}var html='<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>نتایج جستجو</title><style>body{font-family:Tahoma,sans-serif;padding:30px;direction:rtl;color:#333;background:#f5f5f5}h1{color:#1565c0;text-align:center;margin-bottom:5px}.header-info{text-align:center;margin:20px 0;padding:10px;background:#e8f4fd;border-radius:8px}.result-item{background:#fff;padding:15px;border-radius:8px;margin-bottom:20px;border-right:4px solid #3498db;box-shadow:0 0 5px rgba(0,0,0,0.1)}.file-info{font-weight:700;color:#2c3e50;margin-bottom:8px;font-size:14px}.file-text{background:#f9f9f9;padding:12px;border-radius:6px;white-space:pre-wrap;word-break:break-word;margin-top:5px;font-size:13px;line-height:1.6}mark{background:#fff59d;color:#7b6f00;padding:0 3px;border-radius:3px}</style></head><body>';html+='<h1>📋 نتایج جستجو</h1><div class="header-info"><p><strong>🔍 عبارت:</strong> "'+escapeHtml(q)+'" | <strong>📊 تعداد:</strong> '+searchResults.length+' نتیجه | <strong>📅 تاریخ:</strong> '+date+'</p></div><hr style="margin:20px 0;border:1px solid #ddd">';for(var i=0;i<searchResults.length;i++){var r=searchResults[i];var escapedQ=q.replace(/[.*+?^${}()|[\]\\]/g,'\\$&');var regex=new RegExp(escapedQ,'gi');var highlighted=escapeHtml(r.text).replace(regex,function(m){return '<mark>'+m+'</mark>';});html+='<div class="result-item"><div class="file-info">📄 '+escapeHtml(r.name)+' | 📁 '+escapeHtml(r.cat)+' | 🔢 خط '+r.line+'</div><div class="file-text">'+highlighted+'</div></div>';}html+='<div style="text-align:center;margin-top:30px;padding:15px;color:#888;font-size:12px;border-top:1px solid #ddd">📄 ساخته شده توسط: مصیب خانی </div>';html+='<script>setTimeout(function(){window.print();setTimeout(function(){window.close()},500)},500)<\/script></body></html>';win.document.write(html);win.document.close();}catch(e){toast('❌ خطا در پرینت','error');}}

function saveSearchResults(){if(!searchResults||searchResults.length===0){toast('❌ نتیجه‌ای نیست','error');return;}var q=document.getElementById('searchInput').value.trim()||'جستجو';var date=new Date().toLocaleDateString('fa-IR');var text='📋 گزارش نتایج جستجو\n═══════════════════════════════════════\n🗓 تاریخ: '+date+'\n🔍 عبارت: "'+q+'"\n📊 تعداد: '+searchResults.length+'\n═══════════════════════════════════════\n\n';var grouped={};for(var i=0;i<searchResults.length;i++){var key=searchResults[i].cat+' › '+searchResults[i].name;if(!grouped[key])grouped[key]=[];grouped[key].push(searchResults[i]);}var keys=Object.keys(grouped);for(var j=0;j<keys.length;j++){text+='📁 '+keys[j]+'\n───────────────────────\n';for(var k=0;k<grouped[keys[j]].length;k++){text+='  خط '+grouped[keys[j]][k].line+': "'+grouped[keys[j]][k].text.trim()+'"\n\n';}}text+='═══════════════════════════════════════\n';var safeQ=q.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g,'_').substring(0,50);download('نتایج_جستجو_'+safeQ+'.txt',text,'text/plain');toast('✅ نتایج جستجو ذخیره شد','success');}

function saveSearchTexts(){if(!searchResults||searchResults.length===0){toast('❌ نتیجه‌ای نیست','error');return;}var q=document.getElementById('searchInput').value.trim()||'جستجو';var date=new Date().toLocaleDateString('fa-IR');var text='📄 متن‌های حاوی "'+q+'"\n═══════════════════════════════════════\n🗓 تاریخ: '+date+'\n📊 تعداد: '+searchResults.length+'\n═══════════════════════════════════════\n\n';for(var i=0;i<searchResults.length;i++){text+='['+(i+1)+'] '+searchResults[i].cat+' › '+searchResults[i].name+' (خط '+searchResults[i].line+'):\n    '+searchResults[i].text.trim()+'\n\n';}var safeQ=q.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g,'_').substring(0,50);download('متن‌های_شامل_'+safeQ+'.txt',text,'text/plain');toast('✅ متن‌ها ذخیره شد','success');}

function saveSearchJson(){if(!searchResults||searchResults.length===0){toast('❌ نتیجه‌ای نیست','error');return;}var q=document.getElementById('searchInput').value.trim()||'جستجو';var data={exportDate:new Date().toISOString(),query:q,total:searchResults.length,results:searchResults.map(r=>({fileId:r.id,fileName:r.name,category:r.cat,line:r.line,text:r.text}))};var safeQ=q.replace(/[^a-zA-Z0-9\u0600-\u06FF]/g,'_').substring(0,50);download('نتایج_جستجو_'+safeQ+'.json',JSON.stringify(data,null,2),'application/json');toast('✅ JSON ذخیره شد','success');}

function addFiles(fileList,targetCategory){if(files.length+fileList.length>MAX_FILES){toast('❌ حداکثر '+MAX_FILES+' فایل','error');return;}var cat=targetCategory||document.getElementById('catInput').value.trim();if(!cat)cat='دسته‌بندی نشده';categories.add(cat);var done=0,total=fileList.length,errors=0;var progressBar=document.getElementById('progressBar');var progressFill=document.getElementById('progressFill');if(progressBar)progressBar.style.display='block';function updateProgress(){var pct=total>0?Math.round((done/total)*100):0;if(progressFill)progressFill.style.width=pct+'%';if(done===total){setTimeout(function(){if(progressBar)progressBar.style.display='none';},1000);updateCatList();render();document.getElementById('fileInput').value='';searchDo();saveToDB();if(total-errors>0)toast('✅ '+(total-errors)+' فایل اضافه شد','success');if(errors>0)toast('⚠️ '+errors+' فایل خطا داشت','warning');}}for(var i=0;i<fileList.length;i++){var file=fileList[i];var ext=file.name.split('.').pop().toLowerCase();if(ACCEPTED.indexOf(ext)===-1){errors++;done++;updateProgress();continue;}if(file.size>MAX_SIZE){errors++;done++;updateProgress();continue;}(function(f){var reader=new FileReader();reader.onload=function(e){files.push({id:idCounter++,name:f.name,content:e.target.result,category:cat});done++;updateProgress();};reader.onerror=function(){errors++;done++;updateProgress();};reader.readAsText(f);})(file);}}


// ساخت ZIP بدون وابستگی خارجی؛ بنابراین خروجی ZIP در حالت آفلاین نیز کار می‌کند.
function crc32(bytes) {
  var crc = -1;
  for (var i = 0; i < bytes.length; i++) {
    crc ^= bytes[i];
    for (var j = 0; j < 8; j++) crc = (crc >>> 1) ^ (0xEDB88320 & -(crc & 1));
  }
  return (crc ^ -1) >>> 0;
}
function joinBytes(parts) {
  var size = parts.reduce(function(sum, part){ return sum + part.length; }, 0);
  var output = new Uint8Array(size), offset = 0;
  parts.forEach(function(part){ output.set(part, offset); offset += part.length; });
  return output;
}
function safeZipPart(value) {
  return String(value || 'بدون‌نام').replace(/[\\:*?"<>|]/g, '_').replace(/^\/+|\/+$/g, '') || 'بدون‌نام';
}
async function createZipBlob(sourceFiles) {
  var encoder = new TextEncoder();
  var localParts = [], centralParts = [], offset = 0;
  var now = new Date();
  var dosTime = (now.getHours() << 11) | (now.getMinutes() << 5) | Math.floor(now.getSeconds() / 2);
  var dosDate = (((Math.max(1980, now.getFullYear()) - 1980) & 127) << 9) | ((now.getMonth() + 1) << 5) | now.getDate();
  var viewBuffer = function(length, writer) {
    var bytes = new Uint8Array(length), view = new DataView(bytes.buffer);
    writer(view); return bytes;
  };
  for (var i = 0; i < sourceFiles.length; i++) {
    var file = sourceFiles[i];
    var filename = safeZipPart(file.category || 'متفرقه') + '/' + safeZipPart(file.name || ('file_' + (i + 1) + '.txt'));
    var nameBytes = encoder.encode(filename);
    var dataBytes = encoder.encode(String(file.content == null ? '' : file.content));
    var checksum = crc32(dataBytes);
    var localHeader = viewBuffer(30, function(v){
      v.setUint32(0, 0x04034b50, true); v.setUint16(4, 20, true); v.setUint16(6, 0x0800, true);
      v.setUint16(8, 0, true); v.setUint16(10, dosTime, true); v.setUint16(12, dosDate, true);
      v.setUint32(14, checksum, true); v.setUint32(18, dataBytes.length, true); v.setUint32(22, dataBytes.length, true);
      v.setUint16(26, nameBytes.length, true); v.setUint16(28, 0, true);
    });
    localParts.push(localHeader, nameBytes, dataBytes);
    var centralHeader = viewBuffer(46, function(v){
      v.setUint32(0, 0x02014b50, true); v.setUint16(4, 20, true); v.setUint16(6, 20, true);
      v.setUint16(8, 0x0800, true); v.setUint16(10, 0, true); v.setUint16(12, dosTime, true); v.setUint16(14, dosDate, true);
      v.setUint32(16, checksum, true); v.setUint32(20, dataBytes.length, true); v.setUint32(24, dataBytes.length, true);
      v.setUint16(28, nameBytes.length, true); v.setUint16(30, 0, true); v.setUint16(32, 0, true);
      v.setUint16(34, 0, true); v.setUint16(36, 0, true); v.setUint32(38, 0, true); v.setUint32(42, offset, true);
    });
    centralParts.push(centralHeader, nameBytes);
    offset += localHeader.length + nameBytes.length + dataBytes.length;
  }
  var centralDirectory = joinBytes(centralParts);
  var localData = joinBytes(localParts);
  var end = viewBuffer(22, function(v){
    v.setUint32(0, 0x06054b50, true); v.setUint16(4, 0, true); v.setUint16(6, 0, true);
    v.setUint16(8, sourceFiles.length, true); v.setUint16(10, sourceFiles.length, true);
    v.setUint32(12, centralDirectory.length, true); v.setUint32(16, localData.length, true); v.setUint16(20, 0, true);
  });
  return new Blob([localData, centralDirectory, end], {type:'application/zip'});
}
function downloadBlob(name, blob) {
  var url = URL.createObjectURL(blob), a = document.createElement('a');
  a.href = url; a.download = name; document.body.appendChild(a); a.click(); a.remove();
  setTimeout(function(){ URL.revokeObjectURL(url); }, 1500);
}

// ============================================================
// بخش اصلی: خروجی HTML با قابلیت باز/بسته شدن دسته‌ها و فایل‌ها
// ============================================================
document.getElementById('exportHtmlBtn').addEventListener('click', function() {
  if(files.length === 0) { toast('❌ فایلی نیست','error'); return; }

  function esc(t) { if(!t) return ''; return t.replace(/[&<>"']/g, function(m){ return {'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#039;'}[m]; }); }

  var h = '<!DOCTYPE html>\n<html dir="rtl">\n<head>\n<meta charset="UTF-8">\n<meta name="viewport" content="width=device-width, initial-scale=1">\n<title>خروجی Text2Html v5 - باز/بسته شدن کامل</title>\n';
  h += '<style>*{box-sizing:border-box;margin:0;padding:0}body{font-family:Tahoma,sans-serif;padding:20px;direction:rtl;background:#f5f5f5;color:#333}h1{color:#1565c0;margin-bottom:0.5em;text-align:center}';
  h += '.cat-section{background:#fff;border-radius:10px;margin-bottom:25px;box-shadow:0 0 8px rgba(0,0,0,0.1);overflow:hidden}';
  h += '.cat-hdr{background:#e8f4fd;padding:10px 18px;cursor:pointer;display:flex;align-items:center;gap:10px;user-select:none}';
  h += '.cat-hdr:hover{background:#d4ecf9}';
  h += '.cat-arrow{font-size:10px;color:#1565c0;transition:transform .3s;display:inline-block}';
  h += '.cat-arrow.clps{transform:rotate(-90deg)}';
  h += '.cat-hdr h2{flex:1;font-size:16px;color:#1565c0}';
  h += '.cat-hdr .cnt{font-size:12px;color:#666;background:#fff;padding:2px 12px;border-radius:20px}';
  h += '.cat-hdr .cat-print{font-size:11px;padding:3px 8px;border:1px solid #27ae60;border-radius:4px;background:transparent;color:#27ae60;cursor:pointer}';
  h += '.cat-hdr .cat-print:hover{background:#27ae60;color:#fff}';
  h += '.cat-body{padding:12px 18px 18px}';
  h += '.file-box{background:#f9f9f9;border:1px solid #eee;border-radius:8px;margin-bottom:12px;overflow:hidden}';
  h += '.file-box:last-child{margin-bottom:0}';
  h += '.file-hdr{display:flex;align-items:center;justify-content:space-between;cursor:pointer;padding:8px 12px;transition:background .2s}';
  h += '.file-hdr:hover{background:#f0f0f0}';
  h += '.file-title{font-weight:700;color:#2c3e50;flex:1;padding:3px 8px;border-radius:4px}';
  h += '.file-title:hover{background:#e8e8e8}';
  h += '.btn-grp{display:flex;gap:4px}';
  h += '.btn-grp button{padding:3px 8px;border:none;border-radius:4px;cursor:pointer;font-size:11px;color:#fff;transition:.2s}';
  h += '.btn-grp button:hover{opacity:.85}';
  h += '.btn-copy{background:#3498db}';
  h += '.btn-print{background:#27ae60}';
  h += '.btn-del{background:#e74c3c}';
  h += '.btn-edit{background:#f39c12;color:#333!important}';
  h += '.cnt-area{display:none;padding:10px 12px 12px;border-top:2px solid #e0e0e0}';
  h += '.cnt-area textarea{width:100%;min-height:120px;padding:10px;border:1px solid #ddd;border-radius:6px;resize:vertical;font-family:monospace;font-size:12px;background:#fff;outline:none}';
  h += '.cnt-area textarea:focus{border-color:#3498db}';
  h += '.edit-bar{display:none;justify-content:flex-end;gap:6px;margin-top:6px}';
  h += '.edit-bar button{padding:5px 12px;border:none;border-radius:4px;cursor:pointer;font-size:11px;color:#fff}';
  h += '.edit-bar .sv{background:#27ae60}';
  h += '.edit-bar .cn{background:#e74c3c}';
  h += '.search-box{display:flex;justify-content:center;margin:20px 0;gap:10px;flex-wrap:wrap}';
  h += '.search-box input{width:300px;max-width:90%;padding:10px 14px;border:2px solid #3498db;border-radius:8px;font-size:14px;outline:none}';
  h += '.search-box input:focus{border-color:#1565c0}';
  h += '#sStats{font-size:13px;color:#666;text-align:center;display:block;width:100%;margin-top:8px}';
  h += '.ftr{text-align:center;margin-top:30px;padding:15px;color:#888;font-size:12px;border-top:1px solid #ddd}';
  h += '@media(max-width:600px){.file-hdr{flex-direction:column;gap:8px;align-items:stretch}.btn-grp{width:100%;justify-content:center}}';
  h += '</style>\n</head>\n<body>\n';

  h += '<h1>📄 خروجی Text2Html v5 - با قابلیت باز/بسته شدن</h1>\n';
  h += '<p style="text-align:center;color:#666;margin-bottom:15px">📅 ' + new Date().toLocaleDateString('fa-IR') + ' | تعداد: ' + files.length + ' فایل</p>\n';
  h += '<div class="search-box"><input type="text" id="sBox" placeholder="🔍 جستجو..." oninput="ff()"><span id="sStats">🔍 ' + files.length + ' فایل نمایش داده شده</span></div>\n';

  var cats = Array.from(categories).sort();
  var fidx = 0;

  for(var ci=0; ci<cats.length; ci++) {
    var cat = cats[ci];
    var catFiles = files.filter(function(f){ return f.category === cat; });
    if(catFiles.length === 0) continue;
    var cid = 'c_' + ci;
    
    h += '<div class="cat-section">\n';
    h += '  <div class="cat-hdr" onclick="tc(\'' + cid + '\')">\n';
    h += '    <span class="cat-arrow">▼</span>\n';
    h += '    <h2>📁 ' + esc(cat) + '</h2>\n';
    h += '    <span class="cnt">' + catFiles.length + ' فایل</span>\n';
    h += '    <button class="cat-print" onclick="event.stopPropagation(); pc(\'' + esc(cat) + '\')">🖨️ پرینت دسته</button>\n';
    h += '  </div>\n';
    h += '  <div class="cat-body" id="' + cid + '">\n';

    for(var fi=0; fi<catFiles.length; fi++) {
      var file = catFiles[fi];
      var fid = 'f' + (fidx++);
      var fname = esc(file.name);
      var fcont = esc(file.content);
      var dn = fname.toLowerCase();
      var dc = fcont.toLowerCase();

      h += '<div class="file-box" id="' + fid + '" data-n="' + dn + '" data-c="' + dc + '">\n';
      h += '  <div class="file-hdr" onclick="tf(\'' + fid + '\')">\n';
      h += '    <span class="file-title" ondblclick="efn(\'' + fid + '\')">📄 ' + fname + '</span>\n';
      h += '    <div class="btn-grp" onclick="event.stopPropagation();">\n';
      h += '      <button class="btn-copy" onclick="cf(\'' + fid + '\')">📋 کپی</button>\n';
      h += '      <button class="btn-print" onclick="pf(\'' + fid + '\')">🖨️ پرینت</button>\n';
      h += '      <button class="btn-del" onclick="df(\'' + fid + '\')">🗑️ حذف</button>\n';
      h += '      <button class="btn-edit" onclick="event.stopPropagation(); te(\'' + fid + '\')">✏️ ویرایش</button>\n';
      h += '    </div>\n';
      h += '  </div>\n';
      h += '  <div class="cnt-area">\n';
      h += '    <textarea readonly ondblclick="ee(\'' + fid + '\')" oninput="ud(\'' + fid + '\')">' + fcont + '</textarea>\n';
      h += '    <div class="edit-bar">\n';
      h += '      <button class="sv" onclick="se(\'' + fid + '\')">💾 ذخیره</button>\n';
      h += '      <button class="cn" onclick="ce(\'' + fid + '\')">❌ لغو</button>\n';
      h += '    </div>\n';
      h += '  </div>\n';
      h += '</div>\n';
    }

    h += '  </div>\n';
    h += '</div>\n';
  }

  h += '<div class="ftr">📄 ساخته شده توسط: مصیب خانی- ' + new Date().toLocaleDateString('fa-IR') + '</div>\n';

  h += '<script>\n';
  // باز/بسته کردن دسته
  h += 'function tc(id){var e=document.getElementById(id);if(!e)return;var h=e.previousElementSibling;var a=h.querySelector(".cat-arrow");if(e.style.display==="block"||e.style.display===""){e.style.display="none";a.classList.add("clps")}else{e.style.display="block";a.classList.remove("clps")}}\n';
  // باز/بسته کردن فایل
  h += 'function tf(id){var c=document.querySelector("#"+id+" .cnt-area");if(c.style.display==="block"){c.style.display="none"}else{c.style.display="block"}}\n';
  // ویرایش و باز کردن همزمان
  h += 'function te(id){tf(id);ee(id)}\n';
  // فعال کردن ویرایش
  h += 'function ee(id){var t=document.querySelector("#"+id+" textarea");var e=document.querySelector("#"+id+" .edit-bar");if(t&&e){t.readOnly=false;t.style.borderColor="#3498db";t.style.backgroundColor="#fff";e.style.display="flex"}}\n';
  // ذخیره ویرایش
  h += 'function se(id){var t=document.querySelector("#"+id+" textarea");var e=document.querySelector("#"+id+" .edit-bar");if(t&&e){t.readOnly=true;t.style.borderColor="#ddd";t.style.backgroundColor="#fff";e.style.display="none";document.getElementById(id).setAttribute("data-c",t.value.toLowerCase());ff()}}\n';
  // لغو ویرایش
  h += 'function ce(id){var t=document.querySelector("#"+id+" textarea");var e=document.querySelector("#"+id+" .edit-bar");var d=document.getElementById(id);if(d.getAttribute("data-o"))t.value=d.getAttribute("data-o");t.readOnly=true;t.style.borderColor="#ddd";t.style.backgroundColor="#fff";e.style.display="none";d.setAttribute("data-c",t.value.toLowerCase());ff()}\n';
  // به‌روزرسانی data-c
  h += 'function ud(id){var e=document.getElementById(id);if(e)e.setAttribute("data-c",document.querySelector("#"+id+" textarea").value.toLowerCase())}\n';
  // کپی
  h += 'function cf(id){navigator.clipboard.writeText(document.querySelector("#"+id+" textarea").value).then(function(){alert("✅ کپی شد")}).catch(function(){alert("❌ خطا")})}\n';
  // پرینت فایل
  h += 'function pf(id){var t=document.querySelector("#"+id+" .file-title").textContent.replace("📄 ","");var c=document.querySelector("#"+id+" textarea").value;var w=window.open("","_blank","width=800,height=600");var e=c.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");w.document.write(\'<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>\'+t+\'</title><style>body{font-family:Tahoma,sans-serif;padding:30px;direction:rtl;color:#333}h1{color:#1565c0}pre{background:#f5f5f5;padding:20px;border-radius:8px;white-space:pre-wrap;word-break:break-word}</style></head><body><h1>📄 \'+t+\'</h1><pre>\'+e+\'</pre><script>setTimeout(function(){window.print();setTimeout(function(){window.close()},500)},500)<\\/script></body></html>\');w.document.close()}\n';
  // پرینت دسته
  h += 'function pc(cat){var items=document.querySelectorAll(".file-box");var files=[];items.forEach(function(it){var p=it.closest(".cat-section");if(p){var h=p.querySelector("h2");if(h&&h.textContent.includes(cat)){var t=it.querySelector(".file-title").textContent.replace("📄 ","");var c=it.querySelector("textarea").value;files.push({n:t,c:c})}}});if(files.length===0){alert("فایلی نیست");return}var w=window.open("","_blank","width=900,height=700");var h=\'<!DOCTYPE html><html dir="rtl"><head><meta charset="UTF-8"><title>\'+cat+\'</title><style>body{font-family:Tahoma,sans-serif;padding:30px;direction:rtl;background:#f5f5f5;color:#333}.it{background:#fff;padding:15px;border-radius:8px;margin-bottom:20px;box-shadow:0 0 5px rgba(0,0,0,0.1)}.fn{font-weight:700;color:#2c3e50}pre{background:#f9f9f9;padding:12px;border-radius:6px;white-space:pre-wrap;word-break:break-word}</style></head><body><h1>📁 \'+cat+\' (\'+files.length+\' فایل)</h1>\';for(var i=0;i<files.length;i++){var e=files[i].c.replace(/&/g,"&amp;").replace(/</g,"&lt;").replace(/>/g,"&gt;");h+=\'<div class="it"><div class="fn">📄 \'+files[i].n+\'</div><pre>\'+e+\'</pre></div>\'}h+=\'<script>setTimeout(function(){window.print();setTimeout(function(){window.close()},500)},500)<\\/script></body></html>\';w.document.write(h);w.document.close()}\n';
  // حذف فایل
  h += 'function df(id){if(confirm("حذف شود؟")){document.getElementById(id).remove();ff()}}\n';
  // ویرایش نام فایل
  h += 'function efn(id){var s=document.querySelector("#"+id+" .file-title");var o=s.textContent.replace("📄 ","");var i=document.createElement("input");i.type="text";i.value=o;i.style.cssText="font-size:13px;flex:1;padding:3px 8px;border:2px solid #3498db;border-radius:5px";s.replaceWith(i);i.focus();i.select();function d(){var v=i.value.trim();if(v){s.textContent="📄 "+v;i.replaceWith(s);document.getElementById(id).setAttribute("data-n",v.toLowerCase());ff()}else{alert("نام خالی");i.focus()}}i.addEventListener("blur",d);i.addEventListener("keydown",function(e){if(e.key==="Enter"){e.preventDefault();d()}else if(e.key==="Escape"){i.replaceWith(s)}})}\n';
  // فیلتر
  h += 'function ff(){var q=document.getElementById("sBox").value.trim().toLowerCase();var cs=document.querySelectorAll(".file-box");var c=0;cs.forEach(function(e){var n=e.getAttribute("data-n")||"";var ct=e.getAttribute("data-c")||"";if(n.indexOf(q)!==-1||ct.indexOf(q)!==-1){e.style.display="block";c++}else{e.style.display="none"}});document.getElementById("sStats").textContent="🔍 "+c+" فایل نمایش داده شده"}\n';
  // مقداردهی اولیه
  h += 'document.addEventListener("DOMContentLoaded",function(){document.querySelectorAll(".file-box").forEach(function(e){var t=document.querySelector("#"+e.id+" textarea");if(t)e.setAttribute("data-o",t.value)});ff()});\n';
  h += '<\/script>\n';
  h += '</body>\n</html>';

  download('output.html', h, 'text/html');
  toast('✅ خروجی HTML با قابلیت باز/بسته شدن دسته‌ها و فایل‌ها ساخته شد','success');
});
// ============================================================
// پایان بخش exportHtmlBtn
// ============================================================


var deferredInstallPrompt = null;
function setupPWA() {
  var installButton = document.getElementById('installAppBtn');
  if (installButton) {
    installButton.addEventListener('click', async function(){
      if (deferredInstallPrompt) {
        deferredInstallPrompt.prompt();
        try {
          var choice = await deferredInstallPrompt.userChoice;
          toast(choice && choice.outcome === 'accepted' ? '✅ نصب برنامه تأیید شد' : 'نصب انجام نشد', choice && choice.outcome === 'accepted' ? 'success' : 'info');
        } catch (e) { toast('برای نصب، از منوی مرورگر گزینه Add to Home Screen را انتخاب کنید','info',4500); }
        deferredInstallPrompt = null;
      } else if (window.matchMedia('(display-mode: standalone)').matches || window.navigator.standalone === true) {
        toast('برنامه در حال حاضر نصب شده است','success');
      } else {
        toast('در اندروید: منوی مرورگر ← نصب برنامه. در iPhone: دکمه Share ← Add to Home Screen.','info',6000);
      }
    });
  }
  window.addEventListener('beforeinstallprompt', function(event){
    event.preventDefault();
    deferredInstallPrompt = event;
    if (installButton) installButton.classList.add('install-ready');
  });
  window.addEventListener('appinstalled', function(){
    deferredInstallPrompt = null;
    if (installButton) installButton.textContent = '✅ نصب شد';
    toast('برنامه با موفقیت نصب شد','success');
  });
  if ('serviceWorker' in navigator) {
    window.addEventListener('load', function(){
      navigator.serviceWorker.register('./service-worker.js').catch(function(error){
        console.warn('Service worker registration failed:', error);
      });
    });
  }
}

// رویدادهای اولیه
document.addEventListener('DOMContentLoaded', function() {
  var loaded = loadFromDB();
  if(!loaded) {
    files.push({ id: idCounter++, name: 'نمونه.txt', content: 'سلام! به Text2Html v5 خوش آمدید.\nاین یک فایل نمونه است.', category: 'آموزشی' });
    categories.add('آموزشی');
  }
  render(); searchDo(); updateInfo();

  var dropArea = document.getElementById('dropArea');
  if(dropArea) {
    dropArea.addEventListener('dragover', function(e){ e.preventDefault(); this.classList.add('dragover'); });
    dropArea.addEventListener('dragleave', function(e){ e.preventDefault(); this.classList.remove('dragover'); });
    dropArea.addEventListener('drop', function(e){ e.preventDefault(); this.classList.remove('dragover'); addFiles(e.dataTransfer.files); });
  }

  document.getElementById('selectFilesBtn').addEventListener('click', function(){ document.getElementById('fileInput').click(); });
  document.getElementById('addFilesBtn').addEventListener('click', function(){
    var fi = document.getElementById('fileInput');
    if(fi.files.length === 0) { toast('فایلی انتخاب نشده','warning'); return; }
    addFiles(fi.files);
  });

  document.getElementById('manualAddBtn').addEventListener('click', function(){
    var name = document.getElementById('manualName').value.trim();
    var cat = document.getElementById('manualCat').value.trim();
    var content = document.getElementById('manualContent').value || '';
    if(!name) { toast('نام فایل را وارد کنید','warning'); return; }
    var ext = name.split('.').pop().toLowerCase();
    if(ACCEPTED.indexOf(ext) === -1) { toast('فرمت مجاز نیست','warning'); return; }
    if(!cat) cat = 'دسته‌بندی نشده';
    if(files.some(f => f.category === cat && f.name === name)) { toast('نام تکراری است','warning'); return; }
    files.push({ id: idCounter++, name: name, content: content, category: cat });
    categories.add(cat);
    updateCatList(); render(); searchDo(); saveToDB();
    document.getElementById('manualName').value = '';
    document.getElementById('manualCat').value = '';
    document.getElementById('manualContent').value = '';
    toast('✅ "' + name + '" اضافه شد','success');
  });

  document.getElementById('toggleAllBtn').addEventListener('click', function(){
    var allOpen = true;
    var catArr = Array.from(categories);
    for(var i=0; i<catArr.length; i++) { if(openStates[catArr[i]] === false) { allOpen = false; break; } }
    for(var j=0; j<catArr.length; j++) { openStates[catArr[j]] = allOpen ? false : true; }
    render(); saveToDB();
    toast(allOpen ? 'همه بسته شد' : 'همه باز شد');
  });

  document.getElementById('exportJsonBtn').addEventListener('click', function(){
    if(files.length === 0) { toast('فایلی نیست','warning'); return; }
    var data = { exportDate: new Date().toISOString(), files: files.map(f=> ({ id: f.id, name: f.name, content: f.content, category: f.category })), openStates: openStates };
    download('text2html_backup.json', JSON.stringify(data, null, 2), 'application/json');
    toast('✅ JSON ساخته شد','success');
  });

  document.getElementById('importJsonInput').addEventListener('change', function(e) {
    var file = e.target.files[0];
    if(!file) return;
    var reader = new FileReader();
    reader.onload = function(ev) {
      try {
        var data = JSON.parse(ev.target.result);
        var imported = data.files || data;
        if(!Array.isArray(imported)) { toast('JSON معتبر نیست','error'); return; }
        undoData = { action: 'cat', cat: 'ورودی JSON', files: files.map(f=> JSON.parse(JSON.stringify(f))) };
        document.getElementById('undoBtn').disabled = false;
        files = imported.map(function(f, i){ return { id: f.id || idCounter++, name: f.name || 'file_' + (i+1) + '.txt', content: f.content || '', category: f.category || 'دسته‌بندی نشده' }; });
        openStates = data.openStates || {};
        categories = new Set(files.map(f=>f.category));
        if(files.length > 0) { idCounter = Math.max(...files.map(f=> f.id || 0)) + 1; if(isNaN(idCounter)) idCounter = files.length + 1; }
        render(); searchDo(); 

saveToDB();
        toast('✅ ' + files.length + ' فایل از JSON وارد شد','success');
        document.getElementById('importJsonInput').value = '';
      } catch(err) { toast('❌ خطا در خواندن JSON','error'); document.getElementById('importJsonInput').value = ''; }
    };
    reader.readAsText(file);
  });

  document.getElementById('exportZipBtn').addEventListener('click', async function(){
    if(files.length === 0) { toast('فایلی نیست','warning'); return; }
    try {
      var content = await createZipBlob(files);
      downloadBlob('files.zip', content);
      toast('✅ فایل ZIP ساخته و دانلود شد','success');
    } catch(err) {
      console.error(err);
      toast('❌ خطا در ساخت ZIP','error');
    }
  });

  document.getElementById('saveFilesBtn').addEventListener('click', function(){
    if(files.length === 0) { toast('فایلی نیست','warning'); return; }
    toast('⏳ در حال دانلود...','info',3000);
    for(var i=0; i<files.length; i++) {
      (function(f){ setTimeout(function(){ download(f.name, f.content, 'text/plain'); }, i * 100); })(files[i]);
    }
  });

  document.getElementById('clearAllBtn').addEventListener('click', clearAll);
  document.getElementById('undoBtn').addEventListener('click', undo);

  var darkToggle = document.getElementById('darkToggle');
  if(localStorage.getItem('t2h_dark_v5') === 'true') {
    document.body.classList.add('dark');
    darkToggle.textContent = '☀️';
  }
  darkToggle.addEventListener('click', function(){
    document.body.classList.toggle('dark');
    var isDark = document.body.classList.contains('dark');
    this.textContent = isDark ? '☀️' : '🌙';
    localStorage.setItem('t2h_dark_v5', isDark);
  });

  var helpBtn = document.getElementById('helpBtn');
  var helpModal = document.getElementById('helpModal');
  helpBtn.addEventListener('click', function(){ helpModal.classList.add('active'); });
  document.getElementById('closeHelp').addEventListener('click', function(){ helpModal.classList.remove('active'); });
  helpModal.addEventListener('click', function(e){ if(e.target === this) this.classList.remove('active'); });

  var authorBtn = document.createElement('button');
  authorBtn.textContent = '👤';
  authorBtn.style.cssText = 'background:#eee;border:1px solid #aaa;border-radius:6px;padding:6px 10px;cursor:pointer;font-size:13px;color:#333';
  document.querySelector('.header-buttons').appendChild(authorBtn);
  var authorModal = document.getElementById('authorModal');
  authorBtn.addEventListener('click', function(){ authorModal.classList.add('active'); });
  document.getElementById('closeAuthor').addEventListener('click', function(){ authorModal.classList.remove('active'); });
  authorModal.addEventListener('click', function(e){ if(e.target === this) this.classList.remove('active'); });

  var searchInput = document.getElementById('searchInput');
  searchInput.addEventListener('input', function(){
    clearTimeout(searchTimer);
    searchTimer = setTimeout(searchDo, 150);
  });
  searchInput.addEventListener('keydown', function(e){
    if(e.key === 'Escape') { this.value = ''; searchDo(); }
    if(e.key === 'Enter') { clearTimeout(searchTimer); searchDo(); }
  });

  document.getElementById('saveSearchResultsBtn').addEventListener('click', saveSearchResults);
  document.getElementById('saveSearchTextsBtn').addEventListener('click', saveSearchTexts);
  document.getElementById('saveSearchJsonBtn').addEventListener('click', saveSearchJson);
  
  var printSearchBtn = document.getElementById('printSearchResultsBtn');
  if(printSearchBtn) {
    printSearchBtn.addEventListener('click', printSearchResults);
  }

  document.addEventListener('keydown', function(e) {
    if(e.target.tagName === 'INPUT' || e.target.tagName === 'TEXTAREA') return;
    if(e.key.toLowerCase() === 'a' && !e.ctrlKey) { e.preventDefault(); document.getElementById('toggleAllBtn').click(); }
    if((e.ctrlKey || e.metaKey) && e.key === 'z') { e.preventDefault(); undo(); }
    if(e.key === 'Escape') { helpModal.classList.remove('active'); authorModal.classList.remove('active'); }
  });

  setupPWA();

  toast('✅ Text2Html v5 آماده است','success',2000);
});
