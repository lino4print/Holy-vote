import { Language } from '../types/voting';

export interface Translations {
  brandName: string;
  navHome: string;
  navDashboard: string;
  navJoin: string;
  signInGoogle: string;
  signOut: string;
  goToDashboard: string;
  heroTitle: string;
  heroSubtitle: string;
  audienceCardTitle: string;
  audienceCardDesc: string;
  enterCodePlaceholder: string;
  joinRoomBtn: string;
  invalidCodeError: string;
  eventNotFoundError: string;
  organizerCardTitle: string;
  organizerCardDesc: string;
  createNewEventBtn: string;
  featureZeroTitle: string;
  featureZeroDesc: string;
  featureScreensTitle: string;
  featureScreensDesc: string;
  featureLiveTitle: string;
  featureLiveDesc: string;
  // Dashboard
  myEvents: string;
  selectEvent: string;
  newEvent: string;
  moreSettings: string;
  noEventsTitle: string;
  noEventsDesc: string;
  createFirstEvent: string;
  // Section 1: Event Data
  sectionEventInfo: string;
  eventName: string;
  eventCode: string;
  shareLink: string;
  participantsCount: string;
  totalVotes: string;
  copy: string;
  copied: string;
  // Section 2: Voting Control
  sectionVotingControl: string;
  currentStatusLabel: string;
  statusWaitingTitle: string;
  statusWaitingDesc: string;
  statusOpenTitle: string;
  statusOpenDesc: string;
  statusClosedTitle: string;
  statusClosedDesc: string;
  modeWaiting: string;
  modeOpen: string;
  modeClosed: string;
  // Section 3: Voting Management
  sectionQuestions: string;
  createQuestionBtn: string;
  noQuestionsTitle: string;
  noQuestionsDesc: string;
  activeForAudience: string;
  setAsActive: string;
  edit: string;
  delete: string;
  optionsCountLabel: string;
  votesLabel: string;
  confirmDeleteQuestion: string;
  // Section 4: Display Screens
  sectionScreens: string;
  screenInviteTitle: string;
  screenInviteDesc: string;
  screenResultsTitle: string;
  screenResultsDesc: string;
  screenCleanTitle: string;
  screenCleanDesc: string;
  launchScreen: string;
  copyScreenLink: string;
  // Section 5: Additional Settings Modal
  settingsTitle: string;
  settingsSubtitle: string;
  editEventSection: string;
  eventTitleLabel: string;
  eventDescLabel: string;
  saveChanges: string;
  dataActionsSection: string;
  exportCsvBtn: string;
  exportCsvDesc: string;
  backupJsonBtn: string;
  backupJsonDesc: string;
  dangerZoneSection: string;
  resetVotesBtn: string;
  resetVotesDesc: string;
  resetVotesConfirm: string;
  deleteEventBtn: string;
  deleteEventDesc: string;
  deleteEventConfirm: string;
  confirmAction: string;
  cancel: string;
  close: string;
  // Modals: Event & Question
  createEventModalTitle: string;
  createEventModalSubtitle: string;
  eventTitlePlaceholder: string;
  eventDescPlaceholder: string;
  initialQuestionSection: string;
  questionTextLabel: string;
  questionTextPlaceholder: string;
  optionsSectionLabel: string;
  optionPlaceholder: string;
  addOptionBtn: string;
  removeOption: string;
  createAndLaunch: string;
  createQuestionModalTitle: string;
  editQuestionModalTitle: string;
  saveQuestion: string;
  minOptionsHint: string;
  // Audience Voting Page
  audienceJoinTitle: string;
  audienceJoinSubtitle: string;
  waitingScreenTitle: string;
  waitingScreenDesc: string;
  closedScreenTitle: string;
  closedScreenDesc: string;
  noActiveQuestionTitle: string;
  noActiveQuestionDesc: string;
  selectOptionHint: string;
  submitVoteBtn: string;
  submittingVote: string;
  voteRecordedTitle: string;
  voteRecordedDesc: string;
  yourChoiceLabel: string;
  alreadyVotedNotice: string;
  liveResultsHeader: string;
  // Stage Screens
  scanToVote: string;
  orVisit: string;
  enterPinLabel: string;
  step1Title: string;
  step1Desc: string;
  step2Title: string;
  step2Desc: string;
  step3Title: string;
  step3Desc: string;
  fullscreen: string;
  exitFullscreen: string;
  backToDashboard: string;
  backToHome: string;
  downloadQrBtn: string;
  timerLabel: string;
  timerSecondsUnit: string;
  timeRemainingLabel: string;
  timeUpClosed: string;
  waitingForVotes: string;
  loading: string;
  errorTitle: string;
  retry: string;
}

export const translations: Record<Language, Translations> = {
  ar: {
    brandName: 'صوتنا',
    navHome: 'الرئيسية',
    navDashboard: 'لوحة التحكم',
    navJoin: 'دخول الجمهور',
    signInGoogle: 'تسجيل الدخول بحساب Google',
    signOut: 'تسجيل الخروج',
    goToDashboard: 'الذهاب إلى لوحة التحكم',
    heroTitle: 'تفاعل مع جمهورك بتصويت مباشر ولحظي',
    heroSubtitle:
      'يشارك الحضور بالتصويت من هواتفهم فوراً دون الحاجة لتسجيل الدخول، بينما تعرض النتائج المتحركة ورمز QR بوضوح على شاشة القاعة.',
    audienceCardTitle: 'المشاركة في التصويت',
    audienceCardDesc:
      'لا يتطلب إنشاء حساب. أدخل رمز الفعالية المكون من 6 أحرف أو امسح رمز QR.',
    enterCodePlaceholder: 'أدخل رمز الفعالية (مثال: K3S8TU)',
    joinRoomBtn: 'دخول غرفة التصويت',
    invalidCodeError: 'يرجى إدخال رمز فعالية صحيح مكون من 6 أحرف أو أرقام.',
    eventNotFoundError: 'لم يتم العثور على فعالية بهذا الرمز. تأكد من الرمز وحاول مرة أخرى.',
    organizerCardTitle: 'إدارة فعالية جديدة',
    organizerCardDesc:
      'سجّل دخولك بحساب Google لإنشاء الفعاليات، إدارة الأسئلة، والتحكم بشاشات العرض المباشرة.',
    createNewEventBtn: 'إنشاء فعالية جديدة',
    featureZeroTitle: 'مشاركة فورية للجمهور',
    featureZeroDesc: 'يصوّت الحضور عبر المتصفح مباشرة بدون تطبيقات أو حسابات.',
    featureScreensTitle: 'ثلاث شاشات عرض مخصصة',
    featureScreensDesc: 'شاشة دعوة QR، شاشة نتائج تفاعلية، وشاشة نظيفة للبروجكتور و LED.',
    featureLiveTitle: 'مزامنة لحظية حقيقية',
    featureLiveDesc: 'تتحدث الأصوات والنسب وحالة التصويت على جميع الأجهزة في اللحظة نفسها.',
    // Dashboard
    myEvents: 'فعالياتي',
    selectEvent: 'اختر الفعالية',
    newEvent: 'فعالية جديدة',
    moreSettings: 'إعدادات إضافية',
    noEventsTitle: 'لا توجد فعاليات بعد',
    noEventsDesc: 'أنشئ أول فعالية تصويت مباشر وابدأ باستقبال أصوات الجمهور خلال ثوانٍ.',
    createFirstEvent: 'إنشاء أول فعالية',
    // Section 1
    sectionEventInfo: 'بيانات الفعالية',
    eventName: 'اسم الفعالية',
    eventCode: 'كود الفعالية',
    shareLink: 'رابط المشاركة',
    participantsCount: 'عدد المشاركين',
    totalVotes: 'إجمالي الأصوات',
    copy: 'نسخ',
    copied: 'تم النسخ',
    // Section 2
    sectionVotingControl: 'التحكم في التصويت',
    currentStatusLabel: 'الحالة الحالية',
    statusWaitingTitle: 'وضع الانتظار (التصويت مغلق)',
    statusWaitingDesc: 'يرى الجمهور شاشة الترحيب والانتظار حتى تفتح التصويت.',
    statusOpenTitle: 'التصويت مفتوح الآن',
    statusOpenDesc: 'يستطيع الجمهور اختيار الإجابة وإرسال أصواتهم مباشرة.',
    statusClosedTitle: 'التصويت مغلق',
    statusClosedDesc: 'تم إيقاف استقبال الأصوات الجديدة وتظهر النتائج النهائية.',
    modeWaiting: 'وضع الانتظار (التصويت مغلق)',
    modeOpen: 'فتح التصويت',
    modeClosed: 'إغلاق التصويت',
    // Section 3
    sectionQuestions: 'إدارة التصويت',
    createQuestionBtn: 'إنشاء سؤال جديد',
    noQuestionsTitle: 'لا توجد أسئلة في هذه الفعالية',
    noQuestionsDesc: 'أضف سؤالك الأول وحدد اختيارات الإجابة ليظهر للجمهور.',
    activeForAudience: 'نشط للجمهور',
    setAsActive: 'تعيين كسؤال نشط',
    edit: 'تعديل',
    delete: 'حذف',
    optionsCountLabel: 'اختيارات',
    votesLabel: 'أصوات',
    confirmDeleteQuestion: 'حذف هذا السؤال نهائياً؟',
    // Section 4
    sectionScreens: 'شاشات العرض',
    screenInviteTitle: 'شاشة دعوة الجمهور (QR Code)',
    screenInviteDesc: 'تعرض اسم الفعالية ورمز QR كبير وكود الدخول قبل بدء التصويت.',
    screenResultsTitle: 'شاشة عرض النتائج المباشرة',
    screenResultsDesc: 'تعرض السؤال الحالي ونسب التصويت وأعداد الأصوات برسوم متحركة.',
    screenCleanTitle: 'شاشة العرض النظيفة للبروجكتور أو LED',
    screenCleanDesc: 'عرض صافٍ وعالي الوضوح بدون أي أزرار إدارية أو عناصر إضافية.',
    launchScreen: 'تشغيل الشاشة',
    copyScreenLink: 'نسخ الرابط',
    // Section 5
    settingsTitle: 'إعدادات إضافية',
    settingsSubtitle: 'تعديل بيانات الفعالية، التصدير، النسخ الاحتياطي، وإدارة البيانات.',
    editEventSection: 'تعديل بيانات الفعالية',
    eventTitleLabel: 'اسم الفعالية',
    eventDescLabel: 'وصف الفعالية (اختياري)',
    saveChanges: 'حفظ التغييرات',
    dataActionsSection: 'النتائج والنسخ الاحتياطي',
    exportCsvBtn: 'تصدير النتائج (CSV)',
    exportCsvDesc: 'تنزيل جدول كامل بالأسئلة وعدد الأصوات والنسب المئوية.',
    backupJsonBtn: 'نسخة احتياطية (JSON)',
    backupJsonDesc: 'حفظ نسخة كاملة من بيانات الفعالية والأسئلة والأصوات.',
    dangerZoneSection: 'إدارة الأصوات والفعالية',
    resetVotesBtn: 'تصفير الأصوات',
    resetVotesDesc: 'مسح جميع الأصوات التجريبية والعودة إلى صفر قبل بدء العرض.',
    resetVotesConfirm: 'هل أنت متأكد من تصفير جميع الأصوات في هذه الفعالية؟ لا يمكن التراجع.',
    deleteEventBtn: 'حذف الفعالية',
    deleteEventDesc: 'حذف الفعالية بجميع أسئلتها وأصواتها بشكل نهائي.',
    deleteEventConfirm: 'هل أنت متأكد من حذف هذه الفعالية نهائياً؟',
    confirmAction: 'تأكيد التنفيذ',
    cancel: 'إلغاء',
    close: 'إغلاق',
    // Modals
    createEventModalTitle: 'إنشاء فعالية تصويت جديدة',
    createEventModalSubtitle: 'يتم توليد كود مشاركة فريد ورابط مباشر وشاشات عرض تلقائياً.',
    eventTitlePlaceholder: 'مثال: مؤتمر الابتكار الرقمي 2026',
    eventDescPlaceholder: 'مثال: التصويت المباشر خلال الجلسة الافتتاحية',
    initialQuestionSection: 'السؤال الأول',
    questionTextLabel: 'نص السؤال',
    questionTextPlaceholder: 'ما هو سؤالك للجمهور؟',
    optionsSectionLabel: 'اختيارات الإجابة',
    optionPlaceholder: 'الاختيار',
    addOptionBtn: 'إضافة اختيار',
    removeOption: 'حذف الاختيار',
    createAndLaunch: 'إنشاء الفعالية',
    createQuestionModalTitle: 'إنشاء سؤال جديد',
    editQuestionModalTitle: 'تعديل السؤال والاختيارات',
    saveQuestion: 'حفظ السؤال',
    minOptionsHint: 'يجب أن يحتوي السؤال على اختيارين على الأقل (حتى 12 اختياراً).',
    // Audience Voting Page
    audienceJoinTitle: 'الانضمام إلى تصويت مباشر',
    audienceJoinSubtitle: 'أدخل رمز الفعالية المكون من 6 أحرف للمشاركة فوراً.',
    waitingScreenTitle: 'استعدوا، سيبدأ التصويت قريباً',
    waitingScreenDesc: 'تم ربط جهازك بالفعالية بنجاح. ستظهر الأسئلة تلقائياً فور فتح التصويت.',
    closedScreenTitle: 'تم إغلاق التصويت',
    closedScreenDesc: 'شكراً لمشاركتكم. تم إيقاف استقبال أصوات جديدة لهذا السؤال.',
    noActiveQuestionTitle: 'بانتظار عرض السؤال التالي',
    noActiveQuestionDesc: 'يقوم المنظم بتجهيز السؤال الآن، ستتحدث الشاشة تلقائياً.',
    selectOptionHint: 'اختر إجابتك ثم اضغط إرسال التصويت:',
    submitVoteBtn: 'إرسال التصويت',
    submittingVote: 'جاري تسجيل صوتك...',
    voteRecordedTitle: 'تم تسجيل صوتك بنجاح',
    voteRecordedDesc: 'شكراً لمشاركتك! تتحدث النتائج أمامك لحظياً دون الحاجة لتحديث الصفحة.',
    yourChoiceLabel: 'اختيارك:',
    alreadyVotedNotice: 'لقد قمت بالتصويت مسبقاً على هذا السؤال من هذا الجهاز.',
    liveResultsHeader: 'النتائج المباشرة',
    // Stage Screens
    scanToVote: 'امسح الرمز للمشاركة في التصويت',
    orVisit: 'أو افتح الرابط:',
    enterPinLabel: 'كود الفعالية',
    step1Title: '1. افتح الكاميرا',
    step1Desc: 'وجّه كاميرا هاتفك نحو رمز QR الظاهر على الشاشة.',
    step2Title: '2. ادخل مباشرة',
    step2Desc: 'لا حاجة لإنشاء حساب أو تحميل تطبيق.',
    step3Title: '3. صوّت لحظياً',
    step3Desc: 'اختر إجابتك وشاهد النتائج تتحدث مباشرة.',
    fullscreen: 'ملء الشاشة',
    exitFullscreen: 'إنهاء ملء الشاشة',
    backToDashboard: 'العودة للوحة التحكم',
    backToHome: 'العودة للصفحة الرئيسية',
    downloadQrBtn: 'تحميل QR Code',
    timerLabel: 'مؤقت التصويت',
    timerSecondsUnit: 'ثانية',
    timeRemainingLabel: 'الوقت المتبقي',
    timeUpClosed: 'انتهى وقت التصويت',
    waitingForVotes: 'في انتظار وصول الأصوات الأولى...',
    loading: 'جاري التحميل...',
    errorTitle: 'حدث خطأ',
    retry: 'إعادة المحاولة',
  },
  en: {
    brandName: 'Sawtna',
    navHome: 'Home',
    navDashboard: 'Dashboard',
    navJoin: 'Join Vote',
    signInGoogle: 'Sign in with Google',
    signOut: 'Sign Out',
    goToDashboard: 'Open Dashboard',
    heroTitle: 'Engage Your Audience With Live Real-Time Voting',
    heroSubtitle:
      'Attendees vote instantly from their phones with zero sign-in required, while live animated results and QR codes project clearly on stage.',
    audienceCardTitle: 'Join a Live Vote',
    audienceCardDesc:
      'No account needed. Enter the 6-character event code or scan the stage QR code.',
    enterCodePlaceholder: 'Enter event code (e.g. K3S8TU)',
    joinRoomBtn: 'Enter Voting Room',
    invalidCodeError: 'Please enter a valid 6-character alphanumeric event code.',
    eventNotFoundError: 'No event found with this code. Please verify the code and try again.',
    organizerCardTitle: 'Host a Voting Event',
    organizerCardDesc:
      'Sign in with Google to create events, manage questions, and control live stage screens.',
    createNewEventBtn: 'Create New Event',
    featureZeroTitle: 'Zero Friction Participation',
    featureZeroDesc: 'Audience votes directly in the browser with no app downloads or accounts.',
    featureScreensTitle: 'Three Dedicated Displays',
    featureScreensDesc: 'QR invite screen, animated live results, and clean projector/LED view.',
    featureLiveTitle: 'Instant Real-Time Sync',
    featureLiveDesc: 'Votes, percentages, and voting status update across all devices immediately.',
    // Dashboard
    myEvents: 'My Events',
    selectEvent: 'Select Event',
    newEvent: 'New Event',
    moreSettings: 'More Settings',
    noEventsTitle: 'No events created yet',
    noEventsDesc: 'Create your first live voting event and start collecting audience responses in seconds.',
    createFirstEvent: 'Create First Event',
    // Section 1
    sectionEventInfo: 'Event Details',
    eventName: 'Event Name',
    eventCode: 'Event Code',
    shareLink: 'Share Link',
    participantsCount: 'Participants',
    totalVotes: 'Total Votes',
    copy: 'Copy',
    copied: 'Copied',
    // Section 2
    sectionVotingControl: 'Voting Control',
    currentStatusLabel: 'Current Status',
    statusWaitingTitle: 'Waiting Mode (Voting Closed)',
    statusWaitingDesc: 'Audience sees the welcome waiting screen until you open voting.',
    statusOpenTitle: 'Voting is Open',
    statusOpenDesc: 'Audience can select an answer and submit their votes live.',
    statusClosedTitle: 'Voting is Closed',
    statusClosedDesc: 'New votes are paused and final results remain visible.',
    modeWaiting: 'Waiting Mode (Closed)',
    modeOpen: 'Open Voting',
    modeClosed: 'Close Voting',
    // Section 3
    sectionQuestions: 'Voting Questions',
    createQuestionBtn: 'Create New Question',
    noQuestionsTitle: 'No questions added yet',
    noQuestionsDesc: 'Add your first question with flexible options to display to your audience.',
    activeForAudience: 'Active for Audience',
    setAsActive: 'Set Active',
    edit: 'Edit',
    delete: 'Delete',
    optionsCountLabel: 'options',
    votesLabel: 'votes',
    confirmDeleteQuestion: 'Delete this question permanently?',
    // Section 4
    sectionScreens: 'Display Screens',
    screenInviteTitle: 'Audience Invite Screen (QR Code)',
    screenInviteDesc: 'Displays event title, large QR code, and join code before voting starts.',
    screenResultsTitle: 'Live Results Display',
    screenResultsDesc: 'Shows the active question, animated bars, percentages, and vote counts.',
    screenCleanTitle: 'Clean Projector / LED Screen',
    screenCleanDesc: 'High-clarity broadcast view with zero admin buttons or extra chrome.',
    launchScreen: 'Launch Screen',
    copyScreenLink: 'Copy Link',
    // Section 5
    settingsTitle: 'Additional Settings',
    settingsSubtitle: 'Edit event details, export results, download backups, or reset data.',
    editEventSection: 'Edit Event Info',
    eventTitleLabel: 'Event Title',
    eventDescLabel: 'Description (Optional)',
    saveChanges: 'Save Changes',
    dataActionsSection: 'Export & Backup',
    exportCsvBtn: 'Export Results (CSV)',
    exportCsvDesc: 'Download a spreadsheet with all questions, vote counts, and percentages.',
    backupJsonBtn: 'Backup Data (JSON)',
    backupJsonDesc: 'Download a full backup of event details, questions, and votes.',
    dangerZoneSection: 'Votes & Event Management',
    resetVotesBtn: 'Reset Votes to 0',
    resetVotesDesc: 'Clear all test votes back to zero before starting the live session.',
    resetVotesConfirm: 'Are you sure you want to reset all votes for this event? This cannot be undone.',
    deleteEventBtn: 'Delete Event',
    deleteEventDesc: 'Permanently delete this event, its questions, and all recorded votes.',
    deleteEventConfirm: 'Are you sure you want to permanently delete this event?',
    confirmAction: 'Confirm',
    cancel: 'Cancel',
    close: 'Close',
    // Modals
    createEventModalTitle: 'Create New Voting Event',
    createEventModalSubtitle: 'Generates a unique room code, direct voting link, and stage screens.',
    eventTitlePlaceholder: 'e.g. Annual Innovation Summit 2026',
    eventDescPlaceholder: 'e.g. Live audience poll during the opening keynote',
    initialQuestionSection: 'First Question',
    questionTextLabel: 'Question Text',
    questionTextPlaceholder: 'What would you like to ask the audience?',
    optionsSectionLabel: 'Answer Choices',
    optionPlaceholder: 'Option',
    addOptionBtn: 'Add Option',
    removeOption: 'Remove option',
    createAndLaunch: 'Create Event',
    createQuestionModalTitle: 'Create New Question',
    editQuestionModalTitle: 'Edit Question & Choices',
    saveQuestion: 'Save Question',
    minOptionsHint: 'Each question requires between 2 and 12 options.',
    // Audience Voting Page
    audienceJoinTitle: 'Join a Live Vote',
    audienceJoinSubtitle: 'Enter the 6-character event code to participate immediately.',
    waitingScreenTitle: 'Get Ready — Voting Opens Soon',
    waitingScreenDesc: 'You are connected to the event. Questions will appear automatically once voting opens.',
    closedScreenTitle: 'Voting is Closed',
    closedScreenDesc: 'Thank you for participating. New submissions are now closed for this poll.',
    noActiveQuestionTitle: 'Waiting for the Next Question',
    noActiveQuestionDesc: 'The organizer is preparing the next question. This screen updates automatically.',
    selectOptionHint: 'Choose an option and submit your vote:',
    submitVoteBtn: 'Submit Vote',
    submittingVote: 'Recording vote...',
    voteRecordedTitle: 'Vote Recorded',
    voteRecordedDesc: 'Thank you for voting! Results update live without refreshing the page.',
    yourChoiceLabel: 'Your choice:',
    alreadyVotedNotice: 'You have already voted on this question from this device.',
    liveResultsHeader: 'Live Results',
    // Stage Screens
    scanToVote: 'Scan QR Code to Vote',
    orVisit: 'Or visit:',
    enterPinLabel: 'Event Code',
    step1Title: '1. Open Camera',
    step1Desc: 'Point your phone camera at the QR code on stage.',
    step2Title: '2. Join Instantly',
    step2Desc: 'No sign-in or app download required.',
    step3Title: '3. Vote Live',
    step3Desc: 'Pick your choice and watch results animate in real time.',
    fullscreen: 'Fullscreen',
    exitFullscreen: 'Exit Fullscreen',
    backToDashboard: 'Back to Dashboard',
    backToHome: 'Back to Home',
    downloadQrBtn: 'Download QR Code',
    timerLabel: 'Voting Timer',
    timerSecondsUnit: 'sec',
    timeRemainingLabel: 'Time Remaining',
    timeUpClosed: 'Voting time has ended',
    waitingForVotes: 'Waiting for first votes...',
    loading: 'Loading...',
    errorTitle: 'Something went wrong',
    retry: 'Try Again',
  },
};
