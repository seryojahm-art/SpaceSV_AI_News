import { firebaseConfig, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';

const words = {
  ru:{navNews:'Новости',eyebrow:'SPACE SIGNAL · ОФИЦИАЛЬНЫЕ ОБНОВЛЕНИЯ',kicker:'НОВОСТНОЙ ЦЕНТР SPACESV',heroTitle:'Новые возможности <span>SpaceSV</span> — в одном сигнале.',heroCopy:'Следи за будущими функциями, важными изменениями и уже выпущенными обновлениями приложения SpaceSV.',seeNews:'Смотреть обновления',heroNote:'Только публичная информация об обновлениях SpaceSV',trustOne:'Планы обновлений',trustTwo:'Новые функции',trustThree:'История выпусков',newsEyebrow:'ОБНОВЛЕНИЯ И ОБЪЯВЛЕНИЯ',latest:'Последние обновления',sectionCopy:'Все публичные новости SpaceSV — в хронологическом порядке.',posts:'публикаций',loading:'Загружаем новости…',loadingCopy:'Публичные объявления SpaceSV появятся здесь.',empty:'Пока нет опубликованных новостей',emptyCopy:'Новые объявления SpaceSV появятся здесь после публикации.',planned:'Планируется',released:'Выпущено',footer:'Информация об обновлениях SpaceSV',config:'Сайт почти готов: сначала нужно подключить отдельный проект Firebase.',loadError:'Не удалось загрузить новости',loadErrorCopy:'Проверь подключение Firebase и правила доступа.'},
  hy:{navNews:'Նորություններ',eyebrow:'SPACE SIGNAL · ՊԱՇՏՈՆԱԿԱՆ ԹԱՐՄԱՑՈՒՄՆԵՐ',kicker:'SPACESV ՆՈՐՈՒԹՅՈՒՆՆԵՐԻ ԿԵՆՏՐՈՆ',heroTitle:'SpaceSV-ի նոր հնարավորությունները՝ <span>մեկ ազդանշանի ներքո</span>.',heroCopy:'Հետևիր SpaceSV հավելվածի ապագա գործառույթներին, կարևոր փոփոխություններին և արդեն թողարկված թարմացումներին։',seeNews:'Տեսնել թարմացումները',heroNote:'Միայն SpaceSV-ի թարմացումների հրապարակային տեղեկություն',trustOne:'Թարմացման ծրագրեր',trustTwo:'Նոր գործառույթներ',trustThree:'Թողարկումների պատմություն',newsEyebrow:'ԹԱՐՄԱՑՈՒՄՆԵՐ ԵՎ ՀԱՅՏԱՐԱՐՈՒԹՅՈՒՆՆԵՐ',latest:'Վերջին թարմացումները',sectionCopy:'SpaceSV-ի բոլոր հրապարակային նորությունները՝ ըստ ամսաթվի։',posts:'հրապարակում',loading:'Բեռնվում են նորությունները…',loadingCopy:'SpaceSV-ի հրապարակային հայտարարությունները կհայտնվեն այստեղ։',empty:'Դեռ հրապարակված նորություններ չկան',emptyCopy:'SpaceSV-ի հայտարարությունները կհայտնվեն այստեղ հրապարակումից հետո։',planned:'Նախատեսվում է',released:'Թողարկված է',footer:'SpaceSV-ի թարմացումների մասին տեղեկություն',config:'Կայքը գրեթե պատրաստ է․ նախ պետք է միացնել առանձին Firebase նախագիծը։',loadError:'Չհաջողվեց բեռնել նորությունները',loadErrorCopy:'Ստուգիր Firebase-ի կարգավորումները և հասանելիության կանոնները։'},
  en:{navNews:'News',eyebrow:'SPACE SIGNAL · OFFICIAL UPDATES',kicker:'SPACESV NEWS CENTER',heroTitle:'Discover what is next for <span>SpaceSV</span>.',heroCopy:'Follow upcoming features, important changes, and updates already released for the SpaceSV app.',seeNews:'Explore updates',heroNote:'Public information about SpaceSV updates only',trustOne:'Update plans',trustTwo:'New features',trustThree:'Release history',newsEyebrow:'UPDATES AND ANNOUNCEMENTS',latest:'Latest updates',sectionCopy:'Public SpaceSV news, arranged from newest to oldest.',posts:'posts',loading:'Loading news…',loadingCopy:'Public SpaceSV announcements will appear here.',empty:'No published news yet',emptyCopy:'SpaceSV announcements will appear here after publication.',planned:'Planned',released:'Released',footer:'Information about SpaceSV updates',config:'The site is nearly ready: connect a separate Firebase project first.',loadError:'Could not load news',loadErrorCopy:'Check the Firebase connection and access rules.'}

  zh:{navNews:'新闻',eyebrow:'SPACE SIGNAL · 官方更新',kicker:'SPACESV 新闻中心',heroTitle:'探索 <span>SpaceSV</span> 的下一步。',heroCopy:'关注 SpaceSV 应用的未来功能、重要变化和已发布更新。',seeNews:'查看更新',heroNote:'仅提供 SpaceSV 更新的公开信息',trustOne:'更新计划',trustTwo:'新功能',trustThree:'版本历史',newsEyebrow:'更新与公告',latest:'最新更新',sectionCopy:'按时间顺序排列的 SpaceSV 公开新闻。',posts:'篇文章',loading:'正在加载新闻…',loadingCopy:'SpaceSV 的公开公告将在这里显示。',empty:'暂时没有已发布的新闻',emptyCopy:'发布后，SpaceSV 公告将在这里显示。',planned:'计划中',released:'已发布',footer:'SpaceSV 更新信息',config:'请先连接独立的 Firebase 项目。',loadError:'无法加载新闻',loadErrorCopy:'请检查 Firebase 连接和访问规则。'},
  ja:{navNews:'ニュース',eyebrow:'SPACE SIGNAL · 公式アップデート',kicker:'SPACESV ニュースセンター',heroTitle:'<span>SpaceSV</span> の次の展開をチェック。',heroCopy:'SpaceSV アプリの今後の機能、重要な変更、公開済みアップデートを確認できます。',seeNews:'更新を見る',heroNote:'SpaceSV の更新に関する公開情報のみ',trustOne:'更新計画',trustTwo:'新機能',trustThree:'リリース履歴',newsEyebrow:'更新とお知らせ',latest:'最新の更新',sectionCopy:'SpaceSV の公開ニュースを新しい順に掲載します。',posts:'件',loading:'ニュースを読み込み中…',loadingCopy:'SpaceSV の公開情報がここに表示されます。',empty:'公開されたニュースはまだありません',emptyCopy:'公開後、SpaceSV のお知らせがここに表示されます。',planned:'予定',released:'公開済み',footer:'SpaceSV の更新情報',config:'専用 Firebase プロジェクトを接続してください。',loadError:'ニュースを読み込めませんでした',loadErrorCopy:'Firebase 接続とアクセスルールを確認してください。'},
  kk:{navNews:'Жаңалықтар',eyebrow:'SPACE SIGNAL · РЕСМИ ЖАҢАРТУЛАР',kicker:'SPACESV ЖАҢАЛЫҚТАР ОРТАЛЫҒЫ',heroTitle:'<span>SpaceSV</span> жаңалықтарын бақылаңыз.',heroCopy:'SpaceSV қолданбасының болашақ мүмкіндіктері, маңызды өзгерістері және шыққан жаңартулары туралы біліңіз.',seeNews:'Жаңартуларды көру',heroNote:'Тек SpaceSV жаңартулары туралы ашық ақпарат',trustOne:'Жаңарту жоспарлары',trustTwo:'Жаңа мүмкіндіктер',trustThree:'Шығарылым тарихы',newsEyebrow:'ЖАҢАРТУЛАР МЕН ХАБАРЛАНДЫРУЛАР',latest:'Соңғы жаңартулар',sectionCopy:'SpaceSV жаңалықтары хронологиялық ретпен берілген.',posts:'жазба',loading:'Жаңалықтар жүктелуде…',loadingCopy:'SpaceSV хабарландырулары осында көрсетіледі.',empty:'Әзірге жарияланған жаңалық жоқ',emptyCopy:'Жарияланған хабарландырулар осында көрсетіледі.',planned:'Жоспарда',released:'Шығарылды',footer:'SpaceSV жаңартулары туралы ақпарат',config:'Алдымен Firebase жобасын қосыңыз.',loadError:'Жаңалықтарды жүктеу мүмкін болмады',loadErrorCopy:'Firebase байланысы мен қолжетімділік ережелерін тексеріңіз.'},
  ky:{navNews:'Жаңылыктар',eyebrow:'SPACE SIGNAL · РАСМИЙ ЖАҢЫРТУУЛАР',kicker:'SPACESV ЖАҢЫЛЫКТАР БОРБОРУ',heroTitle:'<span>SpaceSV</span> жаңылыктарын билип туруңуз.',heroCopy:'SpaceSV колдонмосунун келечектеги мүмкүнчүлүктөрү, маанилүү өзгөрүүлөрү жана чыккан жаңыртуулары тууралуу маалымат алыңыз.',seeNews:'Жаңыртууларды көрүү',heroNote:'SpaceSV жаңыртуулары тууралуу ачык маалымат гана',trustOne:'Жаңыртуу пландары',trustTwo:'Жаңы мүмкүнчүлүктөр',trustThree:'Чыгарылыш тарыхы',newsEyebrow:'ЖАҢЫРТУУЛАР ЖАНА БИЛДИРҮҮЛӨР',latest:'Акыркы жаңыртуулар',sectionCopy:'SpaceSV жаңылыктары убактысы боюнча иреттелген.',posts:'жазма',loading:'Жаңылыктар жүктөлүүдө…',loadingCopy:'SpaceSV билдирүүлөрү бул жерде көрсөтүлөт.',empty:'Азырынча жарыяланган жаңылык жок',emptyCopy:'Жарыялангандан кийин билдирүүлөр бул жерде көрүнөт.',planned:'Планда',released:'Чыкты',footer:'SpaceSV жаңыртуулары жөнүндө маалымат',config:'Адегенде Firebase долбоорун туташтырыңыз.',loadError:'Жаңылыктар жүктөлгөн жок',loadErrorCopy:'Firebase байланышын жана уруксат эрежелерин текшериңиз.'},
  id:{navNews:'Berita',eyebrow:'SPACE SIGNAL · PEMBARUAN RESMI',kicker:'PUSAT BERITA SPACESV',heroTitle:'Ikuti perkembangan <span>SpaceSV</span>.',heroCopy:'Ikuti fitur mendatang, perubahan penting, dan pembaruan SpaceSV yang telah dirilis.',seeNews:'Lihat pembaruan',heroNote:'Hanya informasi publik tentang pembaruan SpaceSV',trustOne:'Rencana pembaruan',trustTwo:'Fitur baru',trustThree:'Riwayat rilis',newsEyebrow:'PEMBARUAN DAN PENGUMUMAN',latest:'Pembaruan terbaru',sectionCopy:'Berita publik SpaceSV, diurutkan dari yang terbaru.',posts:'kiriman',loading:'Memuat berita…',loadingCopy:'Pengumuman publik SpaceSV akan tampil di sini.',empty:'Belum ada berita yang diterbitkan',emptyCopy:'Pengumuman SpaceSV akan tampil di sini setelah diterbitkan.',planned:'Direncanakan',released:'Dirilis',footer:'Informasi pembaruan SpaceSV',config:'Hubungkan proyek Firebase terlebih dahulu.',loadError:'Berita tidak dapat dimuat',loadErrorCopy:'Periksa koneksi Firebase dan aturan akses.'},
  hi:{navNews:'समाचार',eyebrow:'SPACE SIGNAL · आधिकारिक अपडेट',kicker:'SPACESV समाचार केंद्र',heroTitle:'<span>SpaceSV</span> की अगली प्रगति जानें।',heroCopy:'SpaceSV ऐप की आने वाली सुविधाओं, महत्वपूर्ण बदलावों और जारी किए गए अपडेट की जानकारी पाएं।',seeNews:'अपडेट देखें',heroNote:'केवल SpaceSV अपडेट की सार्वजनिक जानकारी',trustOne:'अपडेट योजनाएं',trustTwo:'नई सुविधाएं',trustThree:'रिलीज़ इतिहास',newsEyebrow:'अपडेट और घोषणाएं',latest:'नवीनतम अपडेट',sectionCopy:'SpaceSV की सार्वजनिक खबरें, नई से पुरानी के क्रम में।',posts:'पोस्ट',loading:'समाचार लोड हो रहे हैं…',loadingCopy:'SpaceSV की सार्वजनिक घोषणाएं यहां दिखाई देंगी।',empty:'अभी कोई समाचार प्रकाशित नहीं हुआ',emptyCopy:'प्रकाशित होने के बाद घोषणाएं यहां दिखाई देंगी।',planned:'नियोजित',released:'जारी',footer:'SpaceSV अपडेट की जानकारी',config:'पहले अलग Firebase प्रोजेक्ट जोड़ें।',loadError:'समाचार लोड नहीं हो सके',loadErrorCopy:'Firebase कनेक्शन और एक्सेस नियम जांचें।'},
  sw:{navNews:'Habari',eyebrow:'SPACE SIGNAL · TAARIFA RASMI',kicker:'KITUO CHA HABARI CHA SPACESV',heroTitle:'Fuatilia hatua zinazofuata za <span>SpaceSV</span>.',heroCopy:'Pata habari kuhusu vipengele vijavyo, mabadiliko muhimu na masasisho yaliyotolewa ya programu ya SpaceSV.',seeNews:'Tazama masasisho',heroNote:'Taarifa za umma kuhusu masasisho ya SpaceSV pekee',trustOne:'Mipango ya masasisho',trustTwo:'Vipengele vipya',trustThree:'Historia ya matoleo',newsEyebrow:'MASASISHO NA MATANGAZO',latest:'Masasisho ya hivi karibuni',sectionCopy:'Habari za umma za SpaceSV, kuanzia mpya zaidi.',posts:'machapisho',loading:'Inapakia habari…',loadingCopy:'Matangazo ya umma ya SpaceSV yataonekana hapa.',empty:'Bado hakuna habari zilizochapishwa',emptyCopy:'Matangazo ya SpaceSV yataonekana hapa baada ya kuchapishwa.',planned:'Imepangwa',released:'Imetolewa',footer:'Taarifa kuhusu masasisho ya SpaceSV',config:'Unganisha kwanza mradi wa Firebase.',loadError:'Imeshindwa kupakia habari',loadErrorCopy:'Angalia muunganisho wa Firebase na sheria za ufikiaji.'}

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
