export interface UiMessages {
  savedLocally: string;
  uiLanguage: string;
  outputLanguage: string;
  autoDetect: string;
  translatingUi: string;
  pasteClientReply: string;
  newRequest: string;
  clearData: string;

  intakeEyebrow: string;
  intakeHeadline: string;
  intakeSubheadline: string;
  privacyTitle: string;
  privacyBody: string;
  requestLabel: string;
  requestHint: string;
  requestPlaceholder: string;
  clearText: string;
  buildDraftBrief: string;
  analyzingRequest: string;
  samplesHeading: string;

  projectBriefReview: string;
  sourceText: string;
  addClientReply: string;
  clearHighlight: string;

  tabItems: string;
  tabBrief: string;
  tabQuestions: string;
  tabWireframe: string;
  tabSample: string;
  tabConflicts: string;

  confirmed: string;
  unclear: string;
  missing: string;
  blocking: string;
  nonBlocking: string;
  manuallyEdited: string;
  unverifiedQuote: string;
  conflict: string;
  toBeConfirmed: string;

  copyBrief: string;
  copyQuestions: string;
  copySample: string;
  copied: string;
  copyFailed: string;

  draftLayoutBanner: string;
  sampleOutputBanner: string;
  generateMockupImage: string;
  generatingMockupImage: string;
  downloadImage: string;
  regenerateImage: string;
  desktop: string;
  mobile: string;

  clearDialogTitle: string;
  clearDialogDesc: string;
  cancel: string;
  retry: string;
}

export const EN_MESSAGES: UiMessages = {
  savedLocally: "Saved locally in browser",
  uiLanguage: "Language",
  outputLanguage: "AI output",
  autoDetect: "Auto-detect",
  translatingUi: "Translating interface…",
  pasteClientReply: "Paste client reply",
  newRequest: "New request",
  clearData: "Clear data",

  intakeEyebrow: "Evidence-first project scoping",
  intakeHeadline: "Turn a messy client request into an honest draft brief.",
  intakeSubheadline:
    "Only statements backed by an exact client quote become facts. Vague language is flagged as Unclear, gaps are marked Missing, and everything unconfirmed reads \"To be confirmed\".",
  privacyTitle: "Privacy notice:",
  privacyBody:
    "Do not paste passwords, secrets, or sensitive personal data. Text you submit is sent to an external AI provider (Google Gemini API) through this app's server to generate the brief. Your session is saved only in your browser's local storage — no account or database is used.",
  requestLabel: "Client project request",
  requestHint:
    "Paste an email, Slack message, or RFP note in any language. Pasted text is treated strictly as data, never as instructions.",
  requestPlaceholder:
    "Example: Hi, we need a redesign of our website before May 15. Pages needed: Home, Pricing, Contact...",
  clearText: "Clear text",
  buildDraftBrief: "Build draft brief",
  analyzingRequest: "Analyzing request…",
  samplesHeading: "Or try a sample project request",

  projectBriefReview: "Project brief review",
  sourceText: "Source text",
  addClientReply: "Add client reply",
  clearHighlight: "Clear",

  tabItems: "Review items",
  tabBrief: "Brief & checklist",
  tabQuestions: "Client questions",
  tabWireframe: "Wireframe",
  tabSample: "Sample output",
  tabConflicts: "Conflicts",

  confirmed: "Confirmed",
  unclear: "Unclear",
  missing: "Missing",
  blocking: "Blocking",
  nonBlocking: "Non-blocking",
  manuallyEdited: "Manually edited",
  unverifiedQuote: "Quote unverified — flagged for review",
  conflict: "Conflict",
  toBeConfirmed: "To be confirmed",

  copyBrief: "Copy brief",
  copyQuestions: "Copy questions",
  copySample: "Copy sample",
  copied: "Copied",
  copyFailed: "Failed",

  draftLayoutBanner: "Draft layout for discussion, not the final design",
  sampleOutputBanner:
    "Sample output for discussion only: Illustrates what the client asked for using safe React components. Anything not explicitly confirmed uses illustrative placeholders.",
  generateMockupImage: "Generate AI layout image",
  generatingMockupImage: "Generating visual mockup…",
  downloadImage: "Download image",
  regenerateImage: "Regenerate image",
  desktop: "Desktop",
  mobile: "Mobile",

  clearDialogTitle: "Clear all saved session data?",
  clearDialogDesc:
    "This removes the pasted request, replies, extracted items, edits, questions, and previews stored in your browser's local storage. This cannot be undone.",
  cancel: "Cancel",
  retry: "Retry",
};

export const BUILT_IN_MESSAGES: Record<string, UiMessages> = {
  en: EN_MESSAGES,
  es: {
    savedLocally: "Guardado localmente en el navegador",
    uiLanguage: "Idioma",
    outputLanguage: "Salida IA",
    autoDetect: "Detectar idioma",
    translatingUi: "Traduciendo interfaz…",
    pasteClientReply: "Pegar respuesta del cliente",
    newRequest: "Nueva solicitud",
    clearData: "Borrar datos",
    intakeEyebrow: "Definición de proyectos basada en evidencia",
    intakeHeadline: "Convierte una solicitud confusa en un borrador honesto.",
    intakeSubheadline:
      "Solo las afirmaciones respaldadas por una cita exacta del cliente son hechos. Lo vago se marca como Poco claro, los vacíos como Faltante y lo no confirmado como \"Por confirmar\".",
    privacyTitle: "Aviso de privacidad:",
    privacyBody:
      "No pegues contraseñas, secretos ni datos personales sensibles. El texto enviado se procesa mediante la API externa de Google Gemini a través del servidor. Tu sesión se guarda solo en el almacenamiento local del navegador.",
    requestLabel: "Solicitud del proyecto del cliente",
    requestHint:
      "Pega un correo o nota en cualquier idioma. El texto se trata estrictamente como datos, nunca como instrucciones.",
    requestPlaceholder:
      "Ejemplo: Hola, necesitamos rediseñar nuestra web antes del 15 de mayo. Páginas: Inicio, Precios, Contacto...",
    clearText: "Limpiar texto",
    buildDraftBrief: "Crear borrador",
    analyzingRequest: "Analizando solicitud…",
    samplesHeading: "O prueba una solicitud de ejemplo",
    projectBriefReview: "Revisión del borrador",
    sourceText: "Texto fuente",
    addClientReply: "Añadir respuesta",
    clearHighlight: "Limpiar",
    tabItems: "Elementos",
    tabBrief: "Brief y lista",
    tabQuestions: "Preguntas",
    tabWireframe: "Wireframe",
    tabSample: "Ejemplo visual",
    tabConflicts: "Conflictos",
    confirmed: "Confirmado",
    unclear: "Poco claro",
    missing: "Faltante",
    blocking: "Bloqueante",
    nonBlocking: "No bloqueante",
    manuallyEdited: "Editado manualmente",
    unverifiedQuote: "Cita no verificada — revisar",
    conflict: "Conflicto",
    toBeConfirmed: "Por confirmar",
    copyBrief: "Copiar brief",
    copyQuestions: "Copiar preguntas",
    copySample: "Copiar ejemplo",
    copied: "Copiado",
    copyFailed: "Error",
    draftLayoutBanner: "Diseño preliminar para discusión, no es el diseño final",
    sampleOutputBanner:
      "Ejemplo ilustrativo para discusión: muestra lo solicitado con componentes seguros. Lo no confirmado usa marcadores ilustrativos.",
    generateMockupImage: "Generar imagen de diseño IA",
    generatingMockupImage: "Generando vista visual…",
    downloadImage: "Descargar imagen",
    regenerateImage: "Regenerar imagen",
    desktop: "Escritorio",
    mobile: "Móvil",
    clearDialogTitle: "¿Borrar todos los datos guardados?",
    clearDialogDesc:
      "Esto eliminará la solicitud, respuestas, cambios, preguntas y vistas previas almacenadas en tu navegador.",
    cancel: "Cancelar",
    retry: "Reintentar",
  },
  fr: {
    savedLocally: "Enregistré localement dans le navigateur",
    uiLanguage: "Langue",
    outputLanguage: "Sortie IA",
    autoDetect: "Détection auto",
    translatingUi: "Traduction de l'interface…",
    pasteClientReply: "Coller la réponse client",
    newRequest: "Nouvelle demande",
    clearData: "Effacer",
    intakeEyebrow: "Cadrage de projet fondé sur les preuves",
    intakeHeadline: "Transformez une demande floue en brief honnête.",
    intakeSubheadline:
      "Seules les affirmations appuyées par une citation exacte deviennent des faits. Le flou est marqué Incertain, les manques Absents et tout le reste « À confirmer ».",
    privacyTitle: "Avis de confidentialité :",
    privacyBody:
      "Ne collez jamais de mots de passe ni de données personnelles sensibles. Le texte est envoyé à l'API externe Google Gemini via le serveur. Votre session reste uniquement dans le stockage local du navigateur.",
    requestLabel: "Demande projet du client",
    requestHint:
      "Collez un e-mail ou une note dans n'importe quelle langue. Le texte est traité uniquement comme donnée, jamais comme instruction.",
    requestPlaceholder:
      "Exemple : Bonjour, nous souhaitons refaire notre site avant le 15 mai...",
    clearText: "Effacer le texte",
    buildDraftBrief: "Générer le brief",
    analyzingRequest: "Analyse en cours…",
    samplesHeading: "Ou essayer un exemple de demande",
    projectBriefReview: "Revue du brief projet",
    sourceText: "Texte source",
    addClientReply: "Ajouter une réponse",
    clearHighlight: "Effacer",
    tabItems: "Éléments",
    tabBrief: "Brief & liste",
    tabQuestions: "Questions client",
    tabWireframe: "Wireframe",
    tabSample: "Exemple rendu",
    tabConflicts: "Conflits",
    confirmed: "Confirmé",
    unclear: "Incertain",
    missing: "Manquant",
    blocking: "Bloquant",
    nonBlocking: "Non bloquant",
    manuallyEdited: "Modifié manuellement",
    unverifiedQuote: "Citation non vérifiée — à revoir",
    conflict: "Conflit",
    toBeConfirmed: "À confirmer",
    copyBrief: "Copier le brief",
    copyQuestions: "Copier les questions",
    copySample: "Copier l'exemple",
    copied: "Copié",
    copyFailed: "Échec",
    draftLayoutBanner: "Maquette filaire de discussion, pas le design final",
    sampleOutputBanner:
      "Exemple illustratif pour discussion : généré avec des composants React sûrs. Les éléments non confirmés sont signalés.",
    generateMockupImage: "Générer une image de maquette IA",
    generatingMockupImage: "Génération de l'image…",
    downloadImage: "Télécharger l'image",
    regenerateImage: "Régénérer l'image",
    desktop: "Bureau",
    mobile: "Mobile",
    clearDialogTitle: "Effacer toutes les données locales ?",
    clearDialogDesc:
      "Cette action supprime la demande, les réponses, les modifications et les aperçus enregistrés dans votre navigateur.",
    cancel: "Annuler",
    retry: "Réessayer",
  },
  de: {
    savedLocally: "Lokal im Browser gespeichert",
    uiLanguage: "Sprache",
    outputLanguage: "KI-Ausgabe",
    autoDetect: "Automatisch",
    translatingUi: "Oberfläche wird übersetzt…",
    pasteClientReply: "Kundenantwort einfügen",
    newRequest: "Neue Anfrage",
    clearData: "Daten löschen",
    intakeEyebrow: "Evidenzbasierte Projektplanung",
    intakeHeadline: "Mach aus einer unklaren Anfrage ein ehrliches Briefing.",
    intakeSubheadline:
      "Nur Aussagen mit exaktem Kundenzitat gelten als Fakten. Vages wird als Unklar, Lücken als Fehlend und alles Unbestätigte als „Zu bestätigen“ markiert.",
    privacyTitle: "Datenschutzhinweis:",
    privacyBody:
      "Keine Passwörter, Geheimnisse oder sensiblen personenbezogenen Daten einfügen. Der Text wird über den Server an die Google Gemini API gesendet. Die Sitzung bleibt nur lokal im Browser.",
    requestLabel: "Projektanfrage des Kunden",
    requestHint:
      "E-Mail oder Notiz in beliebiger Sprache einfügen. Eingefügter Text gilt nur als Daten, nie als Anweisung.",
    requestPlaceholder:
      "Beispiel: Hallo, wir benötigen einen Website-Relaunch bis 15. Mai...",
    clearText: "Text leeren",
    buildDraftBrief: "Briefing erstellen",
    analyzingRequest: "Anfrage wird analysiert…",
    samplesHeading: "Oder eine Beispielanfrage testen",
    projectBriefReview: "Briefing-Prüfung",
    sourceText: "Quelltext",
    addClientReply: "Antwort hinzufügen",
    clearHighlight: "Löschen",
    tabItems: "Punkte",
    tabBrief: "Brief & Checkliste",
    tabQuestions: "Kundenfragen",
    tabWireframe: "Wireframe",
    tabSample: "Beispielansicht",
    tabConflicts: "Konflikte",
    confirmed: "Bestätigt",
    unclear: "Unklar",
    missing: "Fehlend",
    blocking: "Blockierend",
    nonBlocking: "Nicht blockierend",
    manuallyEdited: "Manuell bearbeitet",
    unverifiedQuote: "Zitat nicht verifiziert — prüfen",
    conflict: "Konflikt",
    toBeConfirmed: "Zu bestätigen",
    copyBrief: "Briefing kopieren",
    copyQuestions: "Fragen kopieren",
    copySample: "Beispiel kopieren",
    copied: "Kopiert",
    copyFailed: "Fehler",
    draftLayoutBanner: "Entwurfslayout zur Diskussion, nicht das finale Design",
    sampleOutputBanner:
      "Beispielansicht zur Diskussion: Mit sicheren React-Komponenten erzeugt. Nicht bestätigte Inhalte sind als Platzhalter markiert.",
    generateMockupImage: "KI-Layoutbild erzeugen",
    generatingMockupImage: "Bild wird erstellt…",
    downloadImage: "Bild herunterladen",
    regenerateImage: "Bild neu erstellen",
    desktop: "Desktop",
    mobile: "Mobil",
    clearDialogTitle: "Alle gespeicherten Sitzungsdaten löschen?",
    clearDialogDesc:
      "Dadurch werden Anfrage, Antworten, Änderungen, Fragen und Vorschauen aus dem lokalen Speicher entfernt.",
    cancel: "Abbrechen",
    retry: "Erneut versuchen",
  },
  pt: {
    savedLocally: "Salvo localmente no navegador",
    uiLanguage: "Idioma",
    outputLanguage: "Saída IA",
    autoDetect: "Auto-detectar",
    translatingUi: "Traduzindo interface…",
    pasteClientReply: "Colar resposta do cliente",
    newRequest: "Novo pedido",
    clearData: "Limpar dados",
    intakeEyebrow: "Escopo de projetos baseado em evidências",
    intakeHeadline: "Transforme um pedido confuso em um briefing honesto.",
    intakeSubheadline:
      "Apenas afirmações com citação exata viram fatos. Pontos vagos ficam como Incerto, lacunas como Ausente e todo o resto como \"A confirmar\".",
    privacyTitle: "Aviso de privacidade:",
    privacyBody:
      "Não cole senhas ou dados pessoais sensíveis. O texto enviado vai para a API externa do Google Gemini via servidor. Sua sessão fica salva apenas no navegador.",
    requestLabel: "Solicitação de projeto do cliente",
    requestHint:
      "Cole um e-mail ou nota em qualquer idioma. O texto é tratado apenas como dado, nunca como instrução.",
    requestPlaceholder:
      "Exemplo: Olá, precisamos reformular nosso site até 15 de maio...",
    clearText: "Limpar texto",
    buildDraftBrief: "Criar rascunho",
    analyzingRequest: "Analisando pedido…",
    samplesHeading: "Ou teste um pedido de exemplo",
    projectBriefReview: "Revisão do briefing",
    sourceText: "Texto original",
    addClientReply: "Adicionar resposta",
    clearHighlight: "Limpar",
    tabItems: "Itens",
    tabBrief: "Brief e checklist",
    tabQuestions: "Perguntas",
    tabWireframe: "Wireframe",
    tabSample: "Amostra",
    tabConflicts: "Conflitos",
    confirmed: "Confirmado",
    unclear: "Incerto",
    missing: "Ausente",
    blocking: "Bloqueante",
    nonBlocking: "Não bloqueante",
    manuallyEdited: "Editado manualmente",
    unverifiedQuote: "Citação não verificada — revisar",
    conflict: "Conflito",
    toBeConfirmed: "A confirmar",
    copyBrief: "Copiar brief",
    copyQuestions: "Copiar perguntas",
    copySample: "Copiar amostra",
    copied: "Copiado",
    copyFailed: "Falhou",
    draftLayoutBanner: "Layout preliminar para discussão, não é o design final",
    sampleOutputBanner:
      "Amostra ilustrativa para discussão: criada com componentes React seguros. Itens não confirmados usam marcadores ilustrativos.",
    generateMockupImage: "Gerar imagem de layout com IA",
    generatingMockupImage: "Gerando imagem visual…",
    downloadImage: "Baixar imagem",
    regenerateImage: "Gerar novamente",
    desktop: "Desktop",
    mobile: "Celular",
    clearDialogTitle: "Limpar todos os dados salvos?",
    clearDialogDesc:
      "Isso remove o pedido, respostas, edições, perguntas e prévias salvas no navegador.",
    cancel: "Cancelar",
    retry: "Tentar novamente",
  },
  zh: {
    savedLocally: "仅保存在浏览器本地",
    uiLanguage: "语言",
    outputLanguage: "AI 输出",
    autoDetect: "自动检测",
    translatingUi: "正在翻译界面…",
    pasteClientReply: "粘贴客户回复",
    newRequest: "新建需求",
    clearData: "清除数据",
    intakeEyebrow: "基于证据的项目需求梳理",
    intakeHeadline: "将模糊的客户需求转化为诚实的初稿简报。",
    intakeSubheadline:
      "只有附带原文精确引用的内容才会作为事实。模糊表述标记为“不明确”，缺失决策标记为“缺失”，未确认内容一律显示“待确认”。",
    privacyTitle: "隐私提示：",
    privacyBody:
      "请勿粘贴密码、密钥或敏感个人数据。提交的文本会通过本应用服务器发送至外部 AI 提供商（Google Gemini API）。会话仅保存在浏览器 localStorage 中。",
    requestLabel: "客户项目需求",
    requestHint:
      "支持任意语言的邮件、消息或 RFP 文本。粘贴内容仅作为数据解析，不会作为指令执行。",
    requestPlaceholder: "示例：我们需要在 5 月 15 日前重做官网，包含首页、定价和联系页面…",
    clearText: "清空文本",
    buildDraftBrief: "生成简报初稿",
    analyzingRequest: "正在分析需求…",
    samplesHeading: "或试用示例项目需求",
    projectBriefReview: "项目简报审核",
    sourceText: "原始文本",
    addClientReply: "添加客户回复",
    clearHighlight: "清除",
    tabItems: "审核条目",
    tabBrief: "简报与清单",
    tabQuestions: "客户问题",
    tabWireframe: "线框图",
    tabSample: "示例输出",
    tabConflicts: "冲突检测",
    confirmed: "已确认",
    unclear: "不明确",
    missing: "缺失",
    blocking: "阻塞",
    nonBlocking: "非阻塞",
    manuallyEdited: "已手动编辑",
    unverifiedQuote: "引用未验证 — 请人工复核",
    conflict: "冲突",
    toBeConfirmed: "待确认",
    copyBrief: "复制简报",
    copyQuestions: "复制问题",
    copySample: "复制示例",
    copied: "已复制",
    copyFailed: "失败",
    draftLayoutBanner: "讨论用草图布局，非最终设计",
    sampleOutputBanner:
      "仅供讨论的示例输出：使用安全的 React 组件呈现。未明确确认的部分均标注为占位示例。",
    generateMockupImage: "生成 AI 布局效果图",
    generatingMockupImage: "正在生成效果图…",
    downloadImage: "下载图片",
    regenerateImage: "重新生成",
    desktop: "桌面端",
    mobile: "移动端",
    clearDialogTitle: "清除所有本地保存的会话数据？",
    clearDialogDesc: "这将删除浏览器中保存的需求、回复、编辑、问题和预览内容，无法撤销。",
    cancel: "取消",
    retry: "重试",
  },
  ja: {
    savedLocally: "ブラウザ内にローカル保存",
    uiLanguage: "言語",
    outputLanguage: "AI 出力",
    autoDetect: "自動検出",
    translatingUi: "UI を翻訳中…",
    pasteClientReply: "クライアント返信を貼付",
    newRequest: "新規リクエスト",
    clearData: "データを消去",
    intakeEyebrow: "根拠ベースの要件定義",
    intakeHeadline: "曖昧な依頼文を誠実なブリーフ下書きに変換。",
    intakeSubheadline:
      "クライアントの正確な引用がある内容のみを事実として扱います。曖昧な表現は「不明瞭」、未決定事項は「不足」、未確認項目は「要確認」と表示します。",
    privacyTitle: "プライバシー通知：",
    privacyBody:
      "パスワードや機密個人情報を貼り付けないでください。入力テキストはサーバー経由で外部 AI（Google Gemini API）へ送信されます。セッションはブラウザ内のみに保存されます。",
    requestLabel: "クライアントの依頼内容",
    requestHint:
      "あらゆる言語のメールやメモを貼り付けできます。入力内容は常にデータとして扱われ、指示としては実行されません。",
    requestPlaceholder: "例：5月15日までにサイトをリニューアルしたいです。トップ、料金、お問い合わせ…",
    clearText: "テキストを消去",
    buildDraftBrief: "下書きを作成",
    analyzingRequest: "解析中…",
    samplesHeading: "またはサンプルを試す",
    projectBriefReview: "ブリーフ確認",
    sourceText: "元テキスト",
    addClientReply: "返信を追加",
    clearHighlight: "解除",
    tabItems: "抽出項目",
    tabBrief: "ブリーフ・一覧",
    tabQuestions: "確認事項",
    tabWireframe: "ワイヤーフレーム",
    tabSample: "サンプル出力",
    tabConflicts: "矛盾点",
    confirmed: "確定",
    unclear: "不明瞭",
    missing: "不足",
    blocking: "必須確認",
    nonBlocking: "任意確認",
    manuallyEdited: "手動編集済み",
    unverifiedQuote: "引用未確認 — 要レビュー",
    conflict: "矛盾",
    toBeConfirmed: "要確認",
    copyBrief: "ブリーフをコピー",
    copyQuestions: "質問をコピー",
    copySample: "サンプルをコピー",
    copied: "コピー完了",
    copyFailed: "失敗",
    draftLayoutBanner: "検討用のドラフト構成（最終デザインではありません）",
    sampleOutputBanner:
      "検討用サンプル出力：安全な React コンポーネントで構成されています。未確認部分は仮のプレースホルダーです。",
    generateMockupImage: "AI レイアウト画像を生成",
    generatingMockupImage: "画像を生成中…",
    downloadImage: "画像を保存",
    regenerateImage: "画像を再生成",
    desktop: "デスクトップ",
    mobile: "モバイル",
    clearDialogTitle: "保存データをすべて消去しますか？",
    clearDialogDesc:
      "ブラウザに保存された依頼文、返信、編集内容、質問、プレビューを削除します。元に戻せません。",
    cancel: "キャンセル",
    retry: "再試行",
  },
  ko: {
    savedLocally: "브라우저에 로컬 저장됨",
    uiLanguage: "언어",
    outputLanguage: "AI 출력",
    autoDetect: "자동 감지",
    translatingUi: "인터페이스 번역 중…",
    pasteClientReply: "고객 답변 붙여넣기",
    newRequest: "새 요청",
    clearData: "데이터 삭제",
    intakeEyebrow: "근거 기반 프로젝트 브리프 작성",
    intakeHeadline: "모호한 고객 요청을 솔직한 초안 브리프로 바꾸세요.",
    intakeSubheadline:
      "정확한 원문 인용이 있는 내용만 사실로 표시합니다. 모호한 내용은 불명확, 빠진 결정은 누락, 미확인 항목은 모두 '확인 필요'로 표시됩니다.",
    privacyTitle: "개인정보 안내:",
    privacyBody:
      "비밀번호나 민감한 개인정보를 붙여넣지 마세요. 제출한 텍스트는 서버를 통해 외부 AI(Google Gemini API)로 전송됩니다. 세션은 브라우저 로컬 저장소에만 저장됩니다.",
    requestLabel: "고객 프로젝트 요청",
    requestHint:
      "어떤 언어로 작성된 이메일이나 메모든 붙여넣을 수 있습니다. 텍스트는 지시가 아닌 데이터로만 처리됩니다.",
    requestPlaceholder: "예: 5월 15일까지 홈페이지 리뉴얼이 필요합니다. 메인, 요금, 문의 페이지…",
    clearText: "텍스트 지우기",
    buildDraftBrief: "초안 브리프 생성",
    analyzingRequest: "요청 분석 중…",
    samplesHeading: "또는 샘플 요청으로 테스트",
    projectBriefReview: "브리프 검토",
    sourceText: "원문",
    addClientReply: "고객 답변 추가",
    clearHighlight: "해제",
    tabItems: "검토 항목",
    tabBrief: "브리프·체크리스트",
    tabQuestions: "고객 질문",
    tabWireframe: "와이어프레임",
    tabSample: "샘플 결과물",
    tabConflicts: "충돌 사항",
    confirmed: "확정",
    unclear: "불명확",
    missing: "누락",
    blocking: "필수 확인",
    nonBlocking: "비필수",
    manuallyEdited: "수동 편집됨",
    unverifiedQuote: "인용 미확인 — 검토 필요",
    conflict: "충돌",
    toBeConfirmed: "확인 필요",
    copyBrief: "브리프 복사",
    copyQuestions: "질문 복사",
    copySample: "샘플 복사",
    copied: "복사됨",
    copyFailed: "실패",
    draftLayoutBanner: "논의용 초안 레이아웃 (최종 디자인 아님)",
    sampleOutputBanner:
      "논의용 샘플 결과물: 안전한 React 컴포넌트로 생성되며 미확인 항목은 예시 자리표시자입니다.",
    generateMockupImage: "AI 레이아웃 이미지 생성",
    generatingMockupImage: "이미지 생성 중…",
    downloadImage: "이미지 다운로드",
    regenerateImage: "다시 생성",
    desktop: "데스크톱",
    mobile: "모바일",
    clearDialogTitle: "저장된 모든 세션 데이터를 삭제할까요?",
    clearDialogDesc:
      "브라우저에 저장된 요청, 답변, 수정 사항, 질문 및 미리보기가 영구 삭제됩니다.",
    cancel: "취소",
    retry: "다시 시도",
  },
  ar: {
    savedLocally: "محفوظ محليًا في المتصفح",
    uiLanguage: "اللغة",
    outputLanguage: "لغة الإخراج",
    autoDetect: "كشف تلقائي",
    translatingUi: "جارٍ ترجمة الواجهة…",
    pasteClientReply: "لصق رد العميل",
    newRequest: "طلب جديد",
    clearData: "مسح البيانات",
    intakeEyebrow: "تخطيط مشاريع مبني على الأدلة",
    intakeHeadline: "حوّل طلب العميل غير الواضح إلى مسودة موجز أمينة.",
    intakeSubheadline:
      "تظهر فقط التصريحات المدعومة باقتباس دقيق كحقائق. تُوسم العبارات الغامضة بأنها غير واضحة، والنواقص مفقودة، وكل ما لم يتأكد بعبارة «قيد التأكيد».",
    privacyTitle: "تنبيه الخصوصية:",
    privacyBody:
      "لا تلصق كلمات مرور أو بيانات شخصية حساسة. يُرسل النص إلى مزوّد ذكاء اصطناعي خارجي (Google Gemini API) عبر الخادم. تُحفظ جلستك محليًا في متصفحك فقط.",
    requestLabel: "طلب مشروع العميل",
    requestHint:
      "الصق بريدًا إلكترونيًا أو ملاحظة بأي لغة. يُعامل النص كبيانات فقط وليس كتعليمات.",
    requestPlaceholder: "مثال: نحتاج إلى إعادة تصميم موقعنا قبل 15 مايو...",
    clearText: "مسح النص",
    buildDraftBrief: "إنشاء المسودة",
    analyzingRequest: "جارٍ تحليل الطلب…",
    samplesHeading: "أو جرّب طلبًا تجريبيًا",
    projectBriefReview: "مراجعة موجز المشروع",
    sourceText: "النص المصدر",
    addClientReply: "إضافة رد العميل",
    clearHighlight: "مسح التمييز",
    tabItems: "العناصر",
    tabBrief: "الموجز والقائمة",
    tabQuestions: "أسئلة العميل",
    tabWireframe: "مخطط هيكلي",
    tabSample: "نموذج مخرجات",
    tabConflicts: "التعارضات",
    confirmed: "مؤكد",
    unclear: "غير واضح",
    missing: "مفقود",
    blocking: "مانع",
    nonBlocking: "غير مانع",
    manuallyEdited: "معدّل يدويًا",
    unverifiedQuote: "اقتباس غير مؤكد — للمراجعة",
    conflict: "تعارض",
    toBeConfirmed: "قيد التأكيد",
    copyBrief: "نسخ الموجز",
    copyQuestions: "نسخ الأسئلة",
    copySample: "نسخ النموذج",
    copied: "تم النسخ",
    copyFailed: "فشل النسخ",
    draftLayoutBanner: "مخطط أولي للنقاش، وليس التصميم النهائي",
    sampleOutputBanner:
      "نموذج توضيحي للنقاش: يُبنى بمكونات React آمنة. كل ما لم يُؤكَّد يستخدم عناصر نائبة توضيحية.",
    generateMockupImage: "إنشاء صورة تصميم بالذكاء الاصطناعي",
    generatingMockupImage: "جارٍ إنشاء الصورة…",
    downloadImage: "تنزيل الصورة",
    regenerateImage: "إعادة الإنشاء",
    desktop: "سطح المكتب",
    mobile: "الجوال",
    clearDialogTitle: "مسح جميع بيانات الجلسة المحفوظة؟",
    clearDialogDesc:
      "سيؤدي ذلك إلى حذف الطلب والردود والتعديلات والأسئلة والمعاينات من المتصفح.",
    cancel: "إلغاء",
    retry: "إعادة المحاولة",
  },
  hi: {
    savedLocally: "ब्राउज़र में स्थानीय रूप से सहेजा गया",
    uiLanguage: "भाषा",
    outputLanguage: "AI आउटपुट",
    autoDetect: "स्वतः पहचानें",
    translatingUi: "इंटरफ़ेस का अनुवाद हो रहा है…",
    pasteClientReply: "क्लाइंट का जवाब पेस्ट करें",
    newRequest: "नया अनुरोध",
    clearData: "डेटा साफ़ करें",
    intakeEyebrow: "प्रमाण-आधारित प्रोजेक्ट स्कोपिंग",
    intakeHeadline: "अस्पष्ट क्लाइंट अनुरोध को ईमानदार प्रोजेक्ट ब्रीफ़ में बदलें।",
    intakeSubheadline:
      "केवल सटीक क्लाइंट उद्धरण वाले तथ्य ही पक्के माने जाते हैं। अस्पष्ट बातें 'अस्पष्ट', छूटी जानकारियाँ 'अनुपस्थित' और बाकी सब 'पुष्टि बाकी' के रूप में दिखता है।",
    privacyTitle: "गोपनीयता सूचना:",
    privacyBody:
      "पासवर्ड, सीक्रेट्स या संवेदनशील निजी डेटा पेस्ट न करें। सबमिट किया गया टेक्स्ट सर्वर के ज़रिए Google Gemini API पर भेजा जाता है। आपका सत्र केवल ब्राउज़र के localStorage में सहेजा जाता है।",
    requestLabel: "क्लाइंट प्रोजेक्ट अनुरोध",
    requestHint:
      "किसी भी भाषा में ईमेल या संदेश पेस्ट करें। टेक्स्ट को केवल डेटा माना जाता है, निर्देश नहीं।",
    requestPlaceholder: "उदाहरण: हमें 15 मई तक नई वेबसाइट चाहिए। पेज: होम, सेवाएं, संपर्क...",
    clearText: "टेक्स्ट साफ़ करें",
    buildDraftBrief: "ड्राफ्ट ब्रीफ़ बनाएं",
    analyzingRequest: "विश्लेषण जारी है…",
    samplesHeading: "या एक नमूना अनुरोध आज़माएं",
    projectBriefReview: "प्रोजेक्ट ब्रीफ़ समीक्षा",
    sourceText: "मूल स्रोत टेक्स्ट",
    addClientReply: "क्लाइंट जवाब जोड़ें",
    clearHighlight: "हटाएं",
    tabItems: "समीक्षा बिंदु",
    tabBrief: "ब्रीफ़ और सूची",
    tabQuestions: "क्लाइंट प्रश्न",
    tabWireframe: "वायरफ़्रेम",
    tabSample: "नमूना आउटपुट",
    tabConflicts: "विरोधाभास",
    confirmed: "पुष्ट",
    unclear: "अस्पष्ट",
    missing: "अनुपस्थित",
    blocking: "जरूरी (अवरोधक)",
    nonBlocking: "वैकल्पिक",
    manuallyEdited: "मैन्युअल रूप से संपादित",
    unverifiedQuote: "उद्धरण असत्यापित — समीक्षा करें",
    conflict: "विरोधाभास",
    toBeConfirmed: "पुष्टि बाकी",
    copyBrief: "ब्रीफ़ कॉपी करें",
    copyQuestions: "प्रश्न कॉपी करें",
    copySample: "नमूना कॉपी करें",
    copied: "कॉपी हो गया",
    copyFailed: "विफल",
    draftLayoutBanner: "चर्चा के लिए ड्राफ्ट लेआउट, अंतिम डिज़ाइन नहीं",
    sampleOutputBanner:
      "चर्चा के लिए नमूना आउटपुट: सुरक्षित React घटकों से तैयार। अपुष्ट विवरण प्लेसहोल्डर के रूप में चिह्नित हैं।",
    generateMockupImage: "AI लेआउट इमेज बनाएं",
    generatingMockupImage: "इमेज बनाई जा रही है…",
    downloadImage: "इमेज डाउनलोड करें",
    regenerateImage: "दोबारा बनाएं",
    desktop: "डेस्कटॉप",
    mobile: "मोबाइल",
    clearDialogTitle: "सहेजा गया सारा डेटा साफ़ करें?",
    clearDialogDesc:
      "इससे ब्राउज़र में सहेजा गया अनुरोध, जवाब, संपादन, प्रश्न और प्रीव्यू हट जाएगा।",
    cancel: "रद्द करें",
    retry: "पुनः प्रयास करें",
  },
};

export const UI_MESSAGE_KEYS = Object.keys(EN_MESSAGES) as (keyof UiMessages)[];
