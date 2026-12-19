import { ADMIN_UID } from './firebase-config.js';
import { getAuth, onAuthStateChanged } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-auth.js';

const auth=getAuth();
let panel,history=[],busy=false;
const suggestions=[
  'Помоги улучшить главный сайт SpaceSV',
  'Проверь мой план следующего обновления приложения',
  'Объясни, как правильно настроить Cloudflare',
  'Придумай полезные функции для админ-панели'
];
function addMessage(role,text){
  const list=panel?.querySelector('[data-ai-messages]');if(!list)return;
  const article=document.createElement('article');article.className='site-ai-message '+(role==='user'?'from-user':'from-ai');
  const label=document.createElement('b');label.textContent=role==='user'?'Ты':'SpaceSV AI';
  const body=document.createElement('p');body.textContent=text;
  article.append(label,body);list.append(article);list.scrollTop=list.scrollHeight;
}
function setStatus(text,error=false){const el=panel?.querySelector('[data-ai-status]');if(el){el.textContent=text;el.classList.toggle('is-error',error);}}
function renderSuggestions(){
 const host=panel.querySelector('[data-ai-suggestions]');
 for(const prompt of suggestions){const button=document.createElement('button');button.type='button';button.className='secondary-button';button.textContent=prompt;button.addEventListener('click',()=>send(prompt));host.append(button);}
}
async function send(value){
 const text=value.trim();if(!text||busy||auth.currentUser?.uid!==ADMIN_UID)return;
 const input=panel.querySelector('[data-ai-input]');input.value='';
 history.push({role:'user',content:text});addMessage('user',text);
 const button=panel.querySelector('[data-ai-send]');button.disabled=true;busy=true;setStatus('SpaceSV AI думает…');
 try{
  const token=await auth.currentUser.getIdToken();
  const response=await fetch('/api/site-assistant',{method:'POST',headers:{'Content-Type':'application/json','Authorization':`Bearer ${token}`},body:JSON.stringify({messages:history.slice(-14)})});
  const data=await response.json();if(!response.ok)throw new Error(data.error||'Не удалось получить ответ.');
  history.push({role:'assistant',content:data.answer});addMessage('assistant',data.answer);setStatus('Ответ готов.');
 }catch(error){history.pop();setStatus(error.message||'Ошибка связи с ИИ.',true);}
 finally{busy=false;button.disabled=false;input.focus();}
}
function mount(){
 if(document.getElementById('siteAiAssistant'))return;
 const admin=document.getElementById('adminPanel');if(!admin)return;
 panel=document.createElement('section');panel.id='siteAiAssistant';panel.className='panel-card site-ai-assistant';
 panel.innerHTML=`
  <div class="site-ai-head"><div><div class="eyebrow">SPACESV AI · TECHNICAL COPILOT</div><h2>ИИ-помощник SpaceSV</h2><p class="muted">Обсуждай сайт, приложение, Firebase, Cloudflare, идеи и ошибки. Помощник отвечает на русском, армянском и английском.</p></div><span class="secure-pill">✦ AI</span></div>
  <div class="site-ai-suggestions" data-ai-suggestions></div>
  <div class="site-ai-messages" data-ai-messages aria-live="polite"><article class="site-ai-message from-ai"><b>SpaceSV AI</b><p>Привет! Расскажи, что хочешь улучшить в SpaceSV или какую ошибку видишь. Я помогу разобраться и дам пошаговый план.</p></article></div>
  <form class="site-ai-compose" data-ai-form><textarea data-ai-input rows="2" maxlength="4000" placeholder="Напиши вопрос о SpaceSV…" required></textarea><button class="primary-button" data-ai-send type="submit">Отправить ↗</button></form>
  <p class="site-ai-status" data-ai-status>История этого диалога хранится только пока открыта эта страница. Не отправляй пароли и секретные ключи.</p>
 `;
 const overview=admin.querySelector('.creator-overview');if(overview)overview.insertAdjacentElement('afterend',panel);else admin.prepend(panel);
 renderSuggestions();
 panel.querySelector('[data-ai-form]').addEventListener('submit',event=>{event.preventDefault();send(panel.querySelector('[data-ai-input]').value);});
}
onAuthStateChanged(auth,user=>{if(user?.uid===ADMIN_UID)mount();else document.getElementById('siteAiAssistant')?.remove();});
