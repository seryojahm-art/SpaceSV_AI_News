import { firebaseConfig, ADMIN_UID, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp, getDocs, doc, updateDoc, deleteDoc } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

const $=id=>document.getElementById(id);
const loginPanel=$('loginPanel'),adminPanel=$('adminPanel');
let auth,db,currentUser=null,imageDataUrl=null,initialAuthChecked=false;
function message(id,text,error=false){$(id).textContent=text;$(id).style.color=error?'#ff9caa':'#73e0eb';}
function ensureConfigured(){if(!firebaseConfigured){message('loginMessage','Сначала настрой firebase-config.js и правила Firebase.',true);$('loginForm').querySelector('button').disabled=true;return false;}return true;}
if(ensureConfigured()){
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);
 onAuthStateChanged(auth,async user=>{
  if(!initialAuthChecked){
   initialAuthChecked=true;
   if(user){await signOut(auth);return;}
  }
  currentUser=user;
  if(!user){loginPanel.classList.remove('hidden');adminPanel.classList.add('hidden');$('logoutButton').classList.add('hidden');return;}
  if(user.uid!==ADMIN_UID){await signOut(auth);message('loginMessage','У этого аккаунта нет прав автора.',true);return;}
  loginPanel.classList.add('hidden');adminPanel.classList.remove('hidden');$('logoutButton').classList.remove('hidden');await loadApiStatus();await loadManagedNews();
 });
}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!auth)return;message('loginMessage','Выполняется вход…');try{await signInWithEmailAndPassword(auth,$('emailInput').value.trim(),$('passwordInput').value);}catch(err){message('loginMessage',friendlyError(err),true);}});
$('logoutButton').addEventListener('click',()=>signOut(auth));
$('translateNewsButton').addEventListener('click',async()=>{
 if(!currentUser){message('translateMessage','Сначала войди в аккаунт автора.',true);return;}
 const title=$('newsTitle').value.trim(),description=$('newsBody').value.trim();
 if(!title||!description){message('translateMessage','Сначала добавь заголовок и описание плана.',true);return;}
 const btn=$('translateNewsButton');btn.disabled=true;message('translateMessage','ИИ готовит три языковые версии…');
 try{
  const token=await currentUser.getIdToken();
  const response=await fetch('/api/generate-news',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({plan:{title,description}})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Не удалось подготовить переводы.');
  for(const [id,key] of [['titleRu','title_ru'],['bodyRu','body_ru'],['titleEn','title_en'],['bodyEn','body_en'],['titleHy','title_hy'],['bodyHy','body_hy']])$(id).value=data[key]||'';
  $('newsTitle').value=data.title_ru||title;$('newsBody').value=data.body_ru||description;
  message('translateMessage','Готово: русский, английский и армянский. Проверь все версии перед публикацией.');
 }catch(err){message('translateMessage',err.message,true);}finally{btn.disabled=false;}
});

function friendlyError(e){if(e.code==='auth/invalid-credential')return'Неверный email или пароль.';if(e.code==='auth/too-many-requests')return'Слишком много попыток. Попробуй позже.';return e.message||'Произошла ошибка.';}
$('imageButton').addEventListener('click',async()=>{
 const title=$('newsTitle').value.trim(),body=$('newsBody').value.trim();
 if(!title||!body){message('generationMessage','Сначала введи заголовок и текст новости.',true);return;}
 if(!currentUser){message('generationMessage','Сначала войди в аккаунт автора.',true);return;}
 const btn=$('imageButton');btn.disabled=true;message('generationMessage','Ищем подходящее фото с разрешённой лицензией…');
 try{
  const token=await currentUser.getIdToken();
  const res=await fetch('/api/search-image',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({title,text:body})});
  const data=await res.json();if(!res.ok)throw new Error(data.error||'Не удалось найти фотографию.');
  imageDataUrl=data.url;
  showImage(imageDataUrl);
  $('imageAttribution').textContent=`Источник: Wikimedia Commons · ${data.license} · ${data.artist||'Автор не указан'}`;
  $('imageAttribution').href=data.pageUrl;
  $('publishButton').disabled=false;
  message('generationMessage','Фото найдено. Теперь нажми «Опубликовать новость».');
 }catch(err){message('generationMessage',err.message,true);}finally{btn.disabled=false;}
});
$('generateImageButton').addEventListener('click',async()=>{
 const title=$('newsTitle').value.trim(),body=$('newsBody').value.trim();
 if(!title||!body){message('generationMessage','Сначала введи заголовок и текст новости.',true);return;}
 if(!currentUser){message('generationMessage','Сначала войди в аккаунт автора.',true);return;}
 const btn=$('generateImageButton');btn.disabled=true;message('generationMessage','Создаём новую иллюстрацию…');
 try{
  const token=await currentUser.getIdToken();
  const res=await fetch('/api/generate-image',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({title,text:body})});
  const data=await res.json();if(!res.ok)throw new Error(data.error||'Не удалось сгенерировать изображение.');
  const generatedImage=data.dataUrl||data.url;
  if(!generatedImage)throw new Error('Сервис не вернул изображение.');
  imageDataUrl=generatedImage.startsWith('data:image/')?await compressImage(generatedImage):generatedImage;
  showImage(imageDataUrl);
  $('imageAttribution').textContent='Изображение создано ИИ для этой публикации';
  $('imageAttribution').removeAttribute('href');
  $('publishButton').disabled=false;
  message('generationMessage','Готово! Изображение создано. Можно опубликовать или сгенерировать другое.');
 }catch(err){message('generationMessage',err.message,true);}finally{btn.disabled=false;}
});
$('imageUpload').addEventListener('change',e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>4*1024*1024){message('publishMessage','Максимальный размер исходного изображения — 4 МБ.',true);e.target.value='';return;}
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)){message('publishMessage','Поддерживаются PNG, JPG и WebP.',true);return;}
 const reader=new FileReader();reader.onload=async()=>{try{message('publishMessage','Подготавливаем изображение…');imageDataUrl=await compressImage(reader.result);showImage(imageDataUrl);$('publishButton').disabled=false;message('publishMessage','Фото готово. Можно публиковать.');}catch(err){message('publishMessage',err.message,true);$('publishButton').disabled=true;}};reader.readAsDataURL(file);
});

async function compressImage(dataUrl){
 const img=new Image();img.src=dataUrl;await new Promise((resolve,reject)=>{img.onload=resolve;img.onerror=()=>reject(new Error('Не удалось прочитать изображение.'));});
 const canvas=document.createElement('canvas');let scale=Math.min(1,1600/Math.max(img.width,img.height));
 for(let attempt=0;attempt<8;attempt++){
  canvas.width=Math.max(1,Math.round(img.width*scale));canvas.height=Math.max(1,Math.round(img.height*scale));
  const ctx=canvas.getContext('2d');ctx.drawImage(img,0,0,canvas.width,canvas.height);
  for(const quality of [0.78,0.68,0.58,0.48]){const out=canvas.toDataURL('image/jpeg',quality);if(out.length<720000)return out;}
  scale*=0.78;
 }
 throw new Error('Не удалось уменьшить фото до безопасного размера. Попробуй другое изображение.');
}
function showImage(src){const box=$('imagePreview');box.replaceChildren();const img=document.createElement('img');img.alt='Предпросмотр иллюстрации';img.src=src;box.append(img);}
$('publishButton').addEventListener('click',async()=>{
 if(!currentUser)return;
 const title=$('titleRu').value.trim()||$('newsTitle').value.trim(),body=$('bodyRu').value.trim()||$('newsBody').value.trim();
 if(!title||!body){message('publishMessage','Заполни заголовок и текст новости.',true);return;}
 if(!imageDataUrl){message('publishMessage','Сначала найди фото или загрузи своё.',true);return;}
 const btn=$('publishButton');btn.disabled=true;message('publishMessage','Публикуем новость…');
 try{
  const imageUrl=imageDataUrl;
  const enTitle=$('titleEn').value.trim()||title,enBody=$('bodyEn').value.trim()||body,hyTitle=$('titleHy').value.trim()||title,hyBody=$('bodyHy').value.trim()||body;
  const record={imageAttribution:$('imageAttribution').textContent||'',imageSourcePage:$('imageAttribution').href||'',status:'published',kind:'news',title_ru:title,summary_ru:body.slice(0,240),body_ru:body,title_en:enTitle,summary_en:enBody.slice(0,240),body_en:enBody,title_hy:hyTitle,summary_hy:hyBody.slice(0,240),body_hy:hyBody,imageUrl,publishedAt:serverTimestamp(),createdBy:currentUser.uid};
  await addDoc(collection(db,'news'),record);
  message('publishMessage','Готово! Новость опубликована на сайте SpaceSV AI News.');await loadManagedNews();
  $('newsForm').reset();$('imageUpload').value='';imageDataUrl=null;showEmptyImage();$('publishButton').disabled=true;
 }catch(err){message('publishMessage',err.message,true);btn.disabled=false;}
});
function showEmptyImage(){const box=$('imagePreview');box.replaceChildren();const span=document.createElement('span');span.textContent='Здесь появится найденное фото.';box.append(span);$('imageAttribution').textContent='';$('imageAttribution').removeAttribute('href');}
async function loadApiStatus(){
 $('imageButton').disabled=true;$('generateImageButton').disabled=true;
 $('aiStatusText').textContent='Проверяем серверную защиту…';
 try{
  const token=await currentUser.getIdToken(true);
  const res=await fetch('/api/status',{method:'POST',headers:{'Authorization':`Bearer ${token}`}});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error||`HTTP ${res.status}`);
  $('imageButton').disabled=false;$('generateImageButton').disabled=false;
  $('aiStatusText').textContent='Защита работает. Можно искать фото в Wikimedia Commons или создавать иллюстрации ИИ.';
 }catch(err){
  $('aiStatusText').textContent='Ошибка серверной проверки: '+err.message;
 }
}


// Publication management: only the authenticated owner UID can reach this workspace.
let managedNews=[];
const safeText=value=>String(value??'').replace(/[&<>"']/g,c=>({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[c]));
function setManageMessage(text,error=false){const el=$('manageNewsMessage');if(el){el.textContent=text;el.style.color=error?'#ff9caa':'#73e0eb';}}
function newsDate(value){try{const d=value?.toDate?value.toDate():new Date(value);return Number.isNaN(d.getTime())?'Дата неизвестна':new Intl.DateTimeFormat('ru-RU',{dateStyle:'medium',timeStyle:'short'}).format(d);}catch{return'Дата неизвестна';}}
function renderManagedNews(){
 const queryText=($('newsSearch')?.value||'').trim().toLowerCase();
 const statusFilter=$('newsStatusFilter')?.value||'all';
 const filtered=managedNews.filter(item=>(statusFilter==='all'||(statusFilter==='published'?item.status==='published':item.status!=='published'))&&[item.title_ru,item.title_en,item.title_hy,item.body_ru,item.body_en,item.body_hy,item.summary_ru].join(' ').toLowerCase().includes(queryText));
 $('totalNewsCount').textContent=String(managedNews.length);
 $('publishedNewsCount').textContent=String(managedNews.filter(x=>x.status==='published').length);
 $('hiddenNewsCount').textContent=String(managedNews.filter(x=>x.status!=='published').length);
 $('overviewTotal').textContent=String(managedNews.length);
 $('overviewPublished').textContent=String(managedNews.filter(x=>x.status==='published').length);
 $('overviewDrafts').textContent=String(managedNews.filter(x=>x.status!=='published').length);
 const latest=managedNews.find(x=>x.status==='published');$('overviewLatest').textContent=latest?newsDate(latest.publishedAt||latest.createdAt):'Пока нет';
 renderPublicationAnalytics();
 const list=$('manageNewsList');
 if(!filtered.length){list.innerHTML='<div class="manage-empty">'+(managedNews.length?'Ничего не найдено.':'Публикаций пока нет.')+'</div>';return;}
 list.innerHTML=filtered.map(item=>{
  const title=item.title_ru||item.title_en||item.title_hy||'Без заголовка';
  const body=item.body_ru||item.summary_ru||'';
  const published=item.status==='published';
  return '<article class="manage-news-item"><div class="manage-news-copy"><div class="manage-news-meta"><span class="manage-status '+(published?'is-published':'is-hidden')+'">'+(published?'Опубликовано':'Скрыто')+'</span><span>'+safeText(newsDate(item.publishedAt||item.createdAt))+'</span></div><h3>'+safeText(title)+'</h3><p>'+safeText(body.slice(0,180))+(body.length>180?'…':'')+'</p></div><div class="manage-news-actions"><button type="button" class="secondary-button" data-edit-news="'+safeText(item.id)+'">Изменить</button><button type="button" class="secondary-button" data-toggle-news="'+safeText(item.id)+'">'+(published?'Скрыть':'Опубликовать')+'</button><button type="button" class="danger-button" data-delete-news="'+safeText(item.id)+'">Удалить</button></div></article>';
 }).join('');
}

function renderPublicationAnalytics(){
 const now=new Date(),months=[];
 for(let offset=5;offset>=0;offset--){const d=new Date(now.getFullYear(),now.getMonth()-offset,1);months.push({year:d.getFullYear(),month:d.getMonth(),label:new Intl.DateTimeFormat('ru-RU',{month:'short'}).format(d).replace('.',''),count:0});}
 const published=managedNews.filter(x=>x.status==='published');
 for(const item of published){const raw=item.publishedAt||item.createdAt;const d=raw?.toDate?raw.toDate():new Date(raw||0);const bucket=months.find(m=>m.year===d.getFullYear()&&m.month===d.getMonth());if(bucket)bucket.count++;}
 const max=Math.max(1,...months.map(m=>m.count));
 $('monthlyPublicationChart').innerHTML=months.map(m=>'<div class="month-bar"><div class="month-bar-value">'+m.count+'</div><div class="month-bar-track"><i style="height:'+Math.max(5,Math.round(m.count/max*100))+'%"></i></div><span>'+safeText(m.label)+'</span></div>').join('');
 const langs=[{key:'ru',name:'Русский',check:x=>!!(x.body_ru||x.summary_ru)},{key:'en',name:'English',check:x=>!!(x.body_en||x.summary_en)},{key:'hy',name:'Հայերեն',check:x=>!!(x.body_hy||x.summary_hy)}];
 $('languageCoverage').innerHTML=langs.map(l=>{const count=published.filter(l.check).length,pct=published.length?Math.round(count/published.length*100):0;return '<div class="language-row"><div><b>'+l.name+'</b><span>'+count+' / '+published.length+'</span></div><div class="language-track"><i style="width:'+pct+'%"></i></div><small>'+pct+'%</small></div>';}).join('')||'<p class="analytics-empty">Пока нет опубликованных записей.</p>';
}
async function loadManagedNews(){
 if(!currentUser)return;
 const refresh=$('refreshNewsButton');if(refresh)refresh.disabled=true;
 setManageMessage('Загружаем публикации из Firebase…');
 try{
  const snapshot=await getDocs(collection(db,'news'));
  managedNews=snapshot.docs.map(d=>({id:d.id,...d.data()}));
  managedNews.sort((a,b)=>{const date=x=>x?.toDate?x.toDate().getTime():new Date(x||0).getTime();return date(b.publishedAt||b.createdAt)-date(a.publishedAt||a.createdAt);});
  renderManagedNews();setManageMessage('Список обновлён. Загружено записей: '+managedNews.length+'.');
 }catch(err){setManageMessage('Не удалось загрузить записи: '+friendlyError(err),true);}
 finally{if(refresh)refresh.disabled=false;}
}
$('newsSearch').addEventListener('input',renderManagedNews);
 $('newsStatusFilter').addEventListener('change',renderManagedNews);
$('refreshNewsButton').addEventListener('click',loadManagedNews);
$('manageNewsList').addEventListener('click',async event=>{
 const edit=event.target.closest('[data-edit-news]'),toggle=event.target.closest('[data-toggle-news]'),remove=event.target.closest('[data-delete-news]');
 if(!edit&&!toggle&&!remove)return;
 if(!currentUser||currentUser.uid!==ADMIN_UID){setManageMessage('Нет прав для этого действия.',true);return;}
 const id=edit?.dataset.editNews||toggle?.dataset.toggleNews||remove?.dataset.deleteNews;
 const item=managedNews.find(x=>x.id===id);if(!item)return;
 let edited=null;
 if(edit){
  const title=prompt('Новый заголовок публикации:',item.title_ru||'');if(title===null)return;
  const body=prompt('Новый текст публикации:',item.body_ru||'');if(body===null)return;
  if(!title.trim()||!body.trim()){setManageMessage('Заголовок и текст не могут быть пустыми.',true);return;}
  edited={title:title.trim(),body:body.trim()};
 }
 if(remove&&!confirm('Удалить эту публикацию без возможности восстановления?'))return;
 const buttons=$('manageNewsList').querySelectorAll('button');buttons.forEach(b=>b.disabled=true);
 try{
  if(edit){
   const t=edited.title,b=edited.body;
   await updateDoc(doc(db,'news',id),{title_ru:t,body_ru:b,summary_ru:b.slice(0,240),updatedAt:serverTimestamp()});
   Object.assign(item,{title_ru:t,body_ru:b,summary_ru:b.slice(0,240)});
   setManageMessage('Русская версия обновлена. Английский и армянский тексты сохранены без изменений.');
  }else if(toggle){
   const next=item.status==='published'?'draft':'published';
   await updateDoc(doc(db,'news',id),{status:next});item.status=next;
   setManageMessage(next==='published'?'Публикация снова видна на сайте.':'Публикация скрыта с публичного сайта.');
  }else{
   await deleteDoc(doc(db,'news',id));managedNews=managedNews.filter(x=>x.id!==id);setManageMessage('Публикация удалена.');
  }
  renderManagedNews();
 }catch(err){setManageMessage('Действие не выполнено: '+friendlyError(err),true);}
 finally{$('manageNewsList').querySelectorAll('button').forEach(b=>b.disabled=false);}
});
