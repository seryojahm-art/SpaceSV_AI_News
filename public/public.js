import { firebaseConfig, firebaseConfigured } from './firebase-config.js';
import { initializeApp } from 'https://www.gstatic.com/firebasejs/10.12.2/firebase-app.js';

const words = {
  ru:{navNews:'Новости',eyebrow:'SPACE SIGNAL · ОФИЦИАЛЬНЫЕ ОБНОВЛЕНИЯ',kicker:'НОВОСТНОЙ ЦЕНТР SPACESV',heroTitle:'Новые возможности <span>SpaceSV</span> — в одном сигнале.',heroCopy:'Следи за будущими функциями, важными изменениями и уже выпущенными обновлениями приложения SpaceSV.',seeNews:'Смотреть обновления',heroNote:'Только публичная информация об обновлениях SpaceSV',trustOne:'Планы обновлений',trustTwo:'Новые функции',trustThree:'История выпусков',newsEyebrow:'ОБНОВЛЕНИЯ И ОБЪЯВЛЕНИЯ',latest:'Последние обновления',sectionCopy:'Все публичные новости SpaceSV — в хронологическом порядке.',posts:'публикаций',loading:'Загружаем новости…',loadingCopy:'Публичные объявления SpaceSV появятся здесь.',empty:'Пока нет опубликованных новостей',emptyCopy:'Новые объявления SpaceSV появятся здесь после публикации.',planned:'Планируется',released:'Выпущено',footer:'Информация об обновлениях SpaceSV',config:'Сайт почти готов: сначала нужно подключить отдельный проект Firebase.',loadError:'Не удалось загрузить новости',loadErrorCopy:'Проверь подключение Firebase и правила доступа.'},
  hy:{navNews:'Նորություններ',eyebrow:'SPACE SIGNAL · ՊԱՇՏՈՆԱԿԱՆ ԹԱՐՄԱՑՈՒՄՆԵՐ',kicker:'SPACESV ՆՈՐՈՒԹՅՈՒՆՆԵՐԻ ԿԵՆՏՐՈՆ',heroTitle:'SpaceSV-ի նոր հնարավորությունները՝ <span>մեկ ազդանշանի ներքո</span>.',heroCopy:'Հետևիր SpaceSV հավելվածի ապագա գործառույթներին, կարևոր փոփոխություններին և արդեն թողարկված թարմացումներին։',seeNews:'Տեսնել թարմացումները',heroNote:'Միայն SpaceSV-ի թարմացումների հրապարակային տեղեկություն',trustOne:'Թարմացման ծրագրեր',trustTwo:'Նոր գործառույթներ',trustThree:'Թողարկումների պատմություն',newsEyebrow:'ԹԱՐՄԱՑՈՒՄՆԵՐ ԵՎ ՀԱՅՏԱՐԱՐՈՒԹՅՈՒՆՆԵՐ',latest:'Վերջին թարմացումները',sectionCopy:'SpaceSV-ի բոլոր հրապարակային նորությունները՝ ըստ ամսաթվի։',posts:'հրապարակում',loading:'Բեռնվում են նորությունները…',loadingCopy:'SpaceSV-ի հրապարակային հայտարարությունները կհայտնվեն այստեղ։',empty:'Դեռ հրապարակված նորություններ չկան',emptyCopy:'SpaceSV-ի հայտարարությունները կհայտնվեն այստեղ հրապարակումից հետո։',planned:'Նախատեսվում է',released:'Թողարկված է',footer:'SpaceSV-ի թարմացումների մասին տեղեկություն',config:'Կայքը գրեթե պատրաստ է․ նախ պետք է միացնել առանձին Firebase նախագիծը։',loadError:'Չհաջողվեց բեռնել նորությունները',loadErrorCopy:'Ստուգիր Firebase-ի կարգավորումները և հասանելիության կանոնները։'},
  en:{navNews:'News',eyebrow:'SPACE SIGNAL · OFFICIAL UPDATES',kicker:'SPACESV NEWS CENTER',heroTitle:'Discover what is next for <span>SpaceSV</span>.',heroCopy:'Follow upcoming features, important changes, and updates already released for the SpaceSV app.',seeNews:'Explore updates',heroNote:'Public information about SpaceSV updates only',trustOne:'Update plans',trustTwo:'New features',trustThree:'Release history',newsEyebrow:'UPDATES AND ANNOUNCEMENTS',latest:'Latest updates',sectionCopy:'Public SpaceSV news, arranged from newest to oldest.',posts:'posts',loading:'Loading news…',loadingCopy:'Public SpaceSV announcements will appear here.',empty:'No published news yet',emptyCopy:'SpaceSV announcements will appear here after publication.',planned:'Planned',released:'Released',footer:'Information about SpaceSV updates',config:'The site is nearly ready: connect a separate Firebase project first.',loadError:'Could not load news',loadErrorCopy:'Check the Firebase connection and access rules.'},
  zh:{navNews:'新闻',eyebrow:'SPACE SIGNAL · 官方更新',kicker:'SPACESV 新闻中心',heroTitle:'探索 <span>SpaceSV</span> 的下一步。',heroCopy:'关注 SpaceSV 应用的未来功能、重要变化和已发布更新。',seeNews:'查看更新',heroNote:'仅提供 SpaceSV 更新的公开信息',trustOne:'更新计划',trustTwo:'新功能',trustThree:'版本历史',newsEyebrow:'更新与公告',latest:'最新更新',sectionCopy:'按时间顺序排列的 SpaceSV 公开新闻。',posts:'篇文章',loading:'正在加载新闻…',loadingCopy:'SpaceSV 的公开公告将在这里显示。',empty:'暂时没有已发布的新闻',emptyCopy:'发布后，SpaceSV 公告将在这里显示。',planned:'计划中',released:'已发布',footer:'SpaceSV 更新信息',config:'请先连接独立的 Firebase 项目。',loadError:'无法加载新闻',loadErrorCopy:'请检查 Firebase 连接和访问规则。'},
  ja:{navNews:'ニュース',eyebrow:'SPACE SIGNAL · 公式アップデート',kicker:'SPACESV ニュースセンター',heroTitle:'<span>SpaceSV</span> の次の展開をチェック。',heroCopy:'SpaceSV アプリの今後の機能、重要な変更、公開済みアップデートを確認できます。',seeNews:'更新を見る',heroNote:'SpaceSV の更新に関する公開情報のみ',trustOne:'更新計画',trustTwo:'新機能',trustThree:'リリース履歴',newsEyebrow:'更新とお知らせ',latest:'最新の更新',sectionCopy:'SpaceSV の公開ニュースを新しい順に掲載します。',posts:'件',loading:'ニュースを読み込み中…',loadingCopy:'SpaceSV の公開情報がここに表示されます。',empty:'公開されたニュースはまだありません',emptyCopy:'公開後、SpaceSV のお知らせがここに表示されます。',planned:'予定',released:'公開済み',footer:'SpaceSV の更新情報',config:'専用 Firebase プロジェクトを接続してください。',loadError:'ニュースを読み込めませんでした',loadErrorCopy:'Firebase 接続とアクセスルールを確認してください。'},
  kk:{navNews:'Жаңалықтар',eyebrow:'SPACE SIGNAL · РЕСМИ ЖАҢАРТУЛАР',kicker:'SPACESV ЖАҢАЛЫҚТАР ОРТАЛЫҒЫ',heroTitle:'<span>SpaceSV</span> жаңалықтарын бақылаңыз.',heroCopy:'SpaceSV қолданбасының болашақ мүмкіндіктері, маңызды өзгерістері және шыққан жаңартулары туралы біліңіз.',seeNews:'Жаңартуларды көру',heroNote:'Тек SpaceSV жаңартулары туралы ашық ақпарат',trustOne:'Жаңарту жоспарлары',trustTwo:'Жаңа мүмкіндіктер',trustThree:'Шығарылым тарихы',newsEyebrow:'ЖАҢАРТУЛАР МЕН ХАБАРЛАНДЫРУЛАР',latest:'Соңғы жаңартулар',sectionCopy:'SpaceSV жаңалықтары хронологиялық ретпен берілген.',posts:'жазба',loading:'Жаңалықтар жүктелуде…',loadingCopy:'SpaceSV хабарландырулары осында көрсетіледі.',empty:'Әзірге жарияланған жаңалық жоқ',emptyCopy:'Жарияланған хабарландырулар осында көрсетіледі.',planned:'Жоспарда',released:'Шығарылды',footer:'SpaceSV жаңартулары туралы ақпарат',config:'Алдымен Firebase жобасын қосыңыз.',loadError:'Жаңалықтарды жүктеу мүмкін болмады',loadErrorCopy:'Firebase байланысы мен қолжетімділік ережелерін тексеріңіз.'},
  ky:{navNews:'Жаңылыктар',eyebrow:'SPACE SIGNAL · РАСМИЙ ЖАҢЫРТУУЛАР',kicker:'SPACESV ЖАҢЫЛЫКТАР БОРБОРУ',heroTitle:'<span>SpaceSV</span> жаңылыктарын билип туруңуз.',heroCopy:'SpaceSV колдонмосунун келечектеги мүмкүнчүлүктөрү, маанилүү өзгөрүүлөрү жана чыккан жаңыртуулары тууралуу маалымат алыңыз.',seeNews:'Жаңыртууларды көрүү',heroNote:'SpaceSV жаңыртуулары тууралуу ачык маалымат гана',trustOne:'Жаңыртуу пландары',trustTwo:'Жаңы мүмкүнчүлүктөр',trustThree:'Чыгарылыш тарыхы',newsEyebrow:'ЖАҢЫРТУУЛАР ЖАНА БИЛДИРҮҮЛӨР',latest:'Акыркы жаңыртуулар',sectionCopy:'SpaceSV жаңылыктары убактысы боюнча иреттелген.',posts:'жазма',loading:'Жаңылыктар жүктөлүүдө…',loadingCopy:'SpaceSV билдирүүлөрү бул жерде көрсөтүлөт.',empty:'Азырынча жарыяланган жаңылык жок',emptyCopy:'Жарыялангандан кийин билдирүүлөр бул жерде көрүнөт.',planned:'Планда',released:'Чыкты',footer:'SpaceSV жаңыртуулары жөнүндө маалымат',config:'Адегенде Firebase долбоорун туташтырыңыз.',loadError:'Жаңылыктар жүктөлгөн жок',loadErrorCopy:'Firebase байланышын жана уруксат эрежелерин текшериңиз.'},
  id:{navNews:'Berita',eyebrow:'SPACE SIGNAL · PEMBARUAN RESMI',kicker:'PUSAT BERITA SPACESV',heroTitle:'Ikuti perkembangan <span>SpaceSV</span>.',heroCopy:'Ikuti fitur mendatang, perubahan penting, dan pembaruan SpaceSV yang telah dirilis.',seeNews:'Lihat pembaruan',heroNote:'Hanya informasi publik tentang pembaruan SpaceSV',trustOne:'Rencana pembaruan',trustTwo:'Fitur baru',trustThree:'Riwayat rilis',newsEyebrow:'PEMBARUAN DAN PENGUMUMAN',latest:'Pembaruan terbaru',sectionCopy:'Berita publik SpaceSV, diurutkan dari yang terbaru.',posts:'kiriman',loading:'Memuat berita…',loadingCopy:'Pengumuman publik SpaceSV akan tampil di sini.',empty:'Belum ada berita yang diterbitkan',emptyCopy:'Pengumuman SpaceSV akan tampil di sini setelah diterbitkan.',planned:'Direncanakan',released:'Dirilis',footer:'Informasi pembaruan SpaceSV',config:'Hubungkan proyek Firebase terlebih dahulu.',loadError:'Berita tidak dapat dimuat',loadErrorCopy:'Periksa koneksi Firebase dan aturan akses.'},
  hi:{navNews:'समाचार',eyebrow:'SPACE SIGNAL · आधिकारिक अपडेट',kicker:'SPACESV समाचार केंद्र',heroTitle:'<span>SpaceSV</span> की अगली प्रगति जानें।',heroCopy:'SpaceSV ऐप की आने वाली सुविधाओं, महत्वपूर्ण बदलावों और जारी किए गए अपडेट की जानकारी पाएं।',seeNews:'अपडेट देखें',heroNote:'केवल SpaceSV अपडेट की सार्वजनिक जानकारी',trustOne:'अपडेट योजनाएं',trustTwo:'नई सुविधाएं',trustThree:'रिलीज़ इतिहास',newsEyebrow:'अपडेट और घोषणाएं',latest:'नवीनतम अपडेट',sectionCopy:'SpaceSV की सार्वजनिक खबरें, नई से पुरानी के क्रम में।',posts:'पोस्ट',loading:'समाचार लोड हो रहे हैं…',loadingCopy:'SpaceSV की सार्वजनिक घोषणाएं यहां दिखाई देंगी।',empty:'अभी कोई समाचार प्रकाशित नहीं हुआ',emptyCopy:'प्रकाशित होने के बाद घोषणाएं यहां दिखाई देंगी।',planned:'नियोजित',released:'जारी',footer:'SpaceSV अपडेट की जानकारी',config:'पहले अलग Firebase प्रोजेक्ट जोड़ें।',loadError:'समाचार लोड नहीं हो सके',loadErrorCopy:'Firebase कनेक्शन और एक्सेस नियम जांचें।'},
  sw:{navNews:'Habari',eyebrow:'SPACE SIGNAL · TAARIFA RASMI',kicker:'KITUO CHA HABARI CHA SPACESV',heroTitle:'Fuatilia hatua zinazofuata za <span>SpaceSV</span>.',heroCopy:'Pata habari kuhusu vipengele vijavyo, mabadiliko muhimu na masasisho yaliyotolewa ya programu ya SpaceSV.',seeNews:'Tazama masasisho',heroNote:'Taarifa za umma kuhusu masasisho ya SpaceSV pekee',trustOne:'Mipango ya masasisho',trustTwo:'Vipengele vipya',trustThree:'Historia ya matoleo',newsEyebrow:'MASASISHO NA MATANGAZO',latest:'Masasisho ya hivi karibuni',sectionCopy:'Habari za umma za SpaceSV, kuanzia mpya zaidi.',posts:'machapisho',loading:'Inapakia habari…',loadingCopy:'Matangazo ya umma ya SpaceSV yataonekana hapa.',empty:'Bado hakuna habari zilizochapishwa',emptyCopy:'Matangazo ya SpaceSV yataonekana hapa baada ya kuchapishwa.',planned:'Imepangwa',released:'Imetolewa',footer:'Taarifa kuhusu masasisho ya SpaceSV',config:'Unganisha kwanza mradi wa Firebase.',loadError:'Imeshindwa kupakia habari',loadErrorCopy:'Angalia muunganisho wa Firebase na sheria za ufikiaji.'}

};


Object.assign(words.ru,{aboutEyebrow:'О ПРОЕКТЕ',aboutTitle:'SpaceSV — астрономия ближе',aboutText:'SpaceSV — независимый астрономический проект, посвящённый изучению космоса, наблюдениям за небесными объектами и доступному знакомству с астрономией. Здесь публикуются новости, изменения приложения и публичные планы развития.',aboutVisit:'Открыть SpaceSV',aboutMore:'Подробнее о проекте',aboutCaption:'Исследуй Вселенную вместе с SpaceSV'});
Object.assign(words.hy,{aboutEyebrow:'ՆԱԽԱԳԾԻ ՄԱՍԻՆ',aboutTitle:'SpaceSV — աստղագիտությունն ավելի մոտ',aboutText:'SpaceSV-ն անկախ աստղագիտական նախագիծ է՝ նվիրված տիեզերքի ուսումնասիրությանը, երկնային մարմինների դիտումներին և աստղագիտության հասանելի ներկայացմանը։ Այստեղ հրապարակվում են հավելվածի նորությունները, փոփոխությունները և զարգացման հանրային ծրագրերը։',aboutVisit:'Բացել SpaceSV-ը',aboutMore:'Ավելին նախագծի մասին',aboutCaption:'Բացահայտիր Տիեզերքը SpaceSV-ի հետ'});
Object.assign(words.en,{aboutEyebrow:'ABOUT THE PROJECT',aboutTitle:'SpaceSV — astronomy closer to everyone',aboutText:'SpaceSV is an independent astronomy project focused on exploring space, observing celestial objects, and making astronomy easier to discover. This page shares app news, changes, and public development plans.',aboutVisit:'Visit SpaceSV',aboutMore:'More about the project',aboutCaption:'Explore the Universe with SpaceSV'});
Object.assign(words.zh,{aboutEyebrow:'关于项目',aboutTitle:'SpaceSV — 让天文学更贴近每个人',aboutText:'SpaceSV 是一个独立的天文学项目，致力于探索太空、观测天体并让更多人轻松了解天文学。这里分享应用新闻、变化和公开开发计划。',aboutVisit:'访问 SpaceSV',aboutMore:'了解更多',aboutCaption:'与 SpaceSV 一起探索宇宙'});
Object.assign(words.ja,{aboutEyebrow:'プロジェクトについて',aboutTitle:'SpaceSV — 天文学をもっと身近に',aboutText:'SpaceSV は、宇宙の探究、天体観測、そして天文学を身近にすることを目指す独立したプロジェクトです。アプリのニュース、変更、公開開発計画を紹介します。',aboutVisit:'SpaceSV を開く',aboutMore:'プロジェクトの詳細',aboutCaption:'SpaceSV と宇宙を探検しよう'});
Object.assign(words.kk,{aboutEyebrow:'ЖОБА ТУРАЛЫ',aboutTitle:'SpaceSV — астрономия баршаға жақын',aboutText:'SpaceSV — ғарышты зерттеуге, аспан денелерін бақылауға және астрономияны көпшілікке түсінікті етуге арналған тәуелсіз жоба. Мұнда қолданба жаңалықтары, өзгерістер және ашық даму жоспарлары жарияланады.',aboutVisit:'SpaceSV ашу',aboutMore:'Жоба туралы толығырақ',aboutCaption:'SpaceSV-пен Ғаламды зерттеңіз'});
Object.assign(words.ky,{aboutEyebrow:'ДОЛБООР ЖӨНҮНДӨ',aboutTitle:'SpaceSV — астрономия ар бир адамга жакын',aboutText:'SpaceSV — космосту изилдөөгө, асман телолорун байкоого жана астрономияны жеткиликтүү кылууга арналган көз карандысыз долбоор. Бул жерде колдонмонун жаңылыктары, өзгөрүүлөрү жана ачык өнүгүү пландары жарыяланат.',aboutVisit:'SpaceSV ачуу',aboutMore:'Долбоор тууралуу көбүрөөк',aboutCaption:'SpaceSV менен Ааламды изилдеңиз'});
Object.assign(words.id,{aboutEyebrow:'TENTANG PROYEK',aboutTitle:'SpaceSV — astronomi lebih dekat',aboutText:'SpaceSV adalah proyek astronomi independen yang berfokus pada eksplorasi ruang angkasa, pengamatan benda langit, dan membuat astronomi lebih mudah dipelajari. Halaman ini memuat berita aplikasi, perubahan, dan rencana pengembangan publik.',aboutVisit:'Kunjungi SpaceSV',aboutMore:'Selengkapnya tentang proyek',aboutCaption:'Jelajahi Alam Semesta bersama SpaceSV'});
Object.assign(words.hi,{aboutEyebrow:'परियोजना के बारे में',aboutTitle:'SpaceSV — खगोल विज्ञान सबके करीब',aboutText:'SpaceSV एक स्वतंत्र खगोल विज्ञान परियोजना है, जिसका उद्देश्य अंतरिक्ष की खोज, खगोलीय पिंडों का अवलोकन और खगोल विज्ञान को अधिक सुलभ बनाना है। यहां ऐप की खबरें, बदलाव और सार्वजनिक विकास योजनाएं साझा की जाती हैं।',aboutVisit:'SpaceSV खोलें',aboutMore:'परियोजना के बारे में और जानें',aboutCaption:'SpaceSV के साथ ब्रह्मांड का अन्वेषण करें'});
Object.assign(words.sw,{aboutEyebrow:'KUHUSU MRADI',aboutTitle:'SpaceSV — elimu ya anga karibu zaidi',aboutText:'SpaceSV ni mradi huru wa elimu ya anga unaolenga kuchunguza nafasi, kutazama vitu vya angani na kufanya elimu ya astronomia ipatikane kwa urahisi. Hapa tunashiriki habari za programu, mabadiliko na mipango ya maendeleo iliyo wazi.',aboutVisit:'Tembelea SpaceSV',aboutMore:'Zaidi kuhusu mradi',aboutCaption:'Chunguza Ulimwengu pamoja na SpaceSV'});


const filterWords = {
ru:{searchPlaceholder:'Поиск по новостям…',filterAll:'Все типы',filterPlanned:'Планы',filterReleased:'Выпущено',sortNewest:'Сначала новые',sortOldest:'Сначала старые',filterReset:'Сбросить',noResults:'Ничего не найдено',noResultsCopy:'Измени запрос или фильтр и попробуй ещё раз.',networkTitle:'Сайты SpaceSV',networkCopy:'Официальные страницы и версии проекта в одном месте.',networkLinks:'сайта',networkMain:'Основной сайт',networkBrowser:'Браузерная версия',networkLovable:'Дополнительная версия',networkNews:'Новостной центр'},
hy:{searchPlaceholder:'Որոնել նորություններ…',filterAll:'Բոլոր տեսակները',filterPlanned:'Ծրագրեր',filterReleased:'Թողարկված',sortNewest:'Նորերը սկզբում',sortOldest:'Հները սկզբում',filterReset:'Մաքրել',noResults:'Ոչինչ չի գտնվել',noResultsCopy:'Փոխիր որոնումը կամ ֆիլտրը և փորձիր կրկին։',networkTitle:'SpaceSV կայքեր',networkCopy:'Նախագծի պաշտոնական էջերն ու տարբերակները մեկ տեղում։',networkLinks:'կայք',networkMain:'Հիմնական կայք',networkBrowser:'Բրաուզերային տարբերակ',networkLovable:'Լրացուցիչ տարբերակ',networkNews:'Նորությունների կենտրոն'},
en:{searchPlaceholder:'Search news…',filterAll:'All types',filterPlanned:'Planned',filterReleased:'Released',sortNewest:'Newest first',sortOldest:'Oldest first',filterReset:'Reset',noResults:'No matches found',noResultsCopy:'Change your search or filter and try again.',networkTitle:'SpaceSV websites',networkCopy:'Official project pages and versions in one place.',networkLinks:'sites',networkMain:'Main website',networkBrowser:'Browser version',networkLovable:'Additional version',networkNews:'News center'},
zh:{searchPlaceholder:'搜索新闻…',filterAll:'所有类型',filterPlanned:'计划中',filterReleased:'已发布',sortNewest:'最新优先',sortOldest:'最早优先',filterReset:'重置',noResults:'没有找到结果',noResultsCopy:'请更改搜索内容或筛选条件。',networkTitle:'SpaceSV 网站',networkCopy:'在这里查看项目的官方页面和版本。',networkLinks:'个网站',networkMain:'主网站',networkBrowser:'浏览器版本',networkLovable:'备用版本',networkNews:'新闻中心'},
ja:{searchPlaceholder:'ニュースを検索…',filterAll:'すべて',filterPlanned:'予定',filterReleased:'公開済み',sortNewest:'新しい順',sortOldest:'古い順',filterReset:'リセット',noResults:'一致する項目はありません',noResultsCopy:'検索語またはフィルターを変更してください。',networkTitle:'SpaceSV のサイト',networkCopy:'プロジェクトの公式ページと各バージョン。',networkLinks:'サイト',networkMain:'メインサイト',networkBrowser:'ブラウザー版',networkLovable:'追加バージョン',networkNews:'ニュースセンター'},
kk:{searchPlaceholder:'Жаңалықтардан іздеу…',filterAll:'Барлық түрі',filterPlanned:'Жоспарлар',filterReleased:'Шығарылды',sortNewest:'Жаңасы алдымен',sortOldest:'Ескісі алдымен',filterReset:'Тазарту',noResults:'Нәтиже табылмады',noResultsCopy:'Іздеуді немесе сүзгіні өзгертіңіз.',networkTitle:'SpaceSV сайттары',networkCopy:'Жобаның ресми беттері мен нұсқалары бір жерде.',networkLinks:'сайт',networkMain:'Негізгі сайт',networkBrowser:'Браузер нұсқасы',networkLovable:'Қосымша нұсқа',networkNews:'Жаңалықтар орталығы'},
ky:{searchPlaceholder:'Жаңылыктардан издөө…',filterAll:'Бардык түрү',filterPlanned:'Пландар',filterReleased:'Чыкты',sortNewest:'Жаңылары биринчи',sortOldest:'Эскилери биринчи',filterReset:'Тазалоо',noResults:'Эч нерсе табылган жок',noResultsCopy:'Издөөнү же чыпканы өзгөртүңүз.',networkTitle:'SpaceSV сайттары',networkCopy:'Долбоордун расмий барактары жана версиялары бир жерде.',networkLinks:'сайт',networkMain:'Негизги сайт',networkBrowser:'Браузер версиясы',networkLovable:'Кошумча версия',networkNews:'Жаңылыктар борбору'},
id:{searchPlaceholder:'Cari berita…',filterAll:'Semua jenis',filterPlanned:'Direncanakan',filterReleased:'Dirilis',sortNewest:'Terbaru dahulu',sortOldest:'Terlama dahulu',filterReset:'Atur ulang',noResults:'Tidak ada hasil',noResultsCopy:'Ubah pencarian atau filter lalu coba lagi.',networkTitle:'Situs SpaceSV',networkCopy:'Halaman dan versi resmi proyek di satu tempat.',networkLinks:'situs',networkMain:'Situs utama',networkBrowser:'Versi browser',networkLovable:'Versi tambahan',networkNews:'Pusat berita'},
hi:{searchPlaceholder:'समाचार खोजें…',filterAll:'सभी प्रकार',filterPlanned:'योजनाबद्ध',filterReleased:'जारी',sortNewest:'नए पहले',sortOldest:'पुराने पहले',filterReset:'रीसेट',noResults:'कोई परिणाम नहीं',noResultsCopy:'खोज या फ़िल्टर बदलकर फिर प्रयास करें।',networkTitle:'SpaceSV वेबसाइटें',networkCopy:'परियोजना के आधिकारिक पेज और संस्करण एक जगह।',networkLinks:'साइटें',networkMain:'मुख्य वेबसाइट',networkBrowser:'ब्राउज़र संस्करण',networkLovable:'अतिरिक्त संस्करण',networkNews:'समाचार केंद्र'},
sw:{searchPlaceholder:'Tafuta habari…',filterAll:'Aina zote',filterPlanned:'Imepangwa',filterReleased:'Imetolewa',sortNewest:'Mpya kwanza',sortOldest:'Za zamani kwanza',filterReset:'Weka upya',noResults:'Hakuna matokeo',noResultsCopy:'Badilisha utafutaji au kichujio ujaribu tena.',networkTitle:'Tovuti za SpaceSV',networkCopy:'Kurasa rasmi na matoleo ya mradi sehemu moja.',networkLinks:'tovuti',networkMain:'Tovuti kuu',networkBrowser:'Toleo la kivinjari',networkLovable:'Toleo la ziada',networkNews:'Kituo cha habari'}
};
for (const [locale, values] of Object.entries(filterWords)) Object.assign(words[locale], values);

let savedLanguage = 'ru';
try { savedLanguage = localStorage.getItem('ssv_news_lang') || 'ru'; } catch {}
let language = ['ru','hy','en','zh','ja','kk','ky','id','hi','sw'].includes(savedLanguage) ? savedLanguage : 'ru';
const langSelect = document.getElementById('languageSelect');
const grid = document.getElementById('newsGrid');
const searchInput = document.getElementById('newsSearch');
const kindFilter = document.getElementById('newsKindFilter');
const sortFilter = document.getElementById('newsSortFilter');
const resetFilter = document.getElementById('newsReset');
let lastNews = [];

function setLanguage(next) {
  language = words[next] ? next : 'ru';
  try { localStorage.setItem('ssv_news_lang', language); } catch {}
  document.documentElement.lang = language;
  if (langSelect) langSelect.value = language;
  document.querySelectorAll('[data-i18n]').forEach(el => {
    const key = el.dataset.i18n;
    if (words[language][key]) el.innerHTML = words[language][key];
  });
  document.querySelectorAll('[data-i18n-placeholder]').forEach(el => {
    const key = el.dataset.i18nPlaceholder;
    if (words[language][key]) el.setAttribute('placeholder', words[language][key]);
  });
  window.dispatchEvent(new CustomEvent('spacesv:languagechange', { detail: { language } }));
  applyFilters();
}
langSelect?.addEventListener('change', event => setLanguage(event.target.value));

function dateValue(value) {
  const date = value?.toDate ? value.toDate() : new Date(value || 0);
  return Number.isNaN(date.getTime()) ? 0 : date.getTime();
}
function applyFilters() {
  const term = String(searchInput?.value || '').trim().toLocaleLowerCase();
  const kind = kindFilter?.value || 'all';
  const order = sortFilter?.value || 'newest';
  const filtered = lastNews.filter(item => {
    if (kind !== 'all' && (item.kind === 'released' ? 'released' : 'planned') !== kind) return false;
    if (!term) return true;
    const fields = ['title','summary','body','title_ru','title_en','title_hy','summary_ru','summary_en','summary_hy','body_ru','body_en','body_hy'];
    return fields.some(key => String(item[key] || '').toLocaleLowerCase().includes(term));
  });
  filtered.sort((a,b) => order === 'oldest' ? dateValue(a.publishedAt)-dateValue(b.publishedAt) : dateValue(b.publishedAt)-dateValue(a.publishedAt));
  render(filtered);
  const summary = document.getElementById('newsFilterSummary');
  if (summary) summary.textContent = filtered.length === lastNews.length ? '' : String(filtered.length) + ' / ' + String(lastNews.length);
}
searchInput?.addEventListener('input', applyFilters);
kindFilter?.addEventListener('change', applyFilters);
sortFilter?.addEventListener('change', applyFilters);
resetFilter?.addEventListener('click', () => {
  if (searchInput) searchInput.value = '';
  if (kindFilter) kindFilter.value = 'all';
  if (sortFilter) sortFilter.value = 'newest';
  applyFilters();
});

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
    const filtered = lastNews.length > 0 && (Boolean(searchInput?.value) || (kindFilter?.value && kindFilter.value !== 'all'));
    grid.innerHTML = filtered
      ? emptyCard(words[language].noResults || words[language].empty, words[language].noResultsCopy || words[language].emptyCopy)
      : emptyCard(words[language].empty, words[language].emptyCopy);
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
    applyFilters();
  } catch (error) {
    console.error(error);
    grid.innerHTML = emptyCard(words[language].loadError, words[language].loadErrorCopy);
  }
}

setLanguage(language);
load();
