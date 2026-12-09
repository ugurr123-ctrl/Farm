import { AppLanguage, PlanTier } from '../types/famivelle';

export interface PlanTierCopy {
  name: string;
  tagline: string;
  limitLabel: string;
  features: string[];
}

export interface PlanStrings {
  whoIsUsingTitle: string;
  whoIsUsingSubtitle: string;
  switchProfileBtn: string;
  wholeFamilyTile: string;
  wholeFamilySub: string;
  addProfileTile: string;
  upgradeToAddTile: string;
  managePlanBtn: string;
  joinWithCodeBtn: string;
  continueBtn: string;
  seniorProfileLabel: string;
  standardProfileLabel: string;
  preferSeniorLabel: string;
  preferSeniorDesc: string;

  planModalTitle: string;
  planModalSubtitle: string;
  currentPlanLabel: string;
  recommendedLabel: string;
  selectPlanBtn: string;
  selectedPlanBtn: string;
  slotsUsage: (used: number, max: number) => string;
  limitReachedTitle: string;
  limitReachedDesc: (used: number, max: number, planName: string) => string;
  downgradeWarning: (current: number, nextMax: number) => string;
  localPlanNotice: string;
  toastPlanChanged: (planName: string, max: number) => string;
  toastLimitReached: (planName: string, max: number) => string;
  soloProfileTab: string;
  soloHeaderSub: string;
  soloHealthTitle: string;
  soloHealthSub: string;
  soloBannerTitle: string;
  soloBannerDesc: string;
  plans: Record<PlanTier, PlanTierCopy>;
}

const EN: PlanStrings = {
  whoIsUsingTitle: 'Who is using Famivelle?',
  whoIsUsingSubtitle: 'Choose a profile or select your care plan to add family members',
  switchProfileBtn: 'Profiles',
  wholeFamilyTile: 'All Family',
  wholeFamilySub: 'View everyone together',
  addProfileTile: 'Add Profile',
  upgradeToAddTile: 'Upgrade Plan',
  managePlanBtn: 'Change Plan',
  joinWithCodeBtn: 'Join with Invite Code',
  continueBtn: 'Continue',
  seniorProfileLabel: 'Simple Senior View',
  standardProfileLabel: 'Standard View',
  preferSeniorLabel: 'Open in simple Senior Mode',
  preferSeniorDesc: 'Automatically opens the large-text simple screen for this profile',

  planModalTitle: 'Choose your care plan',
  planModalSubtitle: 'Pick a single-person plan or a shared family plan — switch anytime',
  currentPlanLabel: 'Active Plan',
  recommendedLabel: 'Most Popular',
  selectPlanBtn: 'Switch to this plan',
  selectedPlanBtn: 'Current Plan',
  slotsUsage: (used, max) => `${used} / ${max} profiles`,
  limitReachedTitle: 'Profile limit reached',
  limitReachedDesc: (used, max, planName) =>
    `Your ${planName} plan includes ${max} profile(s) (${used} active). Upgrade to add more family members.`,
  downgradeWarning: (current, nextMax) =>
    `You currently have ${current} profiles. Existing profiles stay visible, but adding new ones requires up to ${nextMax} or upgrading.`,
  localPlanNotice: 'Local preview mode: plan changes take effect immediately on this device with no billing.',
  toastPlanChanged: (planName, max) => `Switched to ${planName} (${max} profiles)`,
  toastLimitReached: (planName, max) => `${planName} allows ${max} profile(s). Upgrade plan to add more.`,
  soloProfileTab: 'Profile',
  soloHeaderSub: 'Personal profile & daily care',
  soloHealthTitle: 'My Health & Heart Rate',
  soloHealthSub: 'Your latest measurements synced from your phone health app',
  soloBannerTitle: 'Solo Care Plan · 1 profile',
  soloBannerDesc: 'You are using Famivelle for yourself. Switch to a Family plan anytime to add relatives and invite codes.',
  plans: {
    solo: {
      name: 'Solo',
      tagline: 'Personal health & daily medications for one person',
      limitLabel: '1 profile',
      features: [
        '1 personal profile with custom avatar',
        'Daily medication schedule & reminders',
        'Phone Health sync & Senior Mode',
      ],
    },
    family: {
      name: 'Family',
      tagline: 'Connected care for your whole household',
      limitLabel: 'Up to 5 profiles',
      features: [
        'Up to 5 separate family profiles',
        'Family invite codes & live vitals overview',
        'Shared care tasks, calendar & Senior Mode',
      ],
    },
    extended: {
      name: 'Extended Family',
      tagline: 'Multi-generational care including grandparents & relatives',
      limitLabel: 'Up to 10 profiles',
      features: [
        'Up to 10 separate family profiles',
        'Unlimited invite codes & caregiver permissions',
        'Full health records & simple Senior Mode per profile',
      ],
    },
  },
};

const TR: PlanStrings = {
  whoIsUsingTitle: 'Kim kullanıyor?',
  whoIsUsingSubtitle: 'Bir profil seçin veya planınıza göre yeni aile üyeleri ekleyin',
  switchProfileBtn: 'Profiller',
  wholeFamilyTile: 'Tüm Aile',
  wholeFamilySub: 'Herkesi bir arada gör',
  addProfileTile: 'Profil Ekle',
  upgradeToAddTile: 'Planı Yükselt',
  managePlanBtn: 'Planı Değiştir',
  joinWithCodeBtn: 'Davet Koduyla Katıl',
  continueBtn: 'Devam Et',
  seniorProfileLabel: 'Sade Yaşlı Modu',
  standardProfileLabel: 'Standart Görünüm',
  preferSeniorLabel: 'Bu profil için sade Yaşlı Modu aç',
  preferSeniorDesc: 'Bu profil seçildiğinde otomatik olarak büyük yazılı sade ekran açılır',

  planModalTitle: 'Kullanım planını seçin',
  planModalSubtitle: 'İster tek kişi ister tüm aile — planınıza göre profil ekleyebilirsiniz',
  currentPlanLabel: 'Aktif Plan',
  recommendedLabel: 'En Popüler',
  selectPlanBtn: 'Bu plana geç',
  selectedPlanBtn: 'Mevcut Plan',
  slotsUsage: (used, max) => `${used} / ${max} profil`,
  limitReachedTitle: 'Profil limitine ulaşıldı',
  limitReachedDesc: (used, max, planName) =>
    `${planName} planınız ${max} profil hakkı sunar (${used} aktif). Daha fazla kişi eklemek için planınızı yükseltin.`,
  downgradeWarning: (current, nextMax) =>
    `Şu an ${current} profiliniz var. Mevcut profiller korunur ancak yeni kişi eklemek için ${nextMax} sınırında olmalı veya üst plana geçmelisiniz.`,
  localPlanNotice: 'Yerel önizleme: Plan değişiklikleri bu cihazda anında uygulanır, ödeme alınmaz.',
  toastPlanChanged: (planName, max) => `${planName} planına geçildi (${max} profil)`,
  toastLimitReached: (planName, max) => `${planName} planında en fazla ${max} kişi eklenebilir. Planı yükseltin.`,
  soloProfileTab: 'Profilim',
  soloHeaderSub: 'Kişisel profil ve günlük takip',
  soloHealthTitle: 'Sağlığım ve Kalp Atışım',
  soloHealthSub: 'Telefon sağlık uygulamanızdan gelen son ölçümleriniz',
  soloBannerTitle: 'Tek Kişilik Plan · 1 profil',
  soloBannerDesc: 'Famivelle’i kendiniz için kullanıyorsunuz. Ailenizi ve davet kodlarını eklemek için istediğiniz zaman Aile planına geçebilirsiniz.',
  plans: {
    solo: {
      name: 'Tek Kişilik',
      tagline: 'Sadece kendiniz için kişisel sağlık ve ilaç takibi',
      limitLabel: '1 profil',
      features: [
        '1 kişisel profil ve özel karakter seçimi',
        'Günlük ilaç takibi ve hatırlatıcılar',
        'Telefon Sağlık bağlantısı ve sade Yaşlı Modu',
      ],
    },
    family: {
      name: 'Aile',
      tagline: 'Tüm ev halkı için birbirine bağlı bakım',
      limitLabel: '5 profile kadar',
      features: [
        '5 ayrı aile profiline kadar ekleme',
        'Davet kodu ile bağlanma ve canlı sağlık özeti',
        'Ortak bakım görevleri, takvim ve Yaşlı Modu',
      ],
    },
    extended: {
      name: 'Geniş Aile',
      tagline: 'Büyükanne, büyükbaba ve yakın akrabalar dahil geniş bakım',
      limitLabel: '10 profile kadar',
      features: [
        '10 ayrı aile profiline kadar ekleme',
        'Sınırsız davet kodu ve bakım izinleri',
        'Her profil için ayrı kayıt ve sade Yaşlı Modu',
      ],
    },
  },
};

const ES: PlanStrings = {
  whoIsUsingTitle: '¿Quién usa Famivelle?',
  whoIsUsingSubtitle: 'Elige un perfil o selecciona tu plan para añadir familiares',
  switchProfileBtn: 'Perfiles',
  wholeFamilyTile: 'Toda la familia',
  wholeFamilySub: 'Ver a todos juntos',
  addProfileTile: 'Añadir perfil',
  upgradeToAddTile: 'Mejorar plan',
  managePlanBtn: 'Cambiar plan',
  joinWithCodeBtn: 'Unirse con código',
  continueBtn: 'Continuar',
  seniorProfileLabel: 'Modo Mayor simple',
  standardProfileLabel: 'Vista estándar',
  preferSeniorLabel: 'Abrir en Modo Mayor simple',
  preferSeniorDesc: 'Abre automáticamente la pantalla simple con texto grande para este perfil',

  planModalTitle: 'Elige tu plan',
  planModalSubtitle: 'Individual o para toda la familia — cambia de plan cuando quieras',
  currentPlanLabel: 'Plan activo',
  recommendedLabel: 'Más popular',
  selectPlanBtn: 'Cambiar a este plan',
  selectedPlanBtn: 'Plan actual',
  slotsUsage: (used, max) => `${used} / ${max} perfiles`,
  limitReachedTitle: 'Límite de perfiles alcanzado',
  limitReachedDesc: (used, max, planName) =>
    `Tu plan ${planName} incluye ${max} perfil(es) (${used} activos). Mejora tu plan para añadir más personas.`,
  downgradeWarning: (current, nextMax) =>
    `Tienes ${current} perfiles. Los existentes siguen visibles, pero añadir nuevos requiere máximo ${nextMax} o mejorar el plan.`,
  localPlanNotice: 'Vista previa local: los cambios de plan se aplican al instante sin cobros.',
  toastPlanChanged: (planName, max) => `Plan cambiado a ${planName} (${max} perfiles)`,
  toastLimitReached: (planName, max) => `${planName} permite ${max} perfil(es). Mejora el plan para añadir más.`,
  soloProfileTab: 'Perfil',
  soloHeaderSub: 'Perfil personal y cuidado diario',
  soloHealthTitle: 'Mi salud y pulso',
  soloHealthSub: 'Tus últimas mediciones sincronizadas desde tu teléfono',
  soloBannerTitle: 'Plan Individual · 1 perfil',
  soloBannerDesc: 'Usas Famivelle para ti. Cambia a un plan familiar cuando quieras añadir familiares y códigos de invitación.',
  plans: {
    solo: {
      name: 'Individual',
      tagline: 'Salud personal y medicación diaria para una persona',
      limitLabel: '1 perfil',
      features: [
        '1 perfil personal con avatar',
        'Horario de medicación y recordatorios',
        'Sincronización de salud y Modo Mayor',
      ],
    },
    family: {
      name: 'Familia',
      tagline: 'Cuidado conectado para todo el hogar',
      limitLabel: 'Hasta 5 perfiles',
      features: [
        'Hasta 5 perfiles familiares separados',
        'Códigos de invitación y signos vitales',
        'Tareas compartidas, calendario y Modo Mayor',
      ],
    },
    extended: {
      name: 'Familia Amplia',
      tagline: 'Cuidado multigeneracional con abuelos y familiares',
      limitLabel: 'Hasta 10 perfiles',
      features: [
        'Hasta 10 perfiles familiares separados',
        'Códigos de invitación y permisos de cuidado',
        'Registros completos y Modo Mayor por perfil',
      ],
    },
  },
};

const DE: PlanStrings = {
  whoIsUsingTitle: 'Wer nutzt Famivelle?',
  whoIsUsingSubtitle: 'Profil wählen oder Tarif anpassen, um Familienmitglieder hinzuzufügen',
  switchProfileBtn: 'Profile',
  wholeFamilyTile: 'Ganze Familie',
  wholeFamilySub: 'Alle gemeinsam anzeigen',
  addProfileTile: 'Profil hinzufügen',
  upgradeToAddTile: 'Tarif upgraden',
  managePlanBtn: 'Tarif ändern',
  joinWithCodeBtn: 'Mit Code beitreten',
  continueBtn: 'Weiter',
  seniorProfileLabel: 'Einfacher Seniorenmodus',
  standardProfileLabel: 'Standardansicht',
  preferSeniorLabel: 'Im einfachen Seniorenmodus öffnen',
  preferSeniorDesc: 'Öffnet für dieses Profil automatisch die große, einfache Ansicht',

  planModalTitle: 'Pflegetarif wählen',
  planModalSubtitle: 'Für Einzelpersonen oder die ganze Familie — jederzeit wechselbar',
  currentPlanLabel: 'Aktiver Tarif',
  recommendedLabel: 'Beliebt',
  selectPlanBtn: 'Tarif auswählen',
  selectedPlanBtn: 'Aktueller Tarif',
  slotsUsage: (used, max) => `${used} / ${max} Profile`,
  limitReachedTitle: 'Profillimit erreicht',
  limitReachedDesc: (used, max, planName) =>
    `Ihr Tarif ${planName} umfasst ${max} Profil(e) (${used} aktiv). Upgraden Sie für weitere Mitglieder.`,
  downgradeWarning: (current, nextMax) =>
    `Sie haben aktuell ${current} Profile. Bestehende bleiben sichtbar, neue erfordern max. ${nextMax} oder ein Upgrade.`,
  localPlanNotice: 'Lokale Vorschau: Tarifwechsel gelten sofort auf diesem Gerät ohne Kosten.',
  toastPlanChanged: (planName, max) => `Gewechselt zu ${planName} (${max} Profile)`,
  toastLimitReached: (planName, max) => `${planName} erlaubt ${max} Profil(e). Bitte Tarif upgraden.`,
  soloProfileTab: 'Profil',
  soloHeaderSub: 'Persönliches Profil & tägliche Pflege',
  soloHealthTitle: 'Meine Gesundheit & Puls',
  soloHealthSub: 'Ihre neuesten Messwerte aus der Gesundheits-App',
  soloBannerTitle: 'Einzelperson-Tarif · 1 Profil',
  soloBannerDesc: 'Sie nutzen Famivelle für sich allein. Wechseln Sie jederzeit zum Familientarif, um Angehörige hinzuzufügen.',
  plans: {
    solo: {
      name: 'Einzelperson',
      tagline: 'Persönliche Gesundheit und Medikamente für eine Person',
      limitLabel: '1 Profil',
      features: [
        '1 persönliches Profil mit Avatar',
        'Medikamentenplan und Erinnerungen',
        'Gesundheits-Sync und Seniorenmodus',
      ],
    },
    family: {
      name: 'Familie',
      tagline: 'Vernetzte Pflege für den ganzen Haushalt',
      limitLabel: 'Bis zu 5 Profile',
      features: [
        'Bis zu 5 getrennte Familienprofile',
        'Einladungscodes und Vitalwerte-Übersicht',
        'Gemeinsame Aufgaben, Kalender & Seniorenmodus',
      ],
    },
    extended: {
      name: 'Großfamilie',
      tagline: 'Mehrgenerationen-Pflege inklusive Großeltern',
      limitLabel: 'Bis zu 10 Profile',
      features: [
        'Bis zu 10 getrennte Familienprofile',
        'Unbegrenzte Einladungscodes & Berechtigungen',
        'Vollständige Akten & Seniorenmodus pro Profil',
      ],
    },
  },
};

const FR: PlanStrings = {
  whoIsUsingTitle: 'Qui utilise Famivelle ?',
  whoIsUsingSubtitle: 'Choisissez un profil ou sélectionnez votre formule pour ajouter des proches',
  switchProfileBtn: 'Profils',
  wholeFamilyTile: 'Toute la famille',
  wholeFamilySub: 'Voir tout le monde',
  addProfileTile: 'Ajouter un profil',
  upgradeToAddTile: 'Changer de formule',
  managePlanBtn: 'Changer de formule',
  joinWithCodeBtn: 'Rejoindre avec un code',
  continueBtn: 'Continuer',
  seniorProfileLabel: 'Mode Senior simple',
  standardProfileLabel: 'Vue standard',
  preferSeniorLabel: 'Ouvrir en Mode Senior simple',
  preferSeniorDesc: 'Ouvre automatiquement l’écran simple à grands textes pour ce profil',

  planModalTitle: 'Choisissez votre formule',
  planModalSubtitle: 'Pour une personne ou toute la famille — modifiable à tout moment',
  currentPlanLabel: 'Formule active',
  recommendedLabel: 'Populaire',
  selectPlanBtn: 'Choisir cette formule',
  selectedPlanBtn: 'Formule actuelle',
  slotsUsage: (used, max) => `${used} / ${max} profils`,
  limitReachedTitle: 'Limite de profils atteinte',
  limitReachedDesc: (used, max, planName) =>
    `Votre formule ${planName} inclut ${max} profil(s) (${used} actif(s)). Passez à une formule supérieure pour ajouter des membres.`,
  downgradeWarning: (current, nextMax) =>
    `Vous avez ${current} profils. Ils restent visibles, mais l’ajout nécessite max ${nextMax} ou une formule supérieure.`,
  localPlanNotice: 'Aperçu local : les changements de formule s’appliquent immédiatement sans facturation.',
  toastPlanChanged: (planName, max) => `Formule ${planName} activée (${max} profils)`,
  toastLimitReached: (planName, max) => `${planName} limite à ${max} profil(s). Passez à la formule supérieure.`,
  soloProfileTab: 'Profil',
  soloHeaderSub: 'Profil personnel et suivi quotidien',
  soloHealthTitle: 'Ma santé et fréquence cardiaque',
  soloHealthSub: 'Vos dernières mesures synchronisées depuis votre téléphone',
  soloBannerTitle: 'Formule Solo · 1 profil',
  soloBannerDesc: 'Vous utilisez Famivelle pour vous-même. Passez à une formule Famille à tout moment pour ajouter vos proches.',
  plans: {
    solo: {
      name: 'Solo',
      tagline: 'Suivi santé et médicaments pour une personne',
      limitLabel: '1 profil',
      features: [
        '1 profil personnel avec avatar',
        'Planning de médicaments et rappels',
        'Sync Santé mobile et Mode Senior',
      ],
    },
    family: {
      name: 'Famille',
      tagline: 'Suivi connecté pour tout le foyer',
      limitLabel: 'Jusqu’à 5 profils',
      features: [
        'Jusqu’à 5 profils familiaux séparés',
        'Codes d’invitation et constantes en direct',
        'Tâches partagées, calendrier et Mode Senior',
      ],
    },
    extended: {
      name: 'Grande Famille',
      tagline: 'Suivi multigénérationnel incluant les grands-parents',
      limitLabel: 'Jusqu’à 10 profils',
      features: [
        'Jusqu’à 10 profils familiaux séparés',
        'Codes d’invitation et autorisations',
        'Dossiers complets et Mode Senior par profil',
      ],
    },
  },
};

const IT: PlanStrings = {
  whoIsUsingTitle: 'Chi sta usando Famivelle?',
  whoIsUsingSubtitle: 'Scegli un profilo o seleziona il piano per aggiungere familiari',
  switchProfileBtn: 'Profili',
  wholeFamilyTile: 'Tutta la famiglia',
  wholeFamilySub: 'Visualizza tutti insieme',
  addProfileTile: 'Aggiungi profilo',
  upgradeToAddTile: 'Aggiorna piano',
  managePlanBtn: 'Cambia piano',
  joinWithCodeBtn: 'Unisciti con codice',
  continueBtn: 'Continua',
  seniorProfileLabel: 'Modalità Senior semplice',
  standardProfileLabel: 'Vista standard',
  preferSeniorLabel: 'Apri in Modalità Senior semplice',
  preferSeniorDesc: 'Apre automaticamente la schermata semplice con testo grande per questo profilo',

  planModalTitle: 'Scegli il tuo piano',
  planModalSubtitle: 'Per una persona o per tutta la famiglia — cambia quando vuoi',
  currentPlanLabel: 'Piano attivo',
  recommendedLabel: 'Più scelto',
  selectPlanBtn: 'Passa a questo piano',
  selectedPlanBtn: 'Piano attuale',
  slotsUsage: (used, max) => `${used} / ${max} profili`,
  limitReachedTitle: 'Limite profili raggiunto',
  limitReachedDesc: (used, max, planName) =>
    `Il piano ${planName} include ${max} profilo/i (${used} attivi). Passa a un piano superiore per aggiungere altri membri.`,
  downgradeWarning: (current, nextMax) =>
    `Hai ${current} profili. Quelli esistenti restano visibili, ma aggiungerne altri richiede max ${nextMax} o un upgrade.`,
  localPlanNotice: 'Anteprima locale: il cambio piano ha effetto immediato su questo dispositivo senza costi.',
  toastPlanChanged: (planName, max) => `Passato al piano ${planName} (${max} profili)`,
  toastLimitReached: (planName, max) => `${planName} consente ${max} profilo/i. Aggiorna il piano.`,
  soloProfileTab: 'Profilo',
  soloHeaderSub: 'Profilo personale e cura quotidiana',
  soloHealthTitle: 'La mia salute e battito',
  soloHealthSub: 'Le tue ultime misurazioni sincronizzate dal telefono',
  soloBannerTitle: 'Piano Singolo · 1 profilo',
  soloBannerDesc: 'Stai usando Famivelle per te. Passa a un piano Famiglia in qualsiasi momento per aggiungere familiari.',
  plans: {
    solo: {
      name: 'Singolo',
      tagline: 'Salute personale e farmaci quotidiani per una persona',
      limitLabel: '1 profilo',
      features: [
        '1 profilo personale con avatar',
        'Piano farmaci e promemoria giornalieri',
        'Sincronizzazione Salute e Modalità Senior',
      ],
    },
    family: {
      name: 'Famiglia',
      tagline: 'Cura connessa per tutta la casa',
      limitLabel: 'Fino a 5 profili',
      features: [
        'Fino a 5 profili familiari separati',
        'Codici invito e parametri vitali',
        'Attività condivise, calendario e Modalità Senior',
      ],
    },
    extended: {
      name: 'Famiglia Estesa',
      tagline: 'Cura multigenerazionale inclusi nonni e parenti',
      limitLabel: 'Fino a 10 profili',
      features: [
        'Fino a 10 profili familiari separati',
        'Codici invito e permessi di cura',
        'Cartelle complete e Modalità Senior per profilo',
      ],
    },
  },
};

const PT: PlanStrings = {
  whoIsUsingTitle: 'Quem está usando o Famivelle?',
  whoIsUsingSubtitle: 'Escolha um perfil ou selecione seu plano para adicionar familiares',
  switchProfileBtn: 'Perfis',
  wholeFamilyTile: 'Toda a família',
  wholeFamilySub: 'Ver todos juntos',
  addProfileTile: 'Adicionar perfil',
  upgradeToAddTile: 'Melhorar plano',
  managePlanBtn: 'Alterar plano',
  joinWithCodeBtn: 'Entrar com código',
  continueBtn: 'Continuar',
  seniorProfileLabel: 'Modo Sênior simples',
  standardProfileLabel: 'Visão padrão',
  preferSeniorLabel: 'Abrir no Modo Sênior simples',
  preferSeniorDesc: 'Abre automaticamente a tela simples com letras grandes para este perfil',

  planModalTitle: 'Escolha seu plano',
  planModalSubtitle: 'Individual ou para toda a família — mude quando quiser',
  currentPlanLabel: 'Plano ativo',
  recommendedLabel: 'Mais popular',
  selectPlanBtn: 'Mudar para este plano',
  selectedPlanBtn: 'Plano atual',
  slotsUsage: (used, max) => `${used} / ${max} perfis`,
  limitReachedTitle: 'Limite de perfis atingido',
  limitReachedDesc: (used, max, planName) =>
    `Seu plano ${planName} inclui ${max} perfil(is) (${used} ativos). Faça upgrade para adicionar mais pessoas.`,
  downgradeWarning: (current, nextMax) =>
    `Você tem ${current} perfis. Os atuais continuam visíveis, mas adicionar novos exige até ${nextMax} ou upgrade.`,
  localPlanNotice: 'Prévia local: mudanças de plano entram em vigor na hora sem cobranças.',
  toastPlanChanged: (planName, max) => `Alterado para ${planName} (${max} perfis)`,
  toastLimitReached: (planName, max) => `${planName} permite ${max} perfil(is). Melhore o plano para adicionar mais.`,
  soloProfileTab: 'Perfil',
  soloHeaderSub: 'Perfil pessoal e cuidado diário',
  soloHealthTitle: 'Minha saúde e batimentos',
  soloHealthSub: 'Suas últimas medições sincronizadas do aplicativo de saúde',
  soloBannerTitle: 'Plano Individual · 1 perfil',
  soloBannerDesc: 'Você está usando o Famivelle para si. Mude para um plano Família quando quiser adicionar familiares.',
  plans: {
    solo: {
      name: 'Individual',
      tagline: 'Saúde pessoal e medicamentos diários para uma pessoa',
      limitLabel: '1 perfil',
      features: [
        '1 perfil pessoal com avatar',
        'Agenda de medicamentos e lembretes',
        'Sincronização de Saúde e Modo Sênior',
      ],
    },
    family: {
      name: 'Família',
      tagline: 'Cuidado conectado para toda a casa',
      limitLabel: 'Até 5 perfis',
      features: [
        'Até 5 perfis familiares separados',
        'Códigos de convite e sinais vitais',
        'Tarefas compartilhadas, agenda e Modo Sênior',
      ],
    },
    extended: {
      name: 'Família Ampliada',
      tagline: 'Cuidado multigeracional com avós e parentes',
      limitLabel: 'Até 10 perfis',
      features: [
        'Até 10 perfis familiares separados',
        'Códigos de convite e permissões',
        'Registros completos e Modo Sênior por perfil',
      ],
    },
  },
};

const AR: PlanStrings = {
  whoIsUsingTitle: 'من يستخدم Famivelle؟',
  whoIsUsingSubtitle: 'اختر ملفاً شخصياً أو حدد خطتك لإضافة أفراد العائلة',
  switchProfileBtn: 'الملفات',
  wholeFamilyTile: 'كل العائلة',
  wholeFamilySub: 'عرض الجميع معاً',
  addProfileTile: 'إضافة ملف',
  upgradeToAddTile: 'ترقية الخطة',
  managePlanBtn: 'تغيير الخطة',
  joinWithCodeBtn: 'الانضمام برمز دعوة',
  continueBtn: 'متابعة',
  seniorProfileLabel: 'وضع كبار السن البسيط',
  standardProfileLabel: 'العرض العادي',
  preferSeniorLabel: 'الفتح بوضع كبار السن البسيط',
  preferSeniorDesc: 'يفتح الشاشة البسيطة بخط كبير تلقائياً لهذا الملف',

  planModalTitle: 'اختر خطة الرعاية',
  planModalSubtitle: 'لفرد واحد أو لكل العائلة — يمكنك التبديل في أي وقت',
  currentPlanLabel: 'الخطة الحالية',
  recommendedLabel: 'الأكثر شيوعاً',
  selectPlanBtn: 'اختيار هذه الخطة',
  selectedPlanBtn: 'الخطة الحالية',
  slotsUsage: (used, max) => `${used} / ${max} ملفات`,
  limitReachedTitle: 'تم الوصول للحد الأقصى للملفات',
  limitReachedDesc: (used, max, planName) =>
    `تتضمن خطة ${planName} عدد ${max} ملف (${used} نشط). قم بالترقية لإضافة المزيد من أفراد العائلة.`,
  downgradeWarning: (current, nextMax) =>
    `لديك حالياً ${current} ملفات. تبقى ظاهرة لكن الإضافة تتطلب حد ${nextMax} أو الترقية.`,
  localPlanNotice: 'معاينة محلية: تُطبق تغييرات الخطة فوراً على هذا الجهاز بدون رسوم.',
  toastPlanChanged: (planName, max) => `تم التبديل إلى خطة ${planName} (${max} ملفات)`,
  toastLimitReached: (planName, max) => `تسمح خطة ${planName} بـ ${max} ملف. قم بالترقية لإضافة المزيد.`,
  soloProfileTab: 'ملفي',
  soloHeaderSub: 'الملف الشخصي والرعاية اليومية',
  soloHealthTitle: 'صحتي ومعدل النبض',
  soloHealthSub: 'أحدث قياساتك المتزامنة من تطبيق الصحة على هاتفك',
  soloBannerTitle: 'خطة فردية · ملف واحد',
  soloBannerDesc: 'أنت تستخدم Famivelle لنفسك. يمكنك الترقية إلى خطة العائلة في أي وقت لإضافة أفراد ورموز دعوة.',
  plans: {
    solo: {
      name: 'فردي',
      tagline: 'متابعة صحية وأدوية يومية لشخص واحد',
      limitLabel: 'ملف واحد',
      features: [
        'ملف شخصي واحد مع صورة رمزية',
        'جدول أدوية وتذكيرات يومية',
        'مزامنة صحة الهاتف ووضع كبار السن',
      ],
    },
    family: {
      name: 'العائلة',
      tagline: 'رعاية متصلة لجميع أفراد المنزل',
      limitLabel: 'حتى 5 ملفات',
      features: [
        'حتى 5 ملفات عائلية منفصلة',
        'رموز دعوة وعرض المؤشرات الحيوية',
        'مهام مشتركة وتقويم ووضع كبار السن',
      ],
    },
    extended: {
      name: 'العائلة الممتدة',
      tagline: 'رعاية متعددة الأجيال تشمل الأجداد والأقارب',
      limitLabel: 'حتى 10 ملفات',
      features: [
        'حتى 10 ملفات عائلية منفصلة',
        'رموز دعوة غير محدودة وصلاحيات',
        'سجلات كاملة ووضع كبار السن لكل ملف',
      ],
    },
  },
};

const PLAN_DICT: Record<AppLanguage, PlanStrings> = {
  en: EN,
  tr: TR,
  es: ES,
  de: DE,
  fr: FR,
  it: IT,
  pt: PT,
  ar: AR,
};

export function getPlanStrings(language: AppLanguage): PlanStrings {
  return PLAN_DICT[language] ?? EN;
}
