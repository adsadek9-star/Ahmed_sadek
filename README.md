موقع أحمد صادق — الحزمة الجاهزة للرفع
آخر تحديث: 15 ديسمبر 2026

إيه ده؟
موقعك الشخصي، صفحة واحدة ثابتة (HTML + CSS + JS بس). مفيش build، مفيش npm، مفيش أي حاجة تتثبت. ترفع الملفات على GitHub Pages وخلاص.

إيه اللي في الفولدر ده؟
1. فولدر «الموقع» — كل ملفات الموقع. دي اللي ترفعها على GitHub.
2. فولدر «الهوية» — الشعار بكل صيغه (SVG + PNG + favicon + الأيقونات). مش محتاج ترفعه؛ هو نفسه اللي جوه assets، بس موجود لو حبيت تستخدمه في عرض أو بروفايل أو بوست.
3. ahmed-sadek-site.zip — نفس فولدر «الموقع» مضغوط، لو أسهل تنزّله كله مرة واحدة.
4. README.txt — الورقة دي.


مهم جدًا — التطبيق مش في نفس الريبو
تطبيق سِنّي عايش في ريبو تاني اسمه app، وبيشتغل على adsadek9-star.github.io/app.
الريبو اللي هتعمله هنا اسمه adsadek9-star.github.io، وده ريبو جديد لسه مش موجود، ومفيش بينه وبين ريبو app أي ملف مشترك.
الموقع بيرفع على المسار الرئيسي (/) والتطبيق على المسار (/app)، فمفيش أي ملف هنا بيغطي على ملف هناك، ومفيش service worker ولا manifest في الموقع ده.
بعد الرفع، افتح https://adsadek9-star.github.io/app وجرّب تدخل — لازم يفتح زي ما هو بالظبط.


خطوة ١ — اعمل ريبو جديد
- افتح github.com/adsadek9-star واضغط New repository.
- الاسم بالظبط: adsadek9-star.github.io
  (لازم كده بالحرف، هو اللي بيخلي الموقع يفتح على adsadek9-star.github.io)
- خليه Public.
- من غير README ولا .gitignore.
- Create repository.


خطوة ٢ — ارفع الملفات
على صفحة الريبو الفاضية: Add file ← Upload files، واسحب محتويات فولدر «الموقع» كلها مرة واحدة (الملفات الثلاثة + فولدر assets بكله). بعدها اضغط Commit changes.

لو بترفع ملف ملف، امشي بالترتيب ده (الترتيب نفسه مش شرط، بس ده الأسهل):

الملفات الأساسية (في جذر الريبو):
  index.html                    12 KB
  main.js                       13 KB
  styles.css                    16 KB

فولدر assets — ملفات الموقع:
  assets/apple-touch-icon.png           16 KB
  assets/favicon.ico                     8 KB
  assets/favicon.svg                     9 KB
  assets/icon-192.png                   17 KB
  assets/icon-512.png                   68 KB
  assets/mark-1024.png                  50 KB
  assets/mark-128.png                    3 KB
  assets/mark-256.png                    7 KB
  assets/mark-512.png                   26 KB
  assets/mark-data.js                    1 KB
  assets/mark-solid.svg                  8 KB
  assets/mark.svg                        8 KB
  assets/og.png                        133 KB

فولدر assets/fonts — الخطوط:
  assets/fonts/instrument-serif-italic-latin.woff2    22 KB
  assets/fonts/manrope-latin.woff2                  24 KB

فولدر assets/senny — صورة التطبيق:
  assets/senny/senny-phone.png         109 KB

فولدر assets/work — صور الشغل (18 صورة، 3 لكل مشروع):
  assets/work/car-ad-1.jpg              76 KB
  assets/work/car-ad-2.jpg              94 KB
  assets/work/car-ad-3.jpg              94 KB
  assets/work/dental-services-1.jpg     54 KB
  assets/work/dental-services-2.jpg     56 KB
  assets/work/dental-services-3.jpg     47 KB
  assets/work/fifa-posters-1.jpg       144 KB
  assets/work/fifa-posters-2.jpg       185 KB
  assets/work/fifa-posters-3.jpg       293 KB
  assets/work/fodcu-1.jpg               79 KB
  assets/work/fodcu-2.jpg              105 KB
  assets/work/fodcu-3.jpg               79 KB
  assets/work/skincare-1.jpg           103 KB
  assets/work/skincare-2.jpg            64 KB
  assets/work/skincare-3.jpg            94 KB
  assets/work/sports-poster-1.jpg      110 KB
  assets/work/sports-poster-2.jpg      401 KB
  assets/work/sports-poster-3.jpg      240 KB

الإجمالي: 37 ملف — 2.8 ميجا


خطوة ٣ — شغّل GitHub Pages
- Settings ← Pages.
- تحت Build and deployment: Source = Deploy from a branch.
- Branch = main، والفولدر = / (root). اضغط Save.
- استنى من دقيقة لدقيقتين، وافتح: https://adsadek9-star.github.io
- وبعده افتح التطبيق واتأكد إنه زي ما هو: https://adsadek9-star.github.io/app


خطوة ٤ — لو حصلت مشكلة
- صفحة بيضا أو من غير صور: اتأكد إن فولدر assets مرفوع بنفس الاسم بالحروف الصغيرة، وجواه fonts و work و senny.
- اسم الريبو غلط = الموقع مش هيطلع على adsadek9-star.github.io. غيّر الاسم من Settings ← General ← Rename.
- في Settings ← Pages بيظهر لك "Your site is live at ..." لما يبقى شغال، وأي خطأ بيظهر هناك.


إزاي تعدّل بعدين؟
- الكلام كله في index.html. افتحه على GitHub، اضغط على علامة القلم، عدّل، واعمل Commit.
- الألوان في أول styles.css: --ground (الخلفية) و --card (الكروت) و --ink (النص) و --accent (اللون الوردي).
- صور الشغل في assets/work. بدّل أي صورة بواحدة جديدة بنفس الاسم ونفس الامتداد، وهتظهر على طول.
- الشعار نفسه في assets/mark-data.js (الشبكة اللي بيتبني منها)، ونسخته الثابتة assets/mark.svg.


حاجات محتاجة مراجعة منك — اقراها
- الأرقام: «150+ طالب» و«3,000 سؤال» و«1,301 صيدلية». كلهم من كلامك وشغلك، بس لو اتغيروا عدّلهم في index.html.
- لينكد إن مش موجود في الموقع: اللينك اللي على Linktree مش بيوصل لصفحتك، فسبناه بره زي ما اتفقنا. لو معاك اللينك الصح، زوّده في قسم التواصل.
- صورة سِنّي: سكرين شوت حقيقي من صفحة التطبيق، متاخد يوم 15 ديسمبر 2026.
- صور الشغل: 6 مشاريع و3 صور لكل واحد، نزّلناها من مشاريعك على Behance.
- الكلام مكتوب بصوتك من أول نسخة. أي جملة مش حاسس إنها كلامك، غيّرها.


مهم
مفيش أي حاجة اترفعت على GitHub من عندنا. كل الرفع والنشر بإيدك.
