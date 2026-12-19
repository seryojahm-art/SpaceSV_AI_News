import { firebaseConfig, ADMIN_UID, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';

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
  loginPanel.classList.add('hidden');adminPanel.classList.remove('hidden');$('logoutButton').classList.remove('hidden');await loadApiStatus();
 });
}
$('loginForm').addEventListener('submit',async e=>{e.preventDefault();if(!auth)return;message('loginMessage','Выполняется вход…');try{await signInWithEmailAndPassword(auth,$('emailInput').value.trim(),$('passwordInput').value);}catch(err){message('loginMessage',friendlyError(err),true);}});
$('logoutButton').addEventListener('click',()=>signOut(auth));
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
 const title=$('newsTitle').value.trim(),body=$('newsBody').value.trim();
 if(!title||!body){message('publishMessage','Заполни заголовок и текст новости.',true);return;}
 if(!imageDataUrl){message('publishMessage','Сначала найди фото или загрузи своё.',true);return;}
 const btn=$('publishButton');btn.disabled=true;message('publishMessage','Публикуем новость…');
 try{
  const imageUrl=imageDataUrl;
  const record={imageAttribution:$('imageAttribution').textContent||'',imageSourcePage:$('imageAttribution').href||'',status:'published',kind:'news',title_ru:title,summary_ru:body.slice(0,240),body_ru:body,title_en:title,summary_en:body.slice(0,240),body_en:body,title_hy:title,summary_hy:body.slice(0,240),body_hy:body,imageUrl,publishedAt:serverTimestamp(),createdBy:currentUser.uid};
  await addDoc(collection(db,'news'),record);
  message('publishMessage','Готово! Новость опубликована на сайте SpaceSV AI News.');
  $('newsForm').reset();$('imageUpload').value='';imageDataUrl=null;showEmptyImage();$('publishButton').disabled=true;
 }catch(err){message('publishMessage',err.message,true);btn.disabled=false;}
});
function showEmptyImage(){const box=$('imagePreview');box.replaceChildren();const span=document.createElement('span');span.textContent='Здесь появится найденное фото.';box.append(span);$('imageAttribution').textContent='';$('imageAttribution').removeAttribute('href');}
async function loadApiStatus(){
 $('imageButton').disabled=true;
 $('aiStatusText').textContent='Проверяем серверную защиту…';
 try{
  const token=await currentUser.getIdToken(true);
  const res=await fetch('/api/status',{method:'POST',headers:{'Authorization':`Bearer ${token}`}});
  const data=await res.json();
  if(!res.ok) throw new Error(data.error||`HTTP ${res.status}`);
  $('imageButton').disabled=false;
  $('aiStatusText').textContent='Защита работает. Поиск разрешённых фотографий: Wikimedia Commons.';
 }catch(err){
  $('aiStatusText').textContent='Ошибка серверной проверки: '+err.message;
 }
}
