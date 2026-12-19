import { firebaseConfig, ADMIN_UID, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';
import { getAuth, signInWithEmailAndPassword, onAuthStateChanged, signOut } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';
import { getFirestore, collection, addDoc, serverTimestamp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js';
import { getStorage, ref, uploadString, getDownloadURL } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-storage.js';

const $=id=>document.getElementById(id);
const loginPanel=$('loginPanel'),adminPanel=$('adminPanel');
let auth,db,storage,currentUser=null,imageDataUrl=null,imageReady=false;
function message(id,text,error=false){$(id).textContent=text;$(id).style.color=error?'#ff9caa':'#73e0eb';}
function ensureConfigured(){if(!firebaseConfigured){message('loginMessage','Сначала настрой firebase-config.js и правила Firebase.',true);$('loginForm').querySelector('button').disabled=true;return false;}return true;}
if(ensureConfigured()){
 const app=initializeApp(firebaseConfig);auth=getAuth(app);db=getFirestore(app);storage=getStorage(app);
 onAuthStateChanged(auth,async user=>{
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
 if(!currentUser||!imageReady){message('generationMessage','Генерация изображений пока не подключена в Cloudflare.',true);return;}
 const btn=$('imageButton');btn.disabled=true;message('generationMessage','ИИ анализирует новость и создаёт подходящую иллюстрацию…');
 try{
  const token=await currentUser.getIdToken();
  const res=await fetch('/api/generate-image',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({title,text:body})});
  const data=await res.json();if(!res.ok)throw new Error(data.error||'Не удалось создать изображение.');
  imageDataUrl=data.dataUrl||data.url||null;if(!imageDataUrl)throw new Error('Сервис не вернул изображение.');
  showImage(imageDataUrl);$('publishButton').disabled=false;message('generationMessage','Изображение готово. Проверь его и нажми «Опубликовать», когда будешь готов.');
 }catch(err){message('generationMessage',err.message,true);}finally{btn.disabled=false;}
});
$('imageUpload').addEventListener('change',e=>{
 const file=e.target.files?.[0];if(!file)return;
 if(file.size>5*1024*1024){message('publishMessage','Максимальный размер изображения — 5 МБ.',true);return;}
 if(!['image/png','image/jpeg','image/webp'].includes(file.type)){message('publishMessage','Поддерживаются PNG, JPG и WebP.',true);return;}
 const reader=new FileReader();reader.onload=()=>{imageDataUrl=reader.result;showImage(imageDataUrl);$('publishButton').disabled=false;};reader.readAsDataURL(file);
});
function showImage(src){const box=$('imagePreview');box.replaceChildren();const img=document.createElement('img');img.alt='Предпросмотр иллюстрации';img.src=src;box.append(img);}
$('publishButton').addEventListener('click',async()=>{
 if(!currentUser)return;
 const title=$('newsTitle').value.trim(),body=$('newsBody').value.trim();
 if(!title||!body){message('publishMessage','Заполни заголовок и текст новости.',true);return;}
 if(!imageDataUrl){message('publishMessage','Сначала создай или загрузи изображение.',true);return;}
 const btn=$('publishButton');btn.disabled=true;message('publishMessage','Публикуем новость…');
 try{
  let imageUrl=imageDataUrl;
  if(imageDataUrl.startsWith('data:')){
   const path=`newsImages/${Date.now()}-${Math.random().toString(36).slice(2)}.png`;
   const imageRef=ref(storage,path);await uploadString(imageRef,imageDataUrl,'data_url');imageUrl=await getDownloadURL(imageRef);
  }
  const record={status:'published',kind:'news',title_ru:title,summary_ru:body.slice(0,240),body_ru:body,title_en:title,summary_en:body.slice(0,240),body_en:body,title_hy:title,summary_hy:body.slice(0,240),body_hy:body,imageUrl,publishedAt:serverTimestamp(),createdBy:currentUser.uid};
  await addDoc(collection(db,'news'),record);
  message('publishMessage','Готово! Новость опубликована на сайте SpaceSV AI News.');
  $('newsForm').reset();$('imageUpload').value='';imageDataUrl=null;showEmptyImage();$('publishButton').disabled=true;
 }catch(err){message('publishMessage',err.message,true);btn.disabled=false;}
});
function showEmptyImage(){const box=$('imagePreview');box.replaceChildren();const span=document.createElement('span');span.textContent='Здесь появится изображение к твоей новости.';box.append(span);}
async function loadApiStatus(){try{const response=await fetch('/api/status');const status=await response.json();imageReady=Boolean(status.imageReady);$('imageButton').disabled=!imageReady;$('aiStatusText').textContent=imageReady?'Генерация изображений подключена.':'Нужно подключить только API генерации изображений в Cloudflare.';}catch{$('imageButton').disabled=true;$('aiStatusText').textContent='Не удалось проверить подключение ИИ.';}}
