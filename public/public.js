import { firebaseConfig, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';

const words = {
  ru:{navNews:'Новости',eyebrow:'SPACE SIGNAL · ОФИЦИАЛЬНЫЕ ОБНОВЛЕНИЯ',kicker:'НОВОСТНОЙ ЦЕНТР SPACESV',heroTitle:'Новые возможности <span>SpaceSV</span> — в одном сигнале.',heroCopy:'Следи за будущими функциями, важными изменениями и уже выпущенными обновлениями приложения SpaceSV.',seeNews:'Смотреть обновления',heroNote:'Только публичная информация об обновлениях SpaceSV',trustOne:'Планы обновлений',trustTwo:'Новые функции',trustThree:'История выпусков',newsEyebrow:'ОБНОВЛЕНИЯ И ОБЪЯВЛЕНИЯ',latest:'Последние обновления',sectionCopy:'Все публичные новости SpaceSV — в хронологическом порядке.',posts:'публикаций',loading:'Загружаем новости…',loadingCopy:'Публичные объявления SpaceSV появятся здесь.',empty:'Пока нет опубликованных новостей',emptyCopy:'Новые объявления SpaceSV появятся здесь после публикации.',planned:'Планируется',released:'Выпущено',footer:'Информация об обновлениях SpaceSV',config:'Сайт почти готов: сначала нужно подключить отдельный проект Firebase.',loadError:'Не удалось загрузить новости',loadErrorCopy:'Проверь подключение Firebase и правила доступа.'},
  hy:{navNews:'Նորություններ',eyebrow:'SPACE SIGNAL · ՊԱՇՏՈՆԱԿԱՆ ԹԱՐՄԱՑՈՒՄՆԵՐ',kicker:'SPACESV ՆՈՐՈՒԹՅՈՒՆՆԵՐԻ ԿԵՆՏՐՈՆ',heroTitle:'SpaceSV-ի նոր հնարավորությունները՝ <span>մեկ ազդանշանի ներքո</span>.',heroCopy:'Հետևիր SpaceSV հավելվածի ապագա գործառույթներին, կարևոր փոփոխություններին և արդեն թողարկված թարմացումներին։',seeNews:'Տեսնել թարմացումները',heroNote:'Միայն SpaceSV-ի թարմացումների հրապարակային տեղեկություն',trustOne:'Թարմացման ծրագրեր',trustTwo:'Նոր գործառույթներ',trustThree:'Թողարկումների պատմություն',newsEyebrow:'ԹԱՐՄԱՑՈՒՄՆԵՐ ԵՎ ՀԱՅՏԱՐԱՐՈՒԹՅՈՒՆՆԵՐ',latest:'Վերջին թարմացումները',sectionCopy:'SpaceSV-ի բոլոր հրապարակային նորությունները՝ ըստ ամսաթվի։',posts:'հրապարակում',loading:'Բեռնվում են նորությունները…',loadingCopy:'SpaceSV-ի հրապարակային հայտարարությունները կհայտնվեն այստեղ։',empty:'Դեռ հրապարակված նորություններ չկան',emptyCopy:'SpaceSV-ի հայտարարությունները կհայտնվեն այստեղ հրապարակումից հետո։',planned:'Նախատեսվում է',released:'Թողարկված է',footer:'SpaceSV-ի թարմացումների մասին տեղեկություն',config:'Կայքը գրեթե պատրաստ է․ նախ պետք է միացնել առանձին Firebase նախագիծը։',loadError:'Չհաջողվեց բեռնել նորությունները',loadErrorCopy:'Ստուգիր Firebase-ի կարգավորումները և հասանելիության կանոնները։'},
  en:{navNews:'News',eyebrow:'SPACE SIGNAL · OFFICIAL UPDATES',kicker:'SPACESV NEWS CENTER',heroTitle:'Discover what is next for <span>SpaceSV</span>.',heroCopy:'Follow upcoming features, important changes, and updates already released for the SpaceSV app.',seeNews:'Explore updates',heroNote:'Public information about SpaceSV updates only',trustOne:'Update plans',trustTwo:'New features',trustThree:'Release history',newsEyebrow:'UPDATES AND ANNOUNCEMENTS',latest:'Latest updates',sectionCopy:'Public SpaceSV news, arranged from newest to oldest.',posts:'posts',loading:'Loading news…',loadingCopy:'Public SpaceSV announcements will appear here.',empty:'No published news yet',emptyCopy:'SpaceSV announcements will appear here after publication.',planned:'Planned',released:'Released',footer:'Information about SpaceSV updates',config:'The site is nearly ready: connect a separate Firebase project first.',loadError:'Could not load news',loadErrorCopy:'Check the Firebase connection and access rules.'}
};

const savedLanguage = localStorage.getItem('ssv_news_lang');
let language = ['ru','hy','en','zh','ja','kk','ky','id','hi','sw'].includes(savedLanguage) ? savedLanguage : 'ru';
const langSelect = document.getElementById('languageSelect');
const grid = document.getElementById('newsGrid');
let lastNews = [];

function setLanguage(next) {
  language = words[next] ? next : 'ru';
  localStorage.setItem('ssv_news_lang', language);
  document.documentElement.lang = language;
  langSelect.value = language;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (words[language][key]) el.innerHTML = words[language][key];
  });
  render(lastNews);
}
langSelect.addEventListener('change', event => setLanguage(event.target.value));

function formatDate(value) {
  try {
    const date = value?.toDate ? value.toDate() : new Date(value);
    if (Number.isNaN(date.getTime())) return '';
    return new Intl.DateTimeFormat(language === 'en' ? 'en-US' : language === 'hy' ? 'hy-AM' : 'ru-RU', { day:'numeric', month:'long', year:'numeric' }).format(date);
  } catch { return ''; }
}
function emptyCard(title, description) {
  return `<div class="empty-state"><div class="empty-visual"><span>✳</span></div><div class="empty-label">SPACE SIGNAL</div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(description)}</p></div>`;
}
function render(items) {
  document.getElementById('newsCount').textContent = String(items.length);
  if (!firebaseConfigured) {
    grid.innerHTML = emptyCard(words[language].config, words[language].emptyCopy);
    return;
  }
  if (!items.length) {
    grid.innerHTML = emptyCard(words[language].empty, words[language].emptyCopy);
    return;
  }
  grid.innerHTML = items.map(item => {
    const title = item[`title_${language}`] || item.title_en || item.title_ru || 'SpaceSV update';
    const summary = item[`summary_${language}`] || item.summary_en || item.summary_ru || '';
    const type = item.kind === 'released' ? words[language].released : words[language].planned;
    const image = item.imageUrl ? `<img class="news-image" src="${escapeAttr(item.imageUrl)}" alt="${escapeAttr(title)}" loading="lazy">` : '<div class="news-image" aria-hidden="true"></div>';
    return `<article class="news-card">${image}<div class="news-card-content"><div class="news-meta"><span class="news-tag">${type}</span><span>${formatDate(item.publishedAt)}</span></div><h3>${escapeHtml(title)}</h3><p>${escapeHtml(summary)}</p></div></article>`;
  }).join('');
}
function escapeHtml(value = '') {
  return String(value).replace(/[&<>"']/g, char => ({'&':'&amp;','<':'&lt;','>':'&gt;','"':'&quot;',"'":'&#39;'}[char]));
}
function escapeAttr(value = '') { return escapeHtml(value); }

async function load() {
  if (!firebaseConfigured) { render([]); return; }
  try {
    const [{ initializeApp }, { getFirestore, collection, query, where, getDocs }] = await Promise.all([
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js'),
      import('https://www.gstatic.com/firebasejs/10.12.2/firebase-firestore.js')
    ]);
    const app = initializeApp(firebaseConfig);
    const db = getFirestore(app);
    const newsQuery = query(collection(db, 'news'), where('status', '==', 'published'));
    const snapshot = await getDocs(newsQuery);
    lastNews = snapshot.docs.map(document => ({ id:document.id, ...document.data() }));
    lastNews.sort((a, b) => {
      const dateA = a.publishedAt?.toDate ? a.publishedAt.toDate().getTime() : new Date(a.publishedAt || 0).getTime();
      const dateB = b.publishedAt?.toDate ? b.publishedAt.toDate().getTime() : new Date(b.publishedAt || 0).getTime();
      return dateB - dateA;
    });
    render(lastNews);
  } catch (error) {
    console.error(error);
    grid.innerHTML = emptyCard(words[language].loadError, words[language].loadErrorCopy);
  }
}

setLanguage(language);
load();
