import { AppLanguage, CareRole } from '../types/famivelle';

export interface OnboardingStrings {
  stepOf: (step: number, total: number) => string;
  skipToSetup: string;
  skipAll: string;
  back: string;
  next: string;
  finish: string;
  replayIntro: string;
  slide1Eyebrow: string;
  slide1Title: string;
  slide1Desc: string;
  slide1Points: [string, string, string];
  slide2Eyebrow: string;
  slide2Title: string;
  slide2Desc: string;
  slide2Points: [string, string, string];
  slide2SeniorCaption: string;
  planEyebrow: string;
  planTitle: string;
  planDesc: string;
  planAdaptiveNote: string;
  nameEyebrow: string;
  nameTitle: string;
  nameDesc: string;
  nameLabel: string;
  namePlaceholder: string;
  nameRequiredError: string;
  relationshipLabel: string;
  relationshipPlaceholder: string;
  ageLabel: string;
  agePlaceholder: string;
  householdLabel: string;
  householdPlaceholder: string;
  roleLabel: string;
  seniorToggleTitle: string;
  seniorToggleDesc: string;
  avatarEyebrow: string;
  avatarTitle: string;
  avatarDesc: string;
  colorLabel: string;
  surpriseMe: string;
  previewReadyLabel: string;
  defaultSelfRelationship: string;
  welcomeToast: (name: string) => string;
  roleOptions: Record<CareRole, string>;
}

const EN: OnboardingStrings = {
  stepOf: (s, t) => `Step ${s} of ${t}`,
  skipToSetup: 'Skip intro',
  skipAll: 'Explore later',
  back: 'Back',
  next: 'Continue',
  finish: 'Start with Famivelle',
  replayIntro: 'Welcome guide',
  slide1Eyebrow: 'Welcome to Famivelle',
  slide1Title: 'Warm daily care for you and the people you love',
  slide1Desc:
    'Keep medications, appointments, daily check-ins, and calm health logs together in one private space stored safely on your device.',
  slide1Points: [
    'Clear morning, afternoon, and evening medication reminders',
    'Shared family calendar for visits, refills, and care tasks',
    'Private by default — everything stays locally on your device',
  ],
  slide2Eyebrow: 'Connected & effortless',
  slide2Title: 'Live vitals from your phone and a calm Senior View',
  slide2Desc:
    'Sync heart rate and blood pressure with Apple Health or Health Connect, link family via invite code, and switch to a distraction-free Senior View anytime.',
  slide2Points: [
    'Permission-based sync with Apple Health & Android Health Connect',
    'Instant Family Invite Codes to keep everyone connected',
    'Simple, large-text Senior Mode for grandparents and older adults',
  ],
  slide2SeniorCaption: 'Calm, single-screen Senior Mode',
  planEyebrow: 'Personal or family',
  planTitle: 'How will you use Famivelle?',
  planDesc:
    'Choose a plan that fits today. Every screen adapts automatically, and you can switch anytime.',
  planAdaptiveNote:
    'Solo keeps every screen focused on just you. Family plans unlock invite codes, member switchers, and shared care.',
  nameEyebrow: 'Create your profile',
  nameTitle: 'What should we call you?',
  nameDesc:
    'Personalize your greeting and first profile. You can edit these details anytime.',
  nameLabel: 'Your name',
  namePlaceholder: 'e.g., Selin, Alex, Grandpa Joe',
  nameRequiredError: 'Please enter your name to continue.',
  relationshipLabel: 'Role in household (optional)',
  relationshipPlaceholder: 'e.g., Me, Mom, Caregiver',
  ageLabel: 'Age (optional)',
  agePlaceholder: 'e.g., 34',
  householdLabel: 'Family circle name (optional)',
  householdPlaceholder: 'e.g., Yılmaz Family, Home Circle',
  roleLabel: 'Profile type',
  seniorToggleTitle: 'Start in simple Senior View',
  seniorToggleDesc:
    'Larger buttons and a quiet single-screen layout focused only on today’s doses and vitals.',
  avatarEyebrow: 'Make it yours',
  avatarTitle: 'Pick your character & color',
  avatarDesc:
    'Choose from illustrated family characters, cute companions, painted portraits, or warm monograms.',
  colorLabel: 'Background color',
  surpriseMe: 'Surprise me',
  previewReadyLabel: 'Ready to begin',
  defaultSelfRelationship: 'Me',
  welcomeToast: (name) => `Welcome to Famivelle, ${name}!`,
  roleOptions: {
    organizer: 'Organizer',
    caregiver: 'Caregiver',
    assisted: 'Assisted / Senior',
    child: 'Child',
  },
};

const TR: OnboardingStrings = {
  stepOf: (s, t) => `Adım ${s} / ${t}`,
  skipToSetup: 'Tanıtımı geç',
  skipAll: 'Sonra kur',
  back: 'Geri',
  next: 'Devam Et',
  finish: 'Famivelle’e Başla',
  replayIntro: 'Tanıtım ekranı',
  slide1Eyebrow: 'Famivelle’e Hoş Geldiniz',
  slide1Title: 'Kendiniz ve sevdikleriniz için sıcak günlük sağlık takibi',
  slide1Desc:
    'İlaç saatleri, doktor randevuları, günlük durum kontrolleri ve sağlık kayıtlarını tamamen cihazınızda saklanan sade bir alanda toplayın.',
  slide1Points: [
    'Sabah, öğle ve akşam için net ilaç takibi ve hatırlatmalar',
    'Randevular, reçete yenilemeleri ve bakım görevleri için ortak takvim',
    'Tamamen yerel ve gizli — verileriniz sadece cihazınızda saklanır',
  ],
  slide2Eyebrow: 'Bağlantılı ve kolay',
  slide2Title: 'Telefondan canlı sağlık verileri ve sade Yaşlı Modu',
  slide2Desc:
    'Apple Sağlık veya Health Connect ile nabız ve tansiyon verilerini izinle aktarın, davet koduyla ailenizi bağlayın ve dilediğinizde tek ekranlı Yaşlı Modu’na geçin.',
  slide2Points: [
    'Apple Sağlık ve Android Health Connect ile izinli yerel veri aktarımı',
    'Aile bireylerini birbirine bağlayan pratik davet kodları',
    'Büyükler için iri yazılı, dikkat dağıtmayan sade Yaşlı Modu',
  ],
  slide2SeniorCaption: 'Büyükler için sade, tek ekranlı görünüm',
  planEyebrow: 'Tek kişi veya tüm aile',
  planTitle: 'Famivelle’i nasıl kullanacaksınız?',
  planDesc:
    'Size uygun planı seçin. Uygulamadaki tüm ekranlar seçiminize göre şekillenir ve planı istediğiniz zaman değiştirebilirsiniz.',
  planAdaptiveNote:
    'Tek Kişilik planda tüm ekranlar sadece size özel sadeleşir. Aile planlarında davet kodları ve ortak takip açılır.',
  nameEyebrow: 'Profilinizi oluşturun',
  nameTitle: 'Size nasıl hitap edelim?',
  nameDesc:
    'İlk profilinizi ve karşılama ekranınızı kişiselleştirin. Bu bilgileri daha sonra istediğiniz zaman değiştirebilirsiniz.',
  nameLabel: 'Adınız',
  namePlaceholder: 'Örn. Zeynep, Uğur, Anneanne',
  nameRequiredError: 'Devam etmek için lütfen adınızı yazın.',
  relationshipLabel: 'Yakınlık / Rol (isteğe bağlı)',
  relationshipPlaceholder: 'Örn. Ben, Anne, Bakım Veren',
  ageLabel: 'Yaş (isteğe bağlı)',
  agePlaceholder: 'Örn. 34',
  householdLabel: 'Aile çemberi adı (isteğe bağlı)',
  householdPlaceholder: 'Örn. Yılmaz Ailesi, Evimiz',
  roleLabel: 'Profil türü',
  seniorToggleTitle: 'Sade Yaşlı Modu ile başla',
  seniorToggleDesc:
    'Büyük butonlar ve yalnızca bugünün ilaçları ile sağlık verilerine odaklanan sade tek ekran.',
  avatarEyebrow: 'Kişiselleştirin',
  avatarTitle: 'Karakterinizi ve renginizi seçin',
  avatarDesc:
    'Çizimli aile karakterleri, sevimli dostlar, sıcak portreler veya baş harfler arasından dilediğinizi seçin.',
  colorLabel: 'Arka plan rengi',
  surpriseMe: 'Rastgele seç',
  previewReadyLabel: 'Başlamaya hazır',
  defaultSelfRelationship: 'Ben',
  welcomeToast: (name) => `Famivelle’e hoş geldiniz, ${name}!`,
  roleOptions: {
    organizer: 'Yönetici',
    caregiver: 'Bakım Veren',
    assisted: 'Büyük / Destek Alan',
    child: 'Çocuk',
  },
};

const ES: OnboardingStrings = {
  stepOf: (s, t) => `Paso ${s} de ${t}`,
  skipToSetup: 'Saltar intro',
  skipAll: 'Explorar luego',
  back: 'Atrás',
  next: 'Continuar',
  finish: 'Empezar con Famivelle',
  replayIntro: 'Guía de bienvenida',
  slide1Eyebrow: 'Bienvenido a Famivelle',
  slide1Title: 'Cuidado diario cercano para ti y quienes más quieres',
  slide1Desc:
    'Reúne medicamentos, citas médicas, registros diarios y bienestar en un espacio privado guardado en tu dispositivo.',
  slide1Points: [
    'Recordatorios claros de medicación para mañana, tarde y noche',
    'Calendario compartido para citas, recargas y tareas de cuidado',
    'Privado por defecto: todos tus datos permanecen en tu dispositivo',
  ],
  slide2Eyebrow: 'Conectado y sencillo',
  slide2Title: 'Signos vitales desde tu teléfono y Modo Mayor simple',
  slide2Desc:
    'Sincroniza pulso y presión con Apple Health o Health Connect, une a tu familia con un código y activa el Modo Mayor cuando quieras.',
  slide2Points: [
    'Sincronización con permiso desde Apple Health y Health Connect',
    'Códigos de invitación para conectar perfiles familiares',
    'Modo Mayor con texto grande y pantalla única sin distracciones',
  ],
  slide2SeniorCaption: 'Modo Mayor simple en una sola pantalla',
  planEyebrow: 'Individual o familia',
  planTitle: '¿Cómo usarás Famivelle?',
  planDesc:
    'Elige el plan ideal para hoy. Todas las pantallas se adaptan automáticamente y puedes cambiar cuando quieras.',
  planAdaptiveNote:
    'El plan Solo mantiene todo enfocado en ti. Los planes Familia activan invitaciones y seguimiento compartido.',
  nameEyebrow: 'Crea tu perfil',
  nameTitle: '¿Cómo te llamas?',
  nameDesc:
    'Personaliza tu saludo y tu primer perfil. Podrás editar estos datos cuando quieras.',
  nameLabel: 'Tu nombre',
  namePlaceholder: 'Ej. Elena, Mateo, Abuela',
  nameRequiredError: 'Por favor, escribe tu nombre para continuar.',
  relationshipLabel: 'Rol en el hogar (opcional)',
  relationshipPlaceholder: 'Ej. Yo, Mamá, Cuidador',
  ageLabel: 'Edad (opcional)',
  agePlaceholder: 'Ej. 34',
  householdLabel: 'Nombre de la familia (opcional)',
  householdPlaceholder: 'Ej. Familia García',
  roleLabel: 'Tipo de perfil',
  seniorToggleTitle: 'Iniciar en Modo Mayor simple',
  seniorToggleDesc:
    'Botones grandes y una pantalla tranquila centrada solo en las dosis y signos vitales de hoy.',
  avatarEyebrow: 'Hazlo tuyo',
  avatarTitle: 'Elige tu personaje y color',
  avatarDesc:
    'Escoge entre personajes ilustrados, mascotas tiernas, retratos cálidos o iniciales.',
  colorLabel: 'Color de fondo',
  surpriseMe: 'Sorpréndeme',
  previewReadyLabel: 'Listo para empezar',
  defaultSelfRelationship: 'Yo',
  welcomeToast: (name) => `¡Bienvenido a Famivelle, ${name}!`,
  roleOptions: {
    organizer: 'Organizador',
    caregiver: 'Cuidador',
    assisted: 'Mayor / Asistido',
    child: 'Niño/a',
  },
};

const DE: OnboardingStrings = {
  stepOf: (s, t) => `Schritt ${s} von ${t}`,
  skipToSetup: 'Intro überspringen',
  skipAll: 'Später einrichten',
  back: 'Zurück',
  next: 'Weiter',
  finish: 'Mit Famivelle starten',
  replayIntro: 'Einführung',
  slide1Eyebrow: 'Willkommen bei Famivelle',
  slide1Title: 'Herzliche tägliche Pflege für dich und deine Liebsten',
  slide1Desc:
    'Halte Medikamente, Arzttermine, tägliche Check-ins und Gesundheitsdaten an einem ruhigen, privaten Ort auf deinem Gerät fest.',
  slide1Points: [
    'Übersichtliche Erinnerungen für morgens, mittags und abends',
    'Gemeinsamer Kalender für Termine, Nachbestellungen und Aufgaben',
    'Lokal und privat — deine Daten bleiben sicher auf deinem Gerät',
  ],
  slide2Eyebrow: 'Verbunden & einfach',
  slide2Title: 'Vitalwerte vom Handy und ruhiger Senioren-Modus',
  slide2Desc:
    'Synchronisiere Puls und Blutdruck mit Apple Health oder Health Connect, verbinde deine Familie per Code und nutze den einfachen Senioren-Modus.',
  slide2Points: [
    'Synchronisierung mit Einwilligung über Apple Health & Health Connect',
    'Einladungscodes für einen vernetzten Familienkreis',
    'Übersichtlicher Senioren-Modus mit großer Schrift',
  ],
  slide2SeniorCaption: 'Ruhiger Senioren-Modus auf einer Ansicht',
  planEyebrow: 'Allein oder als Familie',
  planTitle: 'Wie möchtest du Famivelle nutzen?',
  planDesc:
    'Wähle den passenden Plan. Alle Ansichten passen sich automatisch an und du kannst jederzeit wechseln.',
  planAdaptiveNote:
    'Solo hält alle Ansichten persönlich und schlicht. Familienpläne schalten Einladungen und gemeinsame Pflege frei.',
  nameEyebrow: 'Dein Profil erstellen',
  nameTitle: 'Wie dürfen wir dich nennen?',
  nameDesc:
    'Personalisiere deine Begrüßung und dein erstes Profil. Alles lässt sich später anpassen.',
  nameLabel: 'Dein Name',
  namePlaceholder: 'z. B. Hannah, Lukas, Oma Erna',
  nameRequiredError: 'Bitte gib deinen Namen ein, um fortzufahren.',
  relationshipLabel: 'Rolle im Haushalt (optional)',
  relationshipPlaceholder: 'z. B. Ich, Mama, Pflegeperson',
  ageLabel: 'Alter (optional)',
  agePlaceholder: 'z. B. 34',
  householdLabel: 'Familienname (optional)',
  householdPlaceholder: 'z. B. Familie Weber',
  roleLabel: 'Profiltyp',
  seniorToggleTitle: 'Im einfachen Senioren-Modus starten',
  seniorToggleDesc:
    'Große Schaltflächen und eine ruhige Einzelansicht nur für heutige Dosen und Vitalwerte.',
  avatarEyebrow: 'Mach es zu deinem',
  avatarTitle: 'Wähle deinen Charakter & deine Farbe',
  avatarDesc:
    'Wähle aus liebevollen Charakteren, niedlichen Begleitern, Porträts oder Monogrammen.',
  colorLabel: 'Hintergrundfarbe',
  surpriseMe: 'Zufällig wählen',
  previewReadyLabel: 'Bereit zum Start',
  defaultSelfRelationship: 'Ich',
  welcomeToast: (name) => `Willkommen bei Famivelle, ${name}!`,
  roleOptions: {
    organizer: 'Organisator',
    caregiver: 'Pflegeperson',
    assisted: 'Senior / Unterstützt',
    child: 'Kind',
  },
};

const FR: OnboardingStrings = {
  stepOf: (s, t) => `Étape ${s} sur ${t}`,
  skipToSetup: 'Passer l’intro',
  skipAll: 'Plus tard',
  back: 'Retour',
  next: 'Continuer',
  finish: 'Commencer avec Famivelle',
  replayIntro: 'Guide de bienvenue',
  slide1Eyebrow: 'Bienvenue sur Famivelle',
  slide1Title: 'Un suivi santé chaleureux pour vous et vos proches',
  slide1Desc:
    'Rassemblez médicaments, rendez-vous, bilans quotidiens et notes de santé dans un espace privé enregistré sur votre appareil.',
  slide1Points: [
    'Rappels clairs pour les prises du matin, de l’après-midi et du soir',
    'Calendrier partagé pour les visites, renouvellements et tâches',
    'Privé par défaut — vos données restent localement sur votre appareil',
  ],
  slide2Eyebrow: 'Connecté et simple',
  slide2Title: 'Constantes depuis votre téléphone et Mode Senior épuré',
  slide2Desc:
    'Synchronisez fréquence cardiaque et tension via Apple Santé ou Health Connect, reliez vos proches par code et activez le Mode Senior.',
  slide2Points: [
    'Synchronisation autorisée avec Apple Santé et Health Connect',
    'Codes d’invitation pour connecter toute la famille',
    'Mode Senior lisible et épuré sur un seul écran',
  ],
  slide2SeniorCaption: 'Mode Senior calme sur un seul écran',
  planEyebrow: 'Seul ou en famille',
  planTitle: 'Comment utiliserez-vous Famivelle ?',
  planDesc:
    'Choisissez la formule qui vous convient. Chaque écran s’adapte automatiquement et reste modifiable à tout moment.',
  planAdaptiveNote:
    'Le plan Solo garde une interface dédiée à vous seul. Les plans Famille activent les invitations et le suivi partagé.',
  nameEyebrow: 'Créez votre profil',
  nameTitle: 'Comment souhaitez-vous être appelé ?',
  nameDesc:
    'Personnalisez votre accueil et votre premier profil. Modifiable à tout moment.',
  nameLabel: 'Votre prénom',
  namePlaceholder: 'Ex. Camille, Hugo, Mamie',
  nameRequiredError: 'Veuillez saisir votre prénom pour continuer.',
  relationshipLabel: 'Rôle dans le foyer (facultatif)',
  relationshipPlaceholder: 'Ex. Moi, Maman, Aidant',
  ageLabel: 'Âge (facultatif)',
  agePlaceholder: 'Ex. 34',
  householdLabel: 'Nom du cercle familial (facultatif)',
  householdPlaceholder: 'Ex. Famille Martin',
  roleLabel: 'Type de profil',
  seniorToggleTitle: 'Démarrer en Mode Senior simple',
  seniorToggleDesc:
    'Grands boutons et écran unique dédié uniquement aux prises et constantes du jour.',
  avatarEyebrow: 'À votre image',
  avatarTitle: 'Choisissez votre avatar et votre couleur',
  avatarDesc:
    'Sélectionnez parmi nos personnages illustrés, compagnons mignons, portraits ou initiales.',
  colorLabel: 'Couleur de fond',
  surpriseMe: 'Au hasard',
  previewReadyLabel: 'Prêt à commencer',
  defaultSelfRelationship: 'Moi',
  welcomeToast: (name) => `Bienvenue sur Famivelle, ${name} !`,
  roleOptions: {
    organizer: 'Organisateur',
    caregiver: 'Aidant',
    assisted: 'Senior / Assisté',
    child: 'Enfant',
  },
};

const IT: OnboardingStrings = {
  stepOf: (s, t) => `Passaggio ${s} di ${t}`,
  skipToSetup: 'Salta intro',
  skipAll: 'Esplora dopo',
  back: 'Indietro',
  next: 'Continua',
  finish: 'Inizia con Famivelle',
  replayIntro: 'Guida iniziale',
  slide1Eyebrow: 'Benvenuto in Famivelle',
  slide1Title: 'Cura quotidiana serena per te e le persone che ami',
  slide1Desc:
    'Organizza farmaci, visite, check-in giornalieri e dati di salute in un unico spazio privato salvato sul tuo dispositivo.',
  slide1Points: [
    'Promemoria chiari per mattina, pomeriggio e sera',
    'Calendario condiviso per visite, ricette e attività di cura',
    'Privato per scelta: tutto resta in locale sul tuo dispositivo',
  ],
  slide2Eyebrow: 'Connesso e semplice',
  slide2Title: 'Parametri dal telefono e Modalità Senior essenziale',
  slide2Desc:
    'Sincronizza battito e pressione con Apple Salute o Health Connect, collega i familiari con un codice e passa alla Modalità Senior.',
  slide2Points: [
    'Sincronizzazione su consenso con Apple Salute e Health Connect',
    'Codici invito immediati per restare connessi in famiglia',
    'Modalità Senior con testo grande e schermata singola intuitiva',
  ],
  slide2SeniorCaption: 'Modalità Senior chiara in una schermata',
  planEyebrow: 'Personale o famiglia',
  planTitle: 'Come userai Famivelle?',
  planDesc:
    'Scegli il piano adatto oggi. Ogni schermata si adatta automaticamente e puoi cambiare quando vuoi.',
  planAdaptiveNote:
    'Solo mantiene ogni schermata dedicata a te. I piani Famiglia sbloccano inviti e cura condivisa.',
  nameEyebrow: 'Crea il tuo profilo',
  nameTitle: 'Come ti chiami?',
  nameDesc:
    'Personalizza il saluto e il tuo primo profilo. Potrai modificarli in qualsiasi momento.',
  nameLabel: 'Il tuo nome',
  namePlaceholder: 'Es. Giulia, Marco, Nonna Anna',
  nameRequiredError: 'Inserisci il tuo nome per continuare.',
  relationshipLabel: 'Ruolo in casa (opzionale)',
  relationshipPlaceholder: 'Es. Io, Mamma, Caregiver',
  ageLabel: 'Età (opzionale)',
  agePlaceholder: 'Es. 34',
  householdLabel: 'Nome del cerchio familiare (opzionale)',
  householdPlaceholder: 'Es. Famiglia Rossi',
  roleLabel: 'Tipo di profilo',
  seniorToggleTitle: 'Avvia in Modalità Senior semplice',
  seniorToggleDesc:
    'Pulsanti grandi e una schermata tranquilla dedicata solo alle dosi e ai parametri di oggi.',
  avatarEyebrow: 'Rendilo tuo',
  avatarTitle: 'Scegli il tuo personaggio e colore',
  avatarDesc:
    'Scegli tra personaggi illustrati, teneri compagni, ritratti caldi o monogrammi.',
  colorLabel: 'Colore di sfondo',
  surpriseMe: 'Sorprendimi',
  previewReadyLabel: 'Pronto per iniziare',
  defaultSelfRelationship: 'Io',
  welcomeToast: (name) => `Benvenuto in Famivelle, ${name}!`,
  roleOptions: {
    organizer: 'Organizzatore',
    caregiver: 'Caregiver',
    assisted: 'Senior / Assistito',
    child: 'Bambino/a',
  },
};

const PT: OnboardingStrings = {
  stepOf: (s, t) => `Passo ${s} de ${t}`,
  skipToSetup: 'Pular intro',
  skipAll: 'Explorar depois',
  back: 'Voltar',
  next: 'Continuar',
  finish: 'Começar no Famivelle',
  replayIntro: 'Guia de boas-vindas',
  slide1Eyebrow: 'Bem-vindo ao Famivelle',
  slide1Title: 'Cuidado diário acolhedor para você e quem você ama',
  slide1Desc:
    'Reúna medicamentos, consultas, check-ins diários e registros de saúde em um espaço privado salvo no seu dispositivo.',
  slide1Points: [
    'Lembretes claros de medicação para manhã, tarde e noite',
    'Calendário compartilhado para consultas, receitas e tarefas',
    'Privado por padrão — tudo fica armazenado localmente no aparelho',
  ],
  slide2Eyebrow: 'Conectado e fácil',
  slide2Title: 'Sinais vitais do celular e Modo Sênior simplificado',
  slide2Desc:
    'Sincronize batimentos e pressão via Apple Saúde ou Health Connect, conecte sua família por código e ative o Modo Sênior.',
  slide2Points: [
    'Sincronização autorizada com Apple Saúde e Health Connect',
    'Códigos de convite para manter a família conectada',
    'Modo Sênior com letras grandes e tela única sem distrações',
  ],
  slide2SeniorCaption: 'Modo Sênior calmo em tela única',
  planEyebrow: 'Individual ou família',
  planTitle: 'Como você vai usar o Famivelle?',
  planDesc:
    'Escolha o plano ideal para hoje. Todas as telas se adaptam automaticamente e você pode trocar quando quiser.',
  planAdaptiveNote:
    'O plano Individual mantém tudo focado em você. Os planos Família liberam convites e cuidado compartilhado.',
  nameEyebrow: 'Crie seu perfil',
  nameTitle: 'Como devemos chamar você?',
  nameDesc:
    'Personalize sua saudação e seu primeiro perfil. Você pode editar quando quiser.',
  nameLabel: 'Seu nome',
  namePlaceholder: 'Ex. Sofia, Lucas, Vovó Maria',
  nameRequiredError: 'Por favor, digite seu nome para continuar.',
  relationshipLabel: 'Papel na casa (opcional)',
  relationshipPlaceholder: 'Ex. Eu, Mãe, Cuidador',
  ageLabel: 'Idade (opcional)',
  agePlaceholder: 'Ex. 34',
  householdLabel: 'Nome da família (opcional)',
  householdPlaceholder: 'Ex. Família Silva',
  roleLabel: 'Tipo de perfil',
  seniorToggleTitle: 'Iniciar no Modo Sênior simples',
  seniorToggleDesc:
    'Botões grandes e tela única tranquila focada apenas nas doses e sinais vitais de hoje.',
  avatarEyebrow: 'Deixe com a sua cara',
  avatarTitle: 'Escolha seu personagem e cor',
  avatarDesc:
    'Selecione entre personagens ilustrados, bichinhos fofos, retratos acolhedores ou iniciais.',
  colorLabel: 'Cor de fundo',
  surpriseMe: 'Escolher aleatório',
  previewReadyLabel: 'Pronto para começar',
  defaultSelfRelationship: 'Eu',
  welcomeToast: (name) => `Bem-vindo ao Famivelle, ${name}!`,
  roleOptions: {
    organizer: 'Organizador',
    caregiver: 'Cuidador',
    assisted: 'Sênior / Assistido',
    child: 'Criança',
  },
};

const AR: OnboardingStrings = {
  stepOf: (s, t) => `الخطوة ${s} من ${t}`,
  skipToSetup: 'تخطي المقدمة',
  skipAll: 'لاحقاً',
  back: 'رجوع',
  next: 'متابعة',
  finish: 'ابدأ مع Famivelle',
  replayIntro: 'دليل الترحيب',
  slide1Eyebrow: 'مرحباً بك في Famivelle',
  slide1Title: 'رعاية يومية دافئة لك ولمن تحب',
  slide1Desc:
    'اجمع الأدوية والمواعيد والمتابعة اليومية وسجلات الصحة في مكان هادئ وخاص محفوظ محلياً على جهازك.',
  slide1Points: [
    'تذكيرات واضحة للأدوية صباحاً ومساءً',
    'تقويم مشترك للمواعيد وإعادة صرف الأدوية ومهام الرعاية',
    'خصوصية تامة — تبقى جميع بياناتك محلياً على جهازك',
  ],
  slide2Eyebrow: 'متصل وسهل الاستخدام',
  slide2Title: 'مؤشرات صحية من هاتفك ووضع كبار السن البسيط',
  slide2Desc:
    'زامن نبض القلب وضغط الدم عبر Apple Health أو Health Connect، اربط عائلتك برمز دعوة، وفعّل وضع كبار السن الهادئ.',
  slide2Points: [
    'مزامنة بإذنك مع Apple Health و Health Connect',
    'رموز دعوة سريعة لربط أفراد العائلة معاً',
    'وضع كبار السن بخط كبير وشاشة واحدة واضحة',
  ],
  slide2SeniorCaption: 'وضع كبار السن الهادئ بشاشة واحدة',
  planEyebrow: 'فردي أو عائلي',
  planTitle: 'كيف ستستخدم Famivelle؟',
  planDesc:
    'اختر الخطة المناسبة لك اليوم. تتكيف جميع الشاشات تلقائياً ويمكنك التغيير في أي وقت.',
  planAdaptiveNote:
    'الخطة الفردية تركز الشاشات عليك وحدك. الخطط العائلية تتيح رموز الدعوة والمتابعة المشتركة.',
  nameEyebrow: 'أنشئ ملفك الشخصي',
  nameTitle: 'بماذا نناديك؟',
  nameDesc:
    'خصص الترحيب وملفك الأول. يمكنك تعديل هذه البيانات لاحقاً في أي وقت.',
  nameLabel: 'اسمك',
  namePlaceholder: 'مثال: سارة، عمر، جدي',
  nameRequiredError: 'يرجى إدخال اسمك للمتابعة.',
  relationshipLabel: 'دورك في الأسرة (اختياري)',
  relationshipPlaceholder: 'مثال: أنا، أم، مقدم رعاية',
  ageLabel: 'العمر (اختياري)',
  agePlaceholder: 'مثال: 34',
  householdLabel: 'اسم دائرة العائلة (اختياري)',
  householdPlaceholder: 'مثال: عائلة أحمد',
  roleLabel: 'نوع الملف',
  seniorToggleTitle: 'البدء بوضع كبار السن البسيط',
  seniorToggleDesc:
    'أزرار كبيرة وشاشة واحدة هادئة تركز فقط على جرعات ومؤشرات اليوم.',
  avatarEyebrow: 'اختر طابعك',
  avatarTitle: 'اختر شخصيتك ولونك المفضل',
  avatarDesc:
    'اختر من بين شخصيات عائلية مرسومة ورفاق لطيفين وصور دافئة أو أحرف أولى.',
  colorLabel: 'لون الخلفية',
  surpriseMe: 'اختيار عشوائي',
  previewReadyLabel: 'جاهز للبدء',
  defaultSelfRelationship: 'أنا',
  welcomeToast: (name) => `مرحباً بك في Famivelle، ${name}!`,
  roleOptions: {
    organizer: 'منظّم',
    caregiver: 'مقدم رعاية',
    assisted: 'كبير سن / مستفيد',
    child: 'طفل',
  },
};

const MAP: Record<AppLanguage, OnboardingStrings> = {
  en: EN,
  tr: TR,
  es: ES,
  de: DE,
  fr: FR,
  it: IT,
  pt: PT,
  ar: AR,
};

export function getOnboardingStrings(lang: AppLanguage): OnboardingStrings {
  return MAP[lang] ?? EN;
}
