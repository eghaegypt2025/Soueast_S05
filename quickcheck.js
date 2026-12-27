/* ============================================================
   الفحص الدوري السريع — شرح عملي لكل بند
   ملف إضافي مستقل: لا يعدّل ولا يحذف أي جزء من الكود الأصلي.
   يضيف: زر «كيف أفحص؟» على كل بند + لوحة تفصيل بخطوات وصورة
   توضيحية وعلامات خطر وما يجب إضافته والأخطاء الشائعة.
   ============================================================ */
(function () {
  'use strict';

  /* ---------- 0) تهيئة المعاينة فقط (لا تعمل على الموقع الحيّ) ---------- */
  var IS_LOCAL = /^(localhost|127\.0\.0\.1|\[::1\])$/.test(location.hostname) || location.protocol === 'file:';
  if (IS_LOCAL && !localStorage.getItem('soueast_s05_care_state_v2')) {
    try {
      localStorage.setItem('soueast_s05_care_state_v2', JSON.stringify({
        currentKm: 4200,
        initialDate: new Date().toISOString().slice(0, 10),
        baselineDate: new Date().toISOString().slice(0, 10),
        baselineKm: 1000,
        setupDone: true,
        lastOdoUpdateDate: new Date().toISOString().slice(0, 10),
        agencyServices: [],
        fuelLogs: [],
        notes: [],
        checklist: {}
      }));
    } catch (e) { /* ignore */ }
  }

  /* ---------- 1) المحتوى ---------- */
  var NOTE_GENERAL = 'الأرقام المذكورة هنا قيم عامة للتذكير. القيمة النهائية لسيارتك من ملصق باب السائق أو دليل المالك — راجع دليل السيارة.';

  var QC = {
    chk_oil: {
      title: 'فحص مستوى ولزوجة زيت المحرك (على البارد)',
      short: 'زيت المحرك',
      period: 'أسبوعياً',
      icon: 'fa-oil-can',
      color: 'amber',
      intro: 'الزيت هو الذي يحمي المحرك والشاحن التوربيني من التآكل. والقياس على البارد وعلى أرض مستوية هو ما يعطيك رقمًا صحيحًا.',
      image: 'assets/qc-oil.webp',
      imageCap: 'سحب عصا القياس: المكان المتوقع أعلى المحرك، والمستوى بين العلامتين.',
      specs: [
        { k: 'المدى الطبيعي', v: 'بين علامتي MIN و MAX، وقريب من العليا' },
        { k: 'اللزوجة الموصى بها', v: '5W-30 أو 5W-40 تخليقي كامل (حسب دليل السيارة)' },
        { k: 'وقت القياس', v: 'محرك بارد، أو متوقف 10 دقائق على الأقل' }
      ],
      steps: [
        'أوقف السيارة على أرض مستوية، واترك المحرك باردًا أو متوقفًا مدة 10 دقائق على الأقل.',
        'افتح غطاء المحرك وابحث عن مقبض عصا القياس، وغالبًا لونه أصفر أو برتقالي وموضعه أعلى المحرك قرب المنتصف.',
        'اسحب العصا وامسحها بقطعة قماش نظيفة، ثم أدخلها كاملة حتى النهاية وأخرجها مرة ثانية.',
        'اقرأ المستوى: يجب أن يكون بين العلامتين. فإذا كان عند العلامة السفلى أو تحتها فالنقص واضح.',
        'انظر إلى لون الزيت: عسلي شفاف يعني أنه سليم. أسود كثيف جدًا أو حليبي أو رمادي يعني أنه يحتاج فحصًا.',
        'افرك العصا بين إصبعيك: إذا وجدت رملًا أو قطعًا معدنية صغيرة، فأوقف المحرك واذهب إلى الميكانيكي.'
      ],
      danger: [
        'لمبة ضغط الزيت الحمراء مضاءة والمحرك يعمل: أوقف المحرك فورًا ولا تتحرك بالسيارة.',
        'الزيت حليبي أو رغوي أو رمادي: هذا خلط ماء أو سائل تبريد داخل المحرك.',
        'رائحة بنزين في الزيت، أو مستوى ينقص بسرعة بين فحص وفحص.',
        'صوت طقطقة أو خشونة من أعلى المحرك مع نقص الزيت.'
      ],
      lowAdd: [
        'أضف زيتًا بنفس اللزوجة والمواصفة المكتوبة على غطاء الزيت أو في دليل المالك (5W-30 أو 5W-40 تخليقي كامل).',
        'أضف نصف لتر في المرة الواحدة، وانتظر دقيقة، ثم أعد القياس قبل أن تزيد.',
        'إذا كان النقص متكررًا دون تسريب ظاهر، فافحص السيارة عند الميكانيكي قبل أن تزيد في كل مرة.'
      ],
      lowMistakes: [
        'التعبئة فوق علامة MAX: تُنتج رغوة وضغطًا زائدًا وتضر الحشو والشاحن التوربيني.',
        'إضافة زيت بلزوجة أو نوع مختلف عن الموجود.',
        'القياس والمحرك يعمل أو على أرض مائلة، فيظهر الرقم غير صحيح.',
        'استخدام زيت معدني عادي مع محرك بشاحن توربيني.'
      ]
    },

    chk_coolant: {
      title: 'فحص مستوى سائل التبريد في القربة الاحتياطية',
      short: 'سائل التبريد',
      period: 'أسبوعياً',
      icon: 'fa-temperature-half',
      color: 'sky',
      intro: 'سائل التبريد هو الذي يحفظ حرارة المحرك في المدى الصحيح. والنقص أو التسريب يؤدي بسرعة إلى سخونة المحرك.',
      image: 'assets/qc-coolant.webp',
      imageCap: 'القربة شبه شفافة وبها علامتان على الجانب، ويمكن إضاءتها بكشاف إذا لم يكن المستوى واضحًا.',
      specs: [
        { k: 'المدى الطبيعي', v: 'بين MIN و MAX (المحرك بارد)' },
        { k: 'النوع', v: 'نفس نوع ولون السائل الموجود، ومخفف مسبقًا (Ready-mix)' },
        { k: 'وقت الفحص', v: 'محرك بارد تمامًا — لا تفتح الغطاء وهو ساخن' }
      ],
      steps: [
        'لا تفتح الغطاء والمحرك ساخن أبدًا. النظام تحت ضغط، والسائل الساخن يسبب حروقًا. انتظر حتى يبرد تمامًا (ساعتين أو أكثر بعد المشوار).',
        'افتح غطاء المحرك وابحث عن القربة الاحتياطية: خزان بلاستيكي شبه شفاف على جانب حجرة المحرك، وغالبًا أسود أو أبيض بغطاء عليه علامة تحذير.',
        'اقرأ المستوى من الخارج مقابل علامتي MIN و MAX المرسومتين على جسم القربة. لا تحتاج إلى فتح الغطاء إطلاقًا.',
        'إذا لم يظهر المستوى، فأضئ بكشاف هاتف من خلف القربة فترى السائل.',
        'انظر إلى اللون: وردي أو برتقالي أو أخضر حسب النوع، ويجب أن يكون صافيًا غير عكر وخاليًا من الزيت.',
        'افحص تحت السيارة بعد وقوفها ليلًا: أي أثر سائل ملوّن على الأرض يعني وجود تسريب.'
      ],
      danger: [
        'مؤشر الحرارة يرتفع فوق المنتصف أو يقترب من المنطقة الحمراء: توقف وأطفئ التكييف واترك المحرك يبرد.',
        'نقص متكرر أو تسريب ظاهر تحت السيارة.',
        'زيت أو فقاعات ظاهرة في القربة: خلط بين الزيت وسائل التبريد.',
        'رائحة حلوة قوية أو بخار يخرج من غطاء المحرك.'
      ],
      lowAdd: [
        'انتظر حتى يبرد المحرك تمامًا، وافتح الغطاء ببطء وبقفاز.',
        'أضف سائل تبريد من نفس النوع واللون (مخفف مسبقًا) حتى علامة MAX فقط.',
        'إذا كان النقص كبيرًا أو متكررًا، فأضف السائل واذهب إلى الميكانيكي، فالنقص المستمر يعني وجود تسريب.'
      ],
      lowMistakes: [
        'فتح الغطاء والمحرك ساخن: أخطر خطأ ويسبب حروقًا.',
        'إضافة ماء حنفية بشكل دائم: يقلل الحماية ويسبب ترسبات وصدأ.',
        'خلط ألوان وأنواع مختلفة من سائل التبريد.',
        'التعبئة فوق MAX: مع السخونة يطرد السائل خارج القربة.'
      ]
    },

    chk_tires: {
      title: 'ضبط ضغط الإطارات الأربعة والإطار الاحتياطي (33-35 PSI)',
      short: 'ضغط الإطارات',
      period: 'كل أسبوعين',
      icon: 'fa-gauge-high',
      color: 'emerald',
      intro: 'الضغط الصحيح يحافظ على ثبات السيارة، ويقلل استهلاك الوقود، ويطيل عمر الإطار. والقياس يجب أن يكون والإطارات باردة.',
      image: 'assets/qc-tires.webp',
      imageCap: 'المقياس على صمام الإطار، والقراءة 34 PSI داخل المدى المطلوب.',
      specs: [
        { k: 'الضغط المطلوب', v: '33–35 PSI لكل الإطارات' },
        { k: 'وقت القياس', v: 'إطارات باردة: وقوف 3 ساعات أو مشوار أقل من 2 كم' },
        { k: 'الإطار الاحتياطي', v: 'غالبًا قيمة مختلفة (أعلى) — من ملصق باب السائق أو الدليل' }
      ],
      steps: [
        'اضبط الضغط والإطارات باردة. فالقياس بعد مشوار طويل يظهر رقمًا أعلى من الحقيقة.',
        'افصل غطاء الصمام واضغط مقياس الضغط على الصمام حتى يثبت وتظهر القراءة.',
        'سجّل الرقم لكل إطار. المطلوب من 33 إلى 35 PSI، وكذلك الإطار الاحتياطي.',
        'إذا كان الضغط زائدًا: اضغط الزر الصغير في المقياس لتصريف قليل من الهواء ثم أعد القياس.',
        'إذا كان ناقصًا: املأ من محطة الهواء وأعد القياس بعد التعبئة، ولا تعتمد على مقياس المحطة وحده.',
        'أعد غطاء الصمام، وانظر إلى سطح الإطار: مسامير، أو انتفاخ على الجانب، أو تآكل من جهة واحدة.',
        'إذا كان الإطار الاحتياطي معلقًا تحت السيارة، فأنزله مرة كل شهرين وافحصه، فمعظم الإطارات الاحتياطية لها ضغط مختلف (غالبًا أعلى).'
      ],
      danger: [
        'انتفاخ أو قطع في جانب الإطار: الإطار غير آمن ولو كان الضغط صحيحًا.',
        'إطار ينقص كل أسبوع: ثقب أو صمام أو جنط، فافحصه فورًا.',
        'اهتزاز في المقود على سرعة 80–100 كم/س: ترصيص أو جنط.',
        'تآكل الإطار من جهة واحدة أو من المنتصف: زوايا أو ضغط غير صحيح على المدى الطويل.'
      ],
      lowAdd: [
        'املأ بالهواء تدريجيًا وأعد القياس بعد كل إضافة.',
        'إذا كان الإطار ينقص باستمرار، فافحصه عند فني إطارات قبل أي سفر.',
        'استخدم دائمًا القيمة المكتوبة على ملصق باب السائق، لا الرقم المحفور على جانب الإطار.'
      ],
      lowMistakes: [
        'القياس والإطار ساخن، فيظهر الرقم أعلى من الحقيقة.',
        'الضغط الزائد: يقلل التلامس مع الأرض ويقسّي العفشة ويقصر عمر الإطار.',
        'إهمال الإطار الاحتياطي حتى الحاجة إليه.',
        'الاعتماد على النظر، فالإطار الناقص قليلًا لا يظهر بالعين.'
      ]
    },

    chk_wiper: {
      title: 'تزويد سائل مساحات الزجاج الأمامي والخلفي',
      short: 'سائل المساحات',
      period: 'أسبوعياً',
      icon: 'fa-droplet',
      color: 'cyan',
      intro: 'سائل المساحات ليس رفاهية: في التراب أو المطر أو الغبار، الزجاج النظيف يعني رؤية أوضح.',
      image: 'assets/qc-wiper.webp',
      imageCap: 'الغطاء الأزرق وعليه رمز الزجاج والرشاش، وهو أسهل علامة للتعرف على الخزان.',
      specs: [
        { k: 'المستوى', v: 'بين MIN و MAX في خزان السائل' },
        { k: 'النوع', v: 'سائل مساحات جاهز (أزرق عادة)' },
        { k: 'التكرار', v: 'أسبوعيًا، وقبل أي مشوار طويل' }
      ],
      steps: [
        'ابحث عن غطاء خزان المساحات: غالبًا أزرق أو أسود وعليه رمز الزجاج الأمامي مع الرشاش. وهذا الرمز موحد في معظم السيارات.',
        'افتح الغطاء واملأ بسائل مساحات جاهز حتى يظهر السائل قريبًا من فتحة التعبئة، ولا حاجة إلى الوصول إلى الحرف.',
        'شغّل المساحة والرشاش من داخل السيارة، وتأكد أن الرش يخرج من جميع الرشاشات على الزجاج.',
        'شغّل مساحة الزجاج الخلفي والرشاش الخلفي إن وجدا.',
        'افحص كاوتش المساحة: إذا كان يترك خطوطًا أو يصدر صوتًا أو كان متشققًا، فهو يحتاج تغييرًا.',
        'إذا كان الرش ضعيفًا، فنظف فتحة الرشاش بإبرة أو بضغط هواء، فالتراب يسدها.'
      ],
      danger: [
        'لا يوجد رش إطلاقًا: مضخة أو خرطوم منفصل أو رشاشات مسدودة تمامًا.',
        'تسريب أزرق تحت السيارة بعد التعبئة.',
        'المساحة تتحرك ببطء أو تتوقف: المحرك أو الذراع يحتاج فحصًا.',
        'إذا سكبت بالخطأ سائلًا في خزان التبريد أو الفرامل، فلا تشغّل السيارة واذهب إلى الميكانيكي.'
      ],
      lowAdd: [
        'سائل مساحات جاهز، ويمكن إضافة ماء في الحالات الطارئة فقط.',
        'في الشتاء استخدم النوع المقاوم للتجمد إذا كانت الحرارة تنزل تحت الصفر.',
        'بعد التعبئة شغّل الرشاش قليلًا للتأكد من وصول السائل.'
      ],
      lowMistakes: [
        'تعبئة سائل التبريد أو الفرامل في خزان المساحات بالخطأ: خطر على المحرك أو الفرامل.',
        'استخدام الصابون أو منظف منزلي: يترك ترسبات ويضر كاوتش المساحة والطلاء.',
        'الاعتماد على الماء العادي دائمًا.',
        'التعبئة حتى الحرف في الجو الحار.'
      ]
    },

    chk_brake: {
      title: 'التأكد من مستوى سائل الفرامل وعدم وجود تسريب',
      short: 'سائل الفرامل',
      period: 'شهرياً',
      icon: 'fa-circle-stop',
      color: 'rose',
      intro: 'نظام الفرامل مغلق، فالمستوى لا ينقص بسرعة في الحالة الطبيعية. وأي نقص واضح يعني تسريبًا أو تآكلًا في التيل، وهذا لا يحتمل التأجيل.',
      image: 'assets/qc-brake.webp',
      imageCap: 'خزان صغير شبه شفاف فوق أسطوانة الفرامل قرب حاجز المقصورة.',
      specs: [
        { k: 'المدى الطبيعي', v: 'بين MIN و MAX' },
        { k: 'اللون الطبيعي', v: 'أصفر فاتح شفاف' },
        { k: 'النوع', v: 'حسب الدليل (غالبًا DOT 4) — لا تخلط أنواعًا' }
      ],
      steps: [
        'ابحث عن خزان صغير شبه شفاف فوق أسطوانة معدنية قرب حاجز المقصورة (غالبًا جهة السائق).',
        'اقرأ المستوى من الخارج مقابل MIN و MAX. ولا تفتح الغطاء دون داعٍ، فالسائل يمتص رطوبة من الهواء.',
        'انظر إلى لون السائل: أصفر فاتح يعني طبيعيًا، وبني غامق أو أسود يعني أنه يحتاج تغييرًا.',
        'افحص حول الخزان والأسطوانة والخراطيم: أي أثر رطب أو دهني أو تراب ملتصق يعني تسريبًا.',
        'اضغط دواسة الفرامل: يجب أن تكون ثابتة ولا تنزل إلى الأسفل من تلقاء نفسها.',
        'افحص مستوى السائل بعد وقوف السيارة ليلة، وافحص الأرض تحت العجلات.'
      ],
      danger: [
        'الدواسة تنزل إلى الأرض أو تحس أنها إسفنجية: توقف ولا تسافر.',
        'لمبة الفرامل اليدوية أو لمبة ABS مضاءة على الطبلون.',
        'المستوى ينقص بسرعة بين فحص وفحص.',
        'أثر سائل على جنوط العجلات أو تحت السيارة.'
      ],
      lowAdd: [
        'المهم أولًا معرفة السبب: النقص البسيط جدًا مع تآكل التيل طبيعي، أما النقص الواضح فيعني تسريبًا.',
        'التعبئة بنفس النوع المكتوب على الغطاء (غالبًا DOT 4) وبواسطة ميكانيكي، لا بنفسك في الشارع.',
        'إذا اضطررت إلى التزويد، فأضف حتى MAX فقط واذهب إلى الميكانيكي في اليوم نفسه.'
      ],
      lowMistakes: [
        'فتح الغطاء كثيرًا وتعريض السائل للهواء والغبار.',
        'خلط أنواع DOT مختلفة أو استخدام سائل بمواصفة أقل.',
        'التعبئة فوق MAX.',
        'السفر بالسيارة مع نقص في السائل أو دواسة إسفنجية.'
      ]
    },

    chk_lights: {
      title: 'اختبار جميع الإضاءات الأمامية والخلفية وإشارات الانتظار',
      short: 'الإضاءة والإشارات',
      period: 'قبل السفر',
      icon: 'fa-lightbulb',
      color: 'yellow',
      intro: 'لمبة واحدة لا تعمل قد تتحول إلى مخالفة أو إلى حادث. والاختبار لا يحتاج أدوات، بل دقيقتين وانتباهًا.',
      image: 'assets/qc-lights.webp',
      imageCap: 'الأنوار الخلفية وأنوار الفرامل: الاختبار يظهر بوضوح في مكان مظلم أو أمام حائط.',
      specs: [
        { k: 'المطلوب', v: 'كل الأنوار تعمل بنفس اللون والشدة' },
        { k: 'الوميض', v: 'منتظم. الوميض السريع يعني لمبة محترقة في الجهة نفسها' },
        { k: 'وقت الفحص', v: 'قبل أي سفر + مرة أسبوعيًا في الليل' }
      ],
      steps: [
        'شغّل السيارة، ثم شغّل الأنوار الأمامية المنخفضة، وقف أمام السيارة وانظر إلى كل كشاف.',
        'حوّل إلى الأنوار العالية وتأكد أن الاثنين يعملان.',
        'شغّل الإشارة يمينًا ويسارًا، وتأكد أن الأمامي والخلفي والجانبي يومض، وأن الوميض منتظم لا سريع.',
        'شغّل أنوار الخطر (الفلاشر) وانظر إلى الإشارات الأربع.',
        'اضغط على الفرامل وانظر إلى الأنوار الحمراء الخلفية، والأفضل أن تقف أمام حائط أو سيارة أخرى لترى الانعكاس.',
        'شغّل وضع الرجوع للخلف (والفتيس على N مع الضغط على الفرامل) وانظر إلى نور الرجوع إن وجد.',
        'افحص الكشافات نفسها: متشققة، أو بها تكاثف ماء، أو متسخة بشكل يقلل الإضاءة.'
      ],
      danger: [
        'كشاف أمامي لا يعمل: خطر ومخالفة، ولا تسافر في الليل بهذه الحالة.',
        'وميض سريع للإشارة: لمبة محترقة أو كابل.',
        'تكاثف ماء أو رطوبة داخل الكشاف: يسخن ويحرق اللمبة.',
        'لمبة الفرامل لا تعمل: من خلفك لن يعرف أنك متوقف.'
      ],
      lowAdd: [
        'غيّر اللمبة بنفس النوع والقدرة المكتوبة في الدليل أو على علبة اللمبة القديمة.',
        'امسك اللمبة بقفاز أو بمنديل، ولا تلمس زجاج لمبة الهالوجين بيدك.',
        'إذا كانت اللمبة جديدة والوميض ما زال سريعًا، فافحص الفيوز أو الكابل عند كهربائي.'
      ],
      lowMistakes: [
        'لمس زجاج لمبة الهالوجين بالإصبع: يقصر عمرها كثيرًا.',
        'تركيب لمبة بقدرة أعلى: تحرق الكابل أو الكشاف.',
        'تجاهل الوميض السريع والاعتقاد بأنه طبيعي.',
        'الاكتفاء برؤية النور من داخل السيارة، والصحيح رؤيته من الخارج.'
      ]
    },

    chk_battery: {
      title: 'فحص أقطاب البطارية والتأكد من نظافتها وثباتها',
      short: 'البطارية والأقطاب',
      period: 'شهرياً',
      icon: 'fa-car-battery',
      color: 'violet',
      intro: 'معظم أعطال «السيارة لا تدور» سببها قطب مرتخي أو متأكسد، لا بطارية تالفة. والفحص لا يستغرق دقيقتين.',
      image: 'assets/qc-battery.webp',
      imageCap: 'قطب متأكسد بمسحوق أبيض مخضر، ومفتاح على كلامب القطب السالب.',
      specs: [
        { k: 'الفولت في الراحة', v: '12.4–12.7 فولت (12.2 أو أقل تعني ضعيفة)' },
        { k: 'أثناء التشغيل', v: '13.5–14.5 فولت (الدينامو يشحن)' },
        { k: 'ترتيب الفصل', v: 'السالب (−) يُفصل أولًا ويُربط أخيرًا' }
      ],
      steps: [
        'أطفئ المحرك وانتظر دقيقة. لا تحتاج إلى فصل أي شيء للفحص بالعين.',
        'افحص القطبين: يجب أن يكونا لامعين وجافين، والكلامبات ثابتة.',
        'حرّك الكلامب بيدك: إذا تحرك فهو يحتاج ربطًا، والربط الزائد يكسر القطب.',
        'علامات التآكل: مسحوق أبيض أو أخضر (كبريتات) على القطب أو الكلامب.',
        'للتنظيف: افصل السالب أولًا ثم الموجب، ونظف بفرشاة أقطاب وقطعة قماش، ثم اربط الموجب أولًا ثم السالب.',
        'افحص جسم البطارية: انتفاخ أو تشقق أو أثر سائل، وهذه علامات تغيير فوري.',
        'إذا كان لديك مقياس فولت بسيط، فاقس على القطبين والسيارة مطفأة، ثم وهي تعمل.'
      ],
      danger: [
        'البطارية منتفخة أو متشققة أو تسخن: غيّرها فورًا.',
        'رائحة بيض فاسد قوية داخل حجرة المحرك (غاز البطارية).',
        'الفولت أقل من 12.2 فولت بشكل متكرر، أو السيارة تدور ببطء.',
        'لمبة البطارية مضاءة والسيارة تعمل: الدينامو لا يشحن.'
      ],
      lowAdd: [
        'إذا كانت السيارة تدور بصعوبة، فاشحن بشاحن بطارية مخصص أو ابدأ من سيارة أخرى بكابلات بالترتيب الصحيح.',
        'تنظيف الأقطاب وإعادة الربط يحل نسبة كبيرة من المشاكل قبل التفكير في بطارية جديدة.',
        'إذا كانت البطارية أقدم من ثلاث سنوات والضعف متكرر، ففحصها عند مختص أوضح من التجربة.'
      ],
      lowMistakes: [
        'فصل الموجب قبل السالب: شرارة وخطر على الإلكترونيات.',
        'ربط الكلامب بقوة زائدة حتى ينكسر القطب.',
        'سكب ماء كثير على البطارية.',
        'تجاهل انتفاخ البطارية والاستمرار في استخدامها.'
      ]
    }
  };

  var ORDER = ['chk_oil', 'chk_coolant', 'chk_tires', 'chk_wiper', 'chk_brake', 'chk_lights', 'chk_battery'];

  /* ---------- 2) بناء لوحة التفصيل ---------- */
  var COLOR = {
    amber: { chip: 'bg-amber-50 text-amber-700 border-amber-200 dark:bg-amber-500/10 dark:text-amber-300 dark:border-amber-500/25', num: 'bg-amber-500' },
    sky: { chip: 'bg-sky-50 text-sky-700 border-sky-200 dark:bg-sky-500/10 dark:text-sky-300 dark:border-sky-500/25', num: 'bg-sky-500' },
    emerald: { chip: 'bg-emerald-50 text-emerald-700 border-emerald-200 dark:bg-emerald-500/10 dark:text-emerald-300 dark:border-emerald-500/25', num: 'bg-emerald-500' },
    cyan: { chip: 'bg-cyan-50 text-cyan-700 border-cyan-200 dark:bg-cyan-500/10 dark:text-cyan-300 dark:border-cyan-500/25', num: 'bg-cyan-500' },
    rose: { chip: 'bg-rose-50 text-rose-700 border-rose-200 dark:bg-rose-500/10 dark:text-rose-300 dark:border-rose-500/25', num: 'bg-rose-500' },
    yellow: { chip: 'bg-yellow-50 text-yellow-700 border-yellow-200 dark:bg-yellow-500/10 dark:text-yellow-300 dark:border-yellow-500/25', num: 'bg-yellow-500' },
    violet: { chip: 'bg-violet-50 text-violet-700 border-violet-200 dark:bg-violet-500/10 dark:text-violet-300 dark:border-violet-500/25', num: 'bg-violet-500' }
  };

  function esc(s) {
    return String(s).replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;').replace(/"/g, '&quot;');
  }
  /* عزل النصوص اللاتينية والأرقام داخل جملة عربية حتى لا ينقلب ترتيبها */
  function bidi(s) {
    return esc(s).replace(
      /(\d+(?:\.\d+)?(?:\s*[-–]\s*\d+(?:\.\d+)?)?\s*(?:PSI|W-\d+|DOT\s*\d+))/g,
      '<bdi dir="ltr">$1</bdi>'
    );
  }

  function buildPanel(id) {
    var d = QC[id];
    if (!d) return '';
    var c = COLOR[d.color] || COLOR.amber;

    var specsHtml = d.specs.map(function (s) {
      return '<div class="qc-spec">' +
        '<div class="qc-spec-k">' + esc(s.k) + '</div>' +
        '<div class="qc-spec-v">' + bidi(s.v) + '</div>' +
        '</div>';
    }).join('');

    var stepsHtml = d.steps.map(function (s, i) {
      return '<li class="qc-step">' +
        '<span class="qc-step-n ' + c.num + '">' + (i + 1) + '</span>' +
        '<span class="qc-step-t">' + bidi(s) + '</span>' +
        '</li>';
    }).join('');

    var dangerHtml = d.danger.map(function (s) {
      return '<li class="qc-li">' + bidi(s) + '</li>';
    }).join('');

    var addHtml = d.lowAdd.map(function (s) {
      return '<li class="qc-li">' + bidi(s) + '</li>';
    }).join('');

    var misHtml = d.lowMistakes.map(function (s) {
      return '<li class="qc-li">' + bidi(s) + '</li>';
    }).join('');

    return '' +
      '<div class="qc-backdrop" onclick="window.qcClose(event)"></div>' +
      '<div class="qc-sheet" role="dialog" aria-modal="true" aria-label="' + esc(d.title) + '">' +
        '<div class="qc-head">' +
          '<div class="min-w-0">' +
            '<div class="flex items-center gap-1.5 mb-1">' +
              '<span class="qc-chip ' + c.chip + '"><i class="fa-solid ' + d.icon + ' text-[9px]"></i> ' + esc(d.period) + '</span>' +
              '<span class="qc-chip qc-chip-plain">شرح عملي</span>' +
            '</div>' +
            '<h2 class="qc-title">' + bidi(d.title) + '</h2>' +
          '</div>' +
          '<button onclick="window.qcClose()" aria-label="إغلاق" class="qc-x"><i class="fa-solid fa-xmark"></i></button>' +
        '</div>' +

        '<div class="qc-body">' +
          '<p class="qc-intro">' + bidi(d.intro) + '</p>' +

          '<figure class="qc-fig">' +
            '<img src="' + d.image + '" alt="صورة توضيحية: ' + esc(d.short) + '" loading="lazy" class="qc-img">' +
            '<figcaption class="qc-cap">' +
              '<span class="qc-cap-badge"><i class="fa-solid fa-circle-info text-[9px]"></i> صورة توضيحية</span>' +
              '<span class="qc-cap-t">' + bidi(d.imageCap) + '</span>' +
            '</figcaption>' +
          '</figure>' +

          '<div class="qc-specs">' + specsHtml + '</div>' +

          '<section class="qc-sec">' +
            '<h3 class="qc-h3"><i class="fa-solid fa-list-ol text-indigo-500"></i> الخطوات بالترتيب</h3>' +
            '<ol class="qc-steps">' + stepsHtml + '</ol>' +
          '</section>' +

          '<section class="qc-sec qc-sec-danger">' +
            '<h3 class="qc-h3 text-rose-600 dark:text-rose-400"><i class="fa-solid fa-triangle-exclamation"></i> علامات خطر — توقف واذهب إلى الميكانيكي</h3>' +
            '<ul class="qc-ul qc-ul-danger">' + dangerHtml + '</ul>' +
          '</section>' +

          '<section class="qc-sec qc-sec-add">' +
            '<h3 class="qc-h3 text-emerald-700 dark:text-emerald-400"><i class="fa-solid fa-plus"></i> إذا كان ناقصًا — ماذا تضيف</h3>' +
            '<ul class="qc-ul">' + addHtml + '</ul>' +
          '</section>' +

          '<section class="qc-sec qc-sec-mis">' +
            '<h3 class="qc-h3 text-amber-700 dark:text-amber-400"><i class="fa-solid fa-ban"></i> أخطاء شائعة تجنّبها</h3>' +
            '<ul class="qc-ul">' + misHtml + '</ul>' +
          '</section>' +

          '<p class="qc-note"><i class="fa-solid fa-book text-[9px]"></i> ' + esc(NOTE_GENERAL) + '</p>' +
        '</div>' +

        '<div class="qc-foot">' +
          '<button onclick="window.qcClose()" class="qc-btn-ghost">إغلاق</button>' +
          '<button onclick="window.qcDone(\'' + id + '\')" class="qc-btn-main"><i class="fa-solid fa-check text-[10px]"></i> تم الفحص</button>' +
        '</div>' +
      '</div>';
  }

  /* ---------- 3) الفتح والإغلاق ---------- */
  var overlay = null;

  function open(id) {
    if (!QC[id]) return;
    close();
    overlay = document.createElement('div');
    overlay.id = 'qcOverlay';
    overlay.className = 'qc-overlay';
    overlay.innerHTML = buildPanel(id);
    document.body.appendChild(overlay);
    document.body.classList.add('qc-lock');
    if (history.replaceState) {
      try { history.replaceState(null, '', '#qc=' + id); } catch (e) { /* ignore */ }
    }
    var sheet = overlay.querySelector('.qc-sheet');
    if (sheet) sheet.scrollTop = 0;
  }

  function close() {
    if (overlay && overlay.parentNode) overlay.parentNode.removeChild(overlay);
    overlay = null;
    document.body.classList.remove('qc-lock');
    if (location.hash.indexOf('#qc=') === 0) {
      try { history.replaceState(null, '', location.pathname + location.search); } catch (e) { /* ignore */ }
    }
  }

  window.qcOpen = open;
  window.qcClose = function (ev) {
    if (ev && ev.target && ev.target.closest && ev.target.closest('.qc-sheet')) return;
    close();
  };
  window.qcDone = function (id) {
    try {
      var checked = !!(typeof appState !== 'undefined' && appState.checklist && appState.checklist[id]);
      if (typeof toggleChecklistItem === 'function') toggleChecklistItem(id, !checked);
    } catch (e) { console.error(e); }
    close();
  };

  document.addEventListener('keydown', function (e) {
    if (e.key === 'Escape') close();
  });

  /* لو فتح المستخدم رابطًا مباشرًا للبند */
  window.addEventListener('hashchange', function () {
    var m = location.hash.match(/#qc=([a-z_]+)/);
    if (m && QC[m[1]]) {
      try { if (typeof switchTab === 'function') switchTab('checklist'); } catch (e) { /* ignore */ }
      open(m[1]);
    }
  });

  /* ---------- 4) تزيين صفوف القائمة (إضافة فقط، بدون تغيير المحتوى) ---------- */
  var TITLES = {
    'فحص مستوى ولزوجة زيت المحرك (على البارد)': 'chk_oil',
    'فحص مستوى سائل التبريد في القربة الاحتياطية': 'chk_coolant',
    'ضبط ضغط الإطارات الأربعة والإطار الاحتياطي (33-35 PSI)': 'chk_tires',
    'تزويد سائل مساحات الزجاج الأمامي والخلفي': 'chk_wiper',
    'التأكد من مستوى سائل الفرامل وعدم وجود تسريب': 'chk_brake',
    'اختبار جميع الإضاءات الأمامية والخلفية وإشارات الانتظار': 'chk_lights',
    'فحص أقطاب البطارية والتأكد من نظافتها وثباتها': 'chk_battery'
  };

  function decorate() {
    var list = document.getElementById('checklistItemsList');
    if (!list) return;
    var rows = list.children;
    for (var i = 0; i < rows.length; i++) {
      var row = rows[i];
      if (row.getAttribute('data-qc')) continue;

      var titleEl = row.querySelector('span.text-xs');
      var titleTxt = titleEl ? titleEl.textContent.trim() : '';
      var id = TITLES[titleTxt] || ORDER[i];
      if (!id || !QC[id]) continue;

      row.setAttribute('data-qc', id);
      row.classList.add('qc-row');
      row.setAttribute('role', 'button');
      row.setAttribute('tabindex', '0');
      row.setAttribute('aria-label', 'شرح عملي: ' + QC[id].short);

      var btn = document.createElement('button');
      btn.type = 'button';
      btn.className = 'qc-open';
      btn.innerHTML = '<span class="qc-open-t">كيف أفحص؟</span><i class="fa-solid fa-chevron-left text-[9px]"></i>';
      btn.addEventListener('click', function (e) {
        e.preventDefault();
        e.stopPropagation();
        open(this.parentNode.getAttribute('data-qc'));
      });
      row.appendChild(btn);

      row.addEventListener('click', function (e) {
        if (e.target.closest('label') || e.target.closest('input') || e.target.closest('button')) return;
        open(this.getAttribute('data-qc'));
      });
      row.addEventListener('keydown', function (e) {
        if (e.key === 'Enter' || e.key === ' ') {
          e.preventDefault();
          open(this.getAttribute('data-qc'));
        }
      });
    }
  }

  /* نلفّ دالة الرسم الأصلية: نناديها كما هي ثم نضيف الأزرار.
     لا يتم تغيير أي شيء في محتوى الصفوف نفسه. */
  function hook() {
    if (typeof window.renderChecklist === 'function' && !window.renderChecklist.__qcWrapped) {
      var orig = window.renderChecklist;
      var wrapped = function () {
        var r = orig.apply(this, arguments);
        try { decorate(); } catch (e) { console.error(e); }
        return r;
      };
      wrapped.__qcWrapped = true;
      window.renderChecklist = wrapped;
      try { renderChecklist(); } catch (e) { /* ignore */ }
    } else {
      decorate();
    }
  }

  /* ---------- 5) التشغيل ---------- */
  function boot() {
    hook();
    setTimeout(hook, 300);
    setTimeout(hook, 1200);

    var m = location.hash.match(/#qc=([a-z_]+)/);
    if (m && QC[m[1]]) {
      setTimeout(function () {
        try { if (typeof switchTab === 'function') switchTab('checklist'); } catch (e) { /* ignore */ }
        open(m[1]);
      }, 150);
    }
  }

  if (document.readyState === 'loading') {
    document.addEventListener('DOMContentLoaded', boot);
  } else {
    boot();
  }
})();
