import { AppLanguage } from '../types/famivelle';
import { CharacterCategory } from '../components/CharacterAvatarArt';

export interface CharacterPickerStrings {
  chooseCharacter: string;
  chooseCharacterSub: (count: number) => string;
  backdropColor: string;
  categories: Record<'all' | CharacterCategory, string>;
  emptyFamilyTitle: string;
  emptyFamilyDesc: string;
  addFirstMember: string;
  noMembersYetShort: string;
  addMemberFirstToast: string;
  startFresh: string;
  confirmStartFresh: string;
  loadDemoOptional: string;
  ageOptionalHint: string;
}

const CHAR_STRINGS: Record<AppLanguage, CharacterPickerStrings> = {
  en: {
    chooseCharacter: 'Choose a character',
    chooseCharacterSub: (count) =>
      `${count} characters across adults, seniors, kids, companions & portraits`,
    backdropColor: 'Background color',
    categories: {
      all: 'All',
      adults: 'Adults',
      seniors: 'Seniors',
      kids: 'Kids & Babies',
      companions: 'Cute Pets',
      portraits: 'Portraits',
      monograms: 'Initials',
    },
    emptyFamilyTitle: 'Start your family circle',
    emptyFamilyDesc:
      'No family members are added automatically. Add your loved ones manually and choose a favorite character for each person.',
    addFirstMember: 'Add first family member',
    noMembersYetShort: 'No family members yet',
    addMemberFirstToast: 'Please add a family member first',
    startFresh: 'Clear all data',
    confirmStartFresh: 'Confirm clear',
    loadDemoOptional: 'Load optional demo',
    ageOptionalHint: 'Optional',
  },
  tr: {
    chooseCharacter: 'Bir karakter seçin',
    chooseCharacterSub: (count) =>
      `Yetişkin, büyükanne/büyükbaba, çocuk, sevimli hayvan ve portrelerden ${count} karakter`,
    backdropColor: 'Arka plan rengi',
    categories: {
      all: 'Tümü',
      adults: 'Yetişkinler',
      seniors: 'Büyükler',
      kids: 'Çocuk & Bebek',
      companions: 'Sevimli Dostlar',
      portraits: 'Portreler',
      monograms: 'Baş Harfler',
    },
    emptyFamilyTitle: 'Aile çemberinizi oluşturun',
    emptyFamilyDesc:
      'Aile üyeleri otomatik eklenmez. Sevdiklerinizi kendiniz ekleyin ve her biri için dilediğiniz karakteri seçin.',
    addFirstMember: 'İlk aile üyesini ekle',
    noMembersYetShort: 'Henüz aile üyesi eklenmedi',
    addMemberFirstToast: 'Lütfen önce bir aile üyesi ekleyin',
    startFresh: 'Tüm verileri temizle',
    confirmStartFresh: 'Temizlemeyi onayla',
    loadDemoOptional: 'İsteğe bağlı örnek yükle',
    ageOptionalHint: 'İsteğe bağlı',
  },
  es: {
    chooseCharacter: 'Elige un personaje',
    chooseCharacterSub: (count) =>
      `${count} personajes entre adultos, mayores, niños, mascotas y retratos`,
    backdropColor: 'Color de fondo',
    categories: {
      all: 'Todos',
      adults: 'Adultos',
      seniors: 'Mayores',
      kids: 'Niños y bebés',
      companions: 'Mascotas',
      portraits: 'Retratos',
      monograms: 'Iniciales',
    },
    emptyFamilyTitle: 'Crea tu círculo familiar',
    emptyFamilyDesc:
      'No se añaden miembros automáticamente. Agrega a tu familia manualmente y elige el personaje que prefieran.',
    addFirstMember: 'Añadir primer miembro',
    noMembersYetShort: 'Aún no hay miembros',
    addMemberFirstToast: 'Añade primero un miembro de la familia',
    startFresh: 'Borrar todo',
    confirmStartFresh: 'Confirmar borrado',
    loadDemoOptional: 'Cargar demo opcional',
    ageOptionalHint: 'Opcional',
  },
  de: {
    chooseCharacter: 'Charakter wählen',
    chooseCharacterSub: (count) =>
      `${count} Charaktere: Erwachsene, Senioren, Kinder, niedliche Tiere & Porträts`,
    backdropColor: 'Hintergrundfarbe',
    categories: {
      all: 'Alle',
      adults: 'Erwachsene',
      seniors: 'Senioren',
      kids: 'Kinder & Babys',
      companions: 'Tiere',
      portraits: 'Porträts',
      monograms: 'Initialen',
    },
    emptyFamilyTitle: 'Starte deinen Familienkreis',
    emptyFamilyDesc:
      'Es werden keine Mitglieder automatisch hinzugefügt. Füge deine Familie selbst hinzu und wähle für jede Person einen Charakter.',
    addFirstMember: 'Erstes Mitglied hinzufügen',
    noMembersYetShort: 'Noch keine Mitglieder',
    addMemberFirstToast: 'Bitte füge zuerst ein Familienmitglied hinzu',
    startFresh: 'Alles löschen',
    confirmStartFresh: 'Löschen bestätigen',
    loadDemoOptional: 'Optionale Demo laden',
    ageOptionalHint: 'Optional',
  },
  fr: {
    chooseCharacter: 'Choisir un personnage',
    chooseCharacterSub: (count) =>
      `${count} personnages : adultes, seniors, enfants, animaux et portraits`,
    backdropColor: 'Couleur de fond',
    categories: {
      all: 'Tous',
      adults: 'Adultes',
      seniors: 'Seniors',
      kids: 'Enfants & bébés',
      companions: 'Animaux',
      portraits: 'Portraits',
      monograms: 'Initiales',
    },
    emptyFamilyTitle: 'Créez votre cercle familial',
    emptyFamilyDesc:
      'Aucun membre n’est ajouté automatiquement. Ajoutez vos proches manuellement et choisissez le personnage de votre choix.',
    addFirstMember: 'Ajouter un premier membre',
    noMembersYetShort: 'Aucun membre pour le moment',
    addMemberFirstToast: 'Veuillez d’abord ajouter un membre de la famille',
    startFresh: 'Tout effacer',
    confirmStartFresh: 'Confirmer',
    loadDemoOptional: 'Charger une démo optionnelle',
    ageOptionalHint: 'Optionnel',
  },
  it: {
    chooseCharacter: 'Scegli un personaggio',
    chooseCharacterSub: (count) =>
      `${count} personaggi tra adulti, anziani, bambini, animali e ritratti`,
    backdropColor: 'Colore di sfondo',
    categories: {
      all: 'Tutti',
      adults: 'Adulti',
      seniors: 'Anziani',
      kids: 'Bambini e bebè',
      companions: 'Animaletti',
      portraits: 'Ritratti',
      monograms: 'Iniziali',
    },
    emptyFamilyTitle: 'Inizia il tuo cerchio familiare',
    emptyFamilyDesc:
      'Nessun membro viene aggiunto automaticamente. Aggiungi i tuoi cari manualmente e scegli il personaggio preferito.',
    addFirstMember: 'Aggiungi primo membro',
    noMembersYetShort: 'Nessun membro aggiunto',
    addMemberFirstToast: 'Aggiungi prima un membro della famiglia',
    startFresh: 'Cancella tutto',
    confirmStartFresh: 'Conferma',
    loadDemoOptional: 'Carica demo opzionale',
    ageOptionalHint: 'Opzionale',
  },
  pt: {
    chooseCharacter: 'Escolha um personagem',
    chooseCharacterSub: (count) =>
      `${count} personagens entre adultos, idosos, crianças, bichinhos e retratos`,
    backdropColor: 'Cor de fundo',
    categories: {
      all: 'Todos',
      adults: 'Adultos',
      seniors: 'Idosos',
      kids: 'Crianças e bebês',
      companions: 'Bichinhos',
      portraits: 'Retratos',
      monograms: 'Iniciais',
    },
    emptyFamilyTitle: 'Comece seu círculo familiar',
    emptyFamilyDesc:
      'Nenhum membro é adicionado automaticamente. Adicione sua família manualmente e escolha o personagem favorito de cada um.',
    addFirstMember: 'Adicionar primeiro membro',
    noMembersYetShort: 'Nenhum membro ainda',
    addMemberFirstToast: 'Adicione um membro da família primeiro',
    startFresh: 'Limpar tudo',
    confirmStartFresh: 'Confirmar',
    loadDemoOptional: 'Carregar demo opcional',
    ageOptionalHint: 'Opcional',
  },
  ar: {
    chooseCharacter: 'اختر شخصية',
    chooseCharacterSub: (count) =>
      `${count} شخصية تشمل البالغين وكبار السن والأطفال والحيوانات اللطيفة والصور`,
    backdropColor: 'لون الخلفية',
    categories: {
      all: 'الكل',
      adults: 'البالغون',
      seniors: 'كبار السن',
      kids: 'الأطفال والرضع',
      companions: 'حيوانات لطيفة',
      portraits: 'صور مرسومة',
      monograms: 'أحرف',
    },
    emptyFamilyTitle: 'ابدأ دائرة عائلتك',
    emptyFamilyDesc:
      'لا تتم إضافة أفراد العائلة تلقائياً. أضف أحباءك بنفسك واختر الشخصية المفضلة لكل فرد.',
    addFirstMember: 'إضافة أول فرد في العائلة',
    noMembersYetShort: 'لا يوجد أفراد عائلة بعد',
    addMemberFirstToast: 'يرجى إضافة فرد من العائلة أولاً',
    startFresh: 'مسح جميع البيانات',
    confirmStartFresh: 'تأكيد المسح',
    loadDemoOptional: 'تحميل بيانات تجريبية اختيارية',
    ageOptionalHint: 'اختياري',
  },
};

export function getCharacterStrings(lang: AppLanguage): CharacterPickerStrings {
  return CHAR_STRINGS[lang] ?? CHAR_STRINGS.en;
}
