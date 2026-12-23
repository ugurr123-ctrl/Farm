import type { AppLanguage } from "../types/famivelle";
const strings = {
  "Could not verify this operation. Check your connection and refresh.": {
    "en": "Could not verify this operation. Check your connection and refresh.",
    "tr": "İşlem doğrulanamadı. Bağlantıyı kontrol edin ve yenileyin.",
    "es": "No se pudo verificar la operación. Comprueba la conexión y actualiza.",
    "de": "Vorgang konnte nicht bestätigt werden. Prüfe die Verbindung und aktualisiere.",
    "fr": "Impossible de vérifier cette opération. Vérifiez la connexion et actualisez.",
    "it": "Impossibile verificare l’operazione. Controlla la connessione e aggiorna.",
    "pt": "Não foi possível verificar a operação. Confira a conexão e atualize.",
    "ar": "تعذر التحقق من العملية. تحقق من الاتصال وأعد التحميل."
  },
  "Secure family account": {
    "en": "Secure family account",
    "tr": "Güvenli aile hesabı",
    "es": "Cuenta familiar segura",
    "de": "Sicheres Familienkonto",
    "fr": "Compte familial sécurisé",
    "it": "Account famiglia sicuro",
    "pt": "Conta familiar segura",
    "ar": "حساب عائلي آمن"
  },
  "This area manages cloud family and medication records. Device health measurements and local records are never automatically uploaded.": {
    "en": "This area manages cloud family and medication records. Device health measurements and local records are never automatically uploaded.",
    "tr": "Bu bölüm sunucudaki aile ve ilaç kayıtları içindir. Cihazdaki sağlık ölçümleri ve yerel kayıtlar otomatik olarak yüklenmez.",
    "es": "Aquí gestionas la familia y los medicamentos en línea. Las mediciones y los registros locales nunca se suben automáticamente.",
    "de": "Hier verwaltest du Familien- und Medikamentendaten online. Gesundheitsmessungen und lokale Daten werden nie automatisch hochgeladen.",
    "fr": "Gérez ici la famille et les médicaments en ligne. Les mesures de santé et données locales ne sont jamais envoyées automatiquement.",
    "it": "Qui gestisci famiglia e farmaci online. Le misurazioni sanitarie e i dati locali non vengono caricati automaticamente.",
    "pt": "Gerencie a família e os medicamentos online. Medições de saúde e registros locais nunca são enviados automaticamente.",
    "ar": "يمكنك إدارة العائلة والأدوية عبر الإنترنت هنا. لا تُرفع القياسات الصحية والسجلات المحلية تلقائيًا."
  },
  "Email": {
    "en": "Email",
    "tr": "E-posta",
    "es": "Correo electrónico",
    "de": "E-Mail",
    "fr": "E-mail",
    "it": "Email",
    "pt": "E-mail",
    "ar": "البريد الإلكتروني"
  },
  "Create an account": {
    "en": "Create an account",
    "tr": "Yeni hesap oluştur",
    "es": "Crear una cuenta",
    "de": "Konto erstellen",
    "fr": "Créer un compte",
    "it": "Crea un account",
    "pt": "Criar uma conta",
    "ar": "إنشاء حساب"
  },
  "Check your email.": {
    "en": "Check your email.",
    "tr": "E-postanızı kontrol edin.",
    "es": "Revisa tu correo.",
    "de": "Prüfe dein E-Mail-Postfach.",
    "fr": "Vérifiez votre boîte mail.",
    "it": "Controlla la tua email.",
    "pt": "Confira seu e-mail.",
    "ar": "تحقق من بريدك الإلكتروني."
  },
  "Send verification code": {
    "en": "Send verification code",
    "tr": "Doğrulama kodu gönder",
    "es": "Enviar código de verificación",
    "de": "Bestätigungscode senden",
    "fr": "Envoyer le code de vérification",
    "it": "Invia il codice di verifica",
    "pt": "Enviar código de verificação",
    "ar": "إرسال رمز التحقق"
  },
  "Email verification code": {
    "en": "Email verification code",
    "tr": "E-posta doğrulama kodu",
    "es": "Código de verificación",
    "de": "E-Mail-Bestätigungscode",
    "fr": "Code de vérification",
    "it": "Codice di verifica email",
    "pt": "Código de verificação",
    "ar": "رمز التحقق بالبريد"
  },
  "Verify and sign in": {
    "en": "Verify and sign in",
    "tr": "Doğrula ve giriş yap",
    "es": "Verificar e iniciar sesión",
    "de": "Bestätigen und anmelden",
    "fr": "Vérifier et se connecter",
    "it": "Verifica e accedi",
    "pt": "Verificar e entrar",
    "ar": "التحقق وتسجيل الدخول"
  },
  "Change email": {
    "en": "Change email",
    "tr": "E-postayı değiştir",
    "es": "Cambiar correo",
    "de": "E-Mail ändern",
    "fr": "Modifier l’e-mail",
    "it": "Cambia email",
    "pt": "Alterar e-mail",
    "ar": "تغيير البريد الإلكتروني"
  },
  "Signed out.": {
    "en": "Signed out.",
    "tr": "Oturum kapatıldı.",
    "es": "Sesión cerrada.",
    "de": "Abgemeldet.",
    "fr": "Déconnexion réussie.",
    "it": "Disconnessione completata.",
    "pt": "Sessão encerrada.",
    "ar": "تم تسجيل الخروج."
  },
  "Signed out on this device; server revocation could not be verified.": {
    "en": "Signed out on this device; server revocation could not be verified.",
    "tr": "Bu cihazın oturumu kapatıldı; sunucu iptali doğrulanamadı.",
    "es": "Sesión cerrada en este dispositivo. No se pudo verificar la revocación en el servidor.",
    "de": "Auf diesem Gerät abgemeldet. Widerruf auf dem Server nicht bestätigt.",
    "fr": "Déconnecté sur cet appareil. Révocation serveur non confirmée.",
    "it": "Disconnesso su questo dispositivo. Revoca sul server non verificata.",
    "pt": "Sessão encerrada neste dispositivo. Revogação no servidor não confirmada.",
    "ar": "تم تسجيل الخروج من هذا الجهاز. تعذر التحقق من إلغاء الجلسة على الخادم."
  },
  "Clear saved session": {
    "en": "Clear saved session",
    "tr": "Kayıtlı oturumu kapat",
    "es": "Borrar sesión guardada",
    "de": "Gespeicherte Sitzung löschen",
    "fr": "Effacer la session enregistrée",
    "it": "Elimina sessione salvata",
    "pt": "Limpar sessão salva",
    "ar": "مسح الجلسة المحفوظة"
  },
  "Refresh": {
    "en": "Refresh",
    "tr": "Yenile",
    "es": "Actualizar",
    "de": "Aktualisieren",
    "fr": "Actualiser",
    "it": "Aggiorna",
    "pt": "Atualizar",
    "ar": "تحديث"
  },
  "Signed out locally; server revocation was not verified.": {
    "en": "Signed out locally; server revocation was not verified.",
    "tr": "Bu cihaz kapatıldı; sunucu iptali doğrulanamadı.",
    "es": "Sesión local cerrada. Revocación en el servidor no confirmada.",
    "de": "Lokal abgemeldet. Widerruf auf dem Server nicht bestätigt.",
    "fr": "Déconnexion locale. Révocation serveur non confirmée.",
    "it": "Disconnessione locale. Revoca sul server non verificata.",
    "pt": "Sessão local encerrada. Revogação no servidor não confirmada.",
    "ar": "تم تسجيل الخروج محليًا. لم يُؤكد إلغاء الجلسة على الخادم."
  },
  "Sign out": {
    "en": "Sign out",
    "tr": "Çıkış yap",
    "es": "Cerrar sesión",
    "de": "Abmelden",
    "fr": "Se déconnecter",
    "it": "Esci",
    "pt": "Sair",
    "ar": "تسجيل الخروج"
  },
  "My family": {
    "en": "My family",
    "tr": "Ailem",
    "es": "Mi familia",
    "de": "Meine Familie",
    "fr": "Ma famille",
    "it": "La mia famiglia",
    "pt": "Minha família",
    "ar": "عائلتي"
  },
  "Select family": {
    "en": "Select family",
    "tr": "Aile seçin",
    "es": "Seleccionar familia",
    "de": "Familie auswählen",
    "fr": "Choisir une famille",
    "it": "Seleziona famiglia",
    "pt": "Selecionar família",
    "ar": "اختر عائلة"
  },
  "Create family": {
    "en": "Create family",
    "tr": "Aile oluştur",
    "es": "Crear familia",
    "de": "Familie erstellen",
    "fr": "Créer une famille",
    "it": "Crea famiglia",
    "pt": "Criar família",
    "ar": "إنشاء عائلة"
  },
  "Join with code": {
    "en": "Join with code",
    "tr": "Kodla katıl",
    "es": "Unirse con código",
    "de": "Mit Code beitreten",
    "fr": "Rejoindre avec un code",
    "it": "Unisciti con codice",
    "pt": "Entrar com código",
    "ar": "الانضمام برمز"
  },
  "Your nickname": {
    "en": "Your nickname",
    "tr": "Görünen adınız",
    "es": "Tu nombre visible",
    "de": "Dein Anzeigename",
    "fr": "Votre nom affiché",
    "it": "Il tuo nome visibile",
    "pt": "Seu nome de exibição",
    "ar": "اسمك الظاهر"
  },
  "New family name": {
    "en": "New family name",
    "tr": "Yeni aile adı",
    "es": "Nombre de la nueva familia",
    "de": "Name der neuen Familie",
    "fr": "Nom de la nouvelle famille",
    "it": "Nome della nuova famiglia",
    "pt": "Nome da nova família",
    "ar": "اسم العائلة الجديدة"
  },
  "Invitation code": {
    "en": "Invitation code",
    "tr": "Davet kodu",
    "es": "Código de invitación",
    "de": "Einladungscode",
    "fr": "Code d’invitation",
    "it": "Codice d’invito",
    "pt": "Código de convite",
    "ar": "رمز الدعوة"
  },
  "Accept invitation": {
    "en": "Accept invitation",
    "tr": "Daveti kabul et",
    "es": "Aceptar invitación",
    "de": "Einladung annehmen",
    "fr": "Accepter l’invitation",
    "it": "Accetta invito",
    "pt": "Aceitar convite",
    "ar": "قبول الدعوة"
  },
  "Members and permissions": {
    "en": "Members and permissions",
    "tr": "Aile üyeleri ve izinler",
    "es": "Miembros y permisos",
    "de": "Mitglieder und Berechtigungen",
    "fr": "Membres et autorisations",
    "it": "Membri e permessi",
    "pt": "Membros e permissões",
    "ar": "الأعضاء والأذونات"
  },
  "(You)": {
    "en": "(You)",
    "tr": "(Siz)",
    "es": "(Tú)",
    "de": "(Du)",
    "fr": "(Vous)",
    "it": "(Tu)",
    "pt": "(Você)",
    "ar": "(أنت)"
  },
  "Medication plans and dose logs are shared.": {
    "en": "Medication plans and dose logs are shared.",
    "tr": "İlaç planı ve doz kaydı paylaşılıyor.",
    "es": "Se comparten planes y registros de dosis.",
    "de": "Medikamentenpläne und Dosisprotokolle werden geteilt.",
    "fr": "Les plans et prises de médicaments sont partagés.",
    "it": "Piani e registri delle dosi condivisi.",
    "pt": "Planos de medicamentos e doses compartilhados.",
    "ar": "تتم مشاركة خطط الأدوية وسجلات الجرعات."
  },
  "Partial sharing.": {
    "en": "Partial sharing.",
    "tr": "Kısmi paylaşım.",
    "es": "Uso compartido parcial.",
    "de": "Teilweise Freigabe.",
    "fr": "Partage partiel.",
    "it": "Condivisione parziale.",
    "pt": "Compartilhamento parcial.",
    "ar": "مشاركة جزئية."
  },
  "Sharing off.": {
    "en": "Sharing off.",
    "tr": "Paylaşım kapalı.",
    "es": "Uso compartido desactivado.",
    "de": "Freigabe aus.",
    "fr": "Partage désactivé.",
    "it": "Condivisione disattivata.",
    "pt": "Compartilhamento desativado.",
    "ar": "المشاركة متوقفة."
  },
  "Allow this person to read your cloud medication plans and dose logs? Health measurements remain private.": {
    "en": "Allow this person to read your cloud medication plans and dose logs? Health measurements remain private.",
    "tr": "Bu kişiye sunucudaki ilaç planlarınızı ve doz kayıtlarınızı okuma izni vermek istiyor musunuz? Sağlık ölçümleri paylaşılmaz.",
    "es": "¿Permitir a esta persona leer tus planes de medicamentos y registros de dosis en línea? Las mediciones de salud seguirán siendo privadas.",
    "de": "Darf diese Person deine Online-Medikamentenpläne und Dosisprotokolle lesen? Gesundheitsmessungen bleiben privat.",
    "fr": "Autoriser cette personne à lire vos plans de médicaments et historiques de prises en ligne ? Les mesures de santé restent privées.",
    "it": "Consentire a questa persona di leggere i piani dei farmaci e i registri delle dosi online? Le misurazioni sanitarie restano private.",
    "pt": "Permitir que esta pessoa leia seus planos e registros de doses online? As medições de saúde continuam privadas.",
    "ar": "هل تسمح لهذا الشخص بقراءة خطط الأدوية وسجلات الجرعات عبر الإنترنت؟ تظل القياسات الصحية خاصة."
  },
  "Revoke sharing": {
    "en": "Revoke sharing",
    "tr": "Paylaşımı durdur",
    "es": "Revocar permiso",
    "de": "Freigabe widerrufen",
    "fr": "Révoquer le partage",
    "it": "Revoca condivisione",
    "pt": "Revogar compartilhamento",
    "ar": "إلغاء المشاركة"
  },
  "Allow medication and dose sharing": {
    "en": "Allow medication and dose sharing",
    "tr": "İlaç ve doz paylaşımına izin ver",
    "es": "Permitir compartir medicamentos y dosis",
    "de": "Medikamente und Dosen freigeben",
    "fr": "Autoriser le partage des médicaments et prises",
    "it": "Consenti condivisione farmaci e dosi",
    "pt": "Permitir compartilhar medicamentos e doses",
    "ar": "السماح بمشاركة الأدوية والجرعات"
  },
  "View shared records": {
    "en": "View shared records",
    "tr": "Paylaşılan kayıtları görüntüle",
    "es": "Ver registros compartidos",
    "de": "Geteilte Daten ansehen",
    "fr": "Voir les données partagées",
    "it": "Visualizza dati condivisi",
    "pt": "Ver registros compartilhados",
    "ar": "عرض السجلات المشتركة"
  },
  "Close": {
    "en": "Close",
    "tr": "Kapat",
    "es": "Cerrar",
    "de": "Schließen",
    "fr": "Fermer",
    "it": "Chiudi",
    "pt": "Fechar",
    "ar": "إغلاق"
  },
  "Only records authorized when this request was made.": {
    "en": "Only records authorized when this request was made.",
    "tr": "Yalnızca bu sorguda izin verilen kayıtlar.",
    "es": "Solo registros autorizados en esta consulta.",
    "de": "Nur bei dieser Abfrage freigegebene Daten.",
    "fr": "Uniquement les données autorisées lors de cette demande.",
    "it": "Solo i dati autorizzati in questa richiesta.",
    "pt": "Apenas registros autorizados nesta consulta.",
    "ar": "السجلات المصرح بها في هذا الطلب فقط."
  },
  "No accessible shared records.": {
    "en": "No accessible shared records.",
    "tr": "Paylaşılan erişilebilir kayıt yok.",
    "es": "No hay registros compartidos accesibles.",
    "de": "Keine zugänglichen geteilten Daten.",
    "fr": "Aucune donnée partagée accessible.",
    "it": "Nessun dato condiviso accessibile.",
    "pt": "Nenhum registro compartilhado acessível.",
    "ar": "لا توجد سجلات مشتركة متاحة."
  },
  "Medication": {
    "en": "Medication",
    "tr": "İlaç",
    "es": "Medicamento",
    "de": "Medikament",
    "fr": "Médicament",
    "it": "Farmaco",
    "pt": "Medicamento",
    "ar": "دواء"
  },
  "Taken": {
    "en": "Taken",
    "tr": "Alındı",
    "es": "Tomada",
    "de": "Eingenommen",
    "fr": "Pris",
    "it": "Assunta",
    "pt": "Tomada",
    "ar": "تم التناول"
  },
  "Skipped": {
    "en": "Skipped",
    "tr": "Atlandı",
    "es": "Omitida",
    "de": "Ausgelassen",
    "fr": "Ignoré",
    "it": "Saltata",
    "pt": "Ignorada",
    "ar": "تم التخطي"
  },
  "Invite": {
    "en": "Invite",
    "tr": "Davet et",
    "es": "Invitar",
    "de": "Einladen",
    "fr": "Inviter",
    "it": "Invita",
    "pt": "Convidar",
    "ar": "دعوة"
  },
  "Valid for 48 hours, single use. Share only with the intended person.": {
    "en": "Valid for 48 hours, single use. Share only with the intended person.",
    "tr": "48 saat geçerli, tek kullanımlık. Yalnızca davet edeceğiniz kişiye iletin.",
    "es": "Válido 48 horas, de un solo uso. Compártelo solo con la persona invitada.",
    "de": "48 Stunden gültig, einmal verwendbar. Nur mit der eingeladenen Person teilen.",
    "fr": "Valable 48 heures, à usage unique. Partagez uniquement avec la personne invitée.",
    "it": "Valido 48 ore, monouso. Condividilo solo con la persona invitata.",
    "pt": "Válido por 48 horas, uso único. Compartilhe apenas com a pessoa convidada.",
    "ar": "صالح لمدة 48 ساعة وللاستخدام مرة واحدة. شاركه فقط مع الشخص المدعو."
  },
  "Code copied.": {
    "en": "Code copied.",
    "tr": "Kod kopyalandı.",
    "es": "Código copiado.",
    "de": "Code kopiert.",
    "fr": "Code copié.",
    "it": "Codice copiato.",
    "pt": "Código copiado.",
    "ar": "تم نسخ الرمز."
  },
  "Copy code": {
    "en": "Copy code",
    "tr": "Kodu kopyala",
    "es": "Copiar código",
    "de": "Code kopieren",
    "fr": "Copier le code",
    "it": "Copia codice",
    "pt": "Copiar código",
    "ar": "نسخ الرمز"
  },
  "Leaving may delete your records associated with this family. Continue?": {
    "en": "Leaving may delete your records associated with this family. Continue?",
    "tr": "Aileden ayrılmanız sunucudaki aileye bağlı kayıtlarınızı silebilir. Devam edilsin mi?",
    "es": "Al salir, pueden eliminarse tus registros asociados a esta familia. ¿Continuar?",
    "de": "Beim Austritt können deine Familiendaten gelöscht werden. Fortfahren?",
    "fr": "Quitter peut supprimer vos données liées à cette famille. Continuer ?",
    "it": "Uscendo potrebbero essere eliminati i dati legati a questa famiglia. Continuare?",
    "pt": "Sair pode excluir seus registros vinculados a esta família. Continuar?",
    "ar": "قد يؤدي المغادرة إلى حذف سجلاتك المرتبطة بهذه العائلة. هل تريد المتابعة؟"
  },
  "Leave family": {
    "en": "Leave family",
    "tr": "Aileden ayrıl",
    "es": "Salir de la familia",
    "de": "Familie verlassen",
    "fr": "Quitter la famille",
    "it": "Lascia famiglia",
    "pt": "Sair da família",
    "ar": "مغادرة العائلة"
  },
  "My medication plans": {
    "en": "My medication plans",
    "tr": "İlaç planlarım",
    "es": "Mis planes de medicamentos",
    "de": "Meine Medikamentenpläne",
    "fr": "Mes plans de médicaments",
    "it": "I miei piani dei farmaci",
    "pt": "Meus planos de medicamentos",
    "ar": "خطط أدويتي"
  },
  "Only records you explicitly add here are sent to the server.": {
    "en": "Only records you explicitly add here are sent to the server.",
    "tr": "Yalnızca buradan açıkça eklediğiniz kayıtlar sunucuya gönderilir.",
    "es": "Solo los registros que añadas aquí se envían al servidor.",
    "de": "Nur ausdrücklich hier hinzugefügte Daten werden gesendet.",
    "fr": "Seules les données que vous ajoutez ici sont envoyées au serveur.",
    "it": "Solo i dati che aggiungi qui vengono inviati al server.",
    "pt": "Apenas os registros que você adicionar aqui são enviados ao servidor.",
    "ar": "لا تُرسل إلى الخادم إلا السجلات التي تضيفها هنا صراحة."
  },
  "Edit": {
    "en": "Edit",
    "tr": "Düzenle",
    "es": "Editar",
    "de": "Bearbeiten",
    "fr": "Modifier",
    "it": "Modifica",
    "pt": "Editar",
    "ar": "تعديل"
  },
  "Delete this plan and potentially its dose records?": {
    "en": "Delete this plan and potentially its dose records?",
    "tr": "Bu ilaç planı ve bağlı doz kayıtları silinebilir. Devam?",
    "es": "¿Eliminar este plan y posiblemente sus registros de dosis?",
    "de": "Diesen Plan und eventuell die Dosisprotokolle löschen?",
    "fr": "Supprimer ce plan et éventuellement ses historiques de prises ?",
    "it": "Eliminare questo piano e gli eventuali registri delle dosi?",
    "pt": "Excluir este plano e possivelmente seus registros de doses?",
    "ar": "هل تريد حذف هذه الخطة وربما سجلات جرعاتها؟"
  },
  "Delete": {
    "en": "Delete",
    "tr": "Sil",
    "es": "Eliminar",
    "de": "Löschen",
    "fr": "Supprimer",
    "it": "Elimina",
    "pt": "Excluir",
    "ar": "حذف"
  },
  "Plan name": {
    "en": "Plan name",
    "tr": "İlaç planı adı",
    "es": "Nombre del plan",
    "de": "Planname",
    "fr": "Nom du plan",
    "it": "Nome del piano",
    "pt": "Nome do plano",
    "ar": "اسم الخطة"
  },
  "Medication label": {
    "en": "Medication label",
    "tr": "İlaç etiketi",
    "es": "Etiqueta del medicamento",
    "de": "Medikamentenbezeichnung",
    "fr": "Nom du médicament",
    "it": "Etichetta del farmaco",
    "pt": "Nome do medicamento",
    "ar": "اسم الدواء"
  },
  "Medication label (optional)": {
    "en": "Medication label (optional)",
    "tr": "İlaç etiketi (isteğe bağlı)",
    "es": "Etiqueta del medicamento (opcional)",
    "de": "Medikamentenbezeichnung (optional)",
    "fr": "Nom du médicament (facultatif)",
    "it": "Etichetta del farmaco (facoltativa)",
    "pt": "Nome do medicamento (opcional)",
    "ar": "اسم الدواء (اختياري)"
  },
  "Schedule": {
    "en": "Schedule",
    "tr": "Program",
    "es": "Horario",
    "de": "Zeitplan",
    "fr": "Programme",
    "it": "Programma",
    "pt": "Horário",
    "ar": "الجدول"
  },
  "Daily": {
    "en": "Daily",
    "tr": "Her gün",
    "es": "Cada día",
    "de": "Täglich",
    "fr": "Tous les jours",
    "it": "Ogni giorno",
    "pt": "Diariamente",
    "ar": "يوميًا"
  },
  "Selected days": {
    "en": "Selected days",
    "tr": "Seçili günler",
    "es": "Días seleccionados",
    "de": "Ausgewählte Tage",
    "fr": "Jours sélectionnés",
    "it": "Giorni selezionati",
    "pt": "Dias selecionados",
    "ar": "أيام محددة"
  },
  "As needed": {
    "en": "As needed",
    "tr": "Gerektiğinde",
    "es": "Según necesidad",
    "de": "Bei Bedarf",
    "fr": "Au besoin",
    "it": "Al bisogno",
    "pt": "Quando necessário",
    "ar": "عند الحاجة"
  },
  "Times (comma separated)": {
    "en": "Times (comma separated)",
    "tr": "Saatler (virgülle ayırın)",
    "es": "Horas (separadas por coma)",
    "de": "Uhrzeiten (durch Komma getrennt)",
    "fr": "Heures (séparées par des virgules)",
    "it": "Orari (separati da virgola)",
    "pt": "Horários (separados por vírgula)",
    "ar": "الأوقات (مفصولة بفواصل)"
  },
  "Update plan": {
    "en": "Update plan",
    "tr": "Planı güncelle",
    "es": "Actualizar plan",
    "de": "Plan aktualisieren",
    "fr": "Mettre à jour le plan",
    "it": "Aggiorna piano",
    "pt": "Atualizar plano",
    "ar": "تحديث الخطة"
  },
  "Add plan": {
    "en": "Add plan",
    "tr": "Planı ekle",
    "es": "Añadir plan",
    "de": "Plan hinzufügen",
    "fr": "Ajouter un plan",
    "it": "Aggiungi piano",
    "pt": "Adicionar plano",
    "ar": "إضافة خطة"
  },
  "Cancel": {
    "en": "Cancel",
    "tr": "Vazgeç",
    "es": "Cancelar",
    "de": "Abbrechen",
    "fr": "Annuler",
    "it": "Annulla",
    "pt": "Cancelar",
    "ar": "إلغاء"
  },
  "My dose logs": {
    "en": "My dose logs",
    "tr": "Doz kayıtlarım",
    "es": "Mis registros de dosis",
    "de": "Meine Dosisprotokolle",
    "fr": "Mes historiques de prises",
    "it": "I miei registri delle dosi",
    "pt": "Meus registros de doses",
    "ar": "سجلات جرعاتي"
  },
  "Delete dose log?": {
    "en": "Delete dose log?",
    "tr": "Doz kaydı silinsin mi?",
    "es": "¿Eliminar registro de dosis?",
    "de": "Dosisprotokoll löschen?",
    "fr": "Supprimer cet historique de prise ?",
    "it": "Eliminare il registro della dose?",
    "pt": "Excluir registro da dose?",
    "ar": "حذف سجل الجرعة؟"
  },
  "Choose medication": {
    "en": "Choose medication",
    "tr": "İlaç seçin",
    "es": "Elegir medicamento",
    "de": "Medikament auswählen",
    "fr": "Choisir un médicament",
    "it": "Scegli farmaco",
    "pt": "Escolher medicamento",
    "ar": "اختر دواء"
  },
  "Date": {
    "en": "Date",
    "tr": "Tarih",
    "es": "Fecha",
    "de": "Datum",
    "fr": "Date",
    "it": "Data",
    "pt": "Data",
    "ar": "التاريخ"
  },
  "Time": {
    "en": "Time",
    "tr": "Saat",
    "es": "Hora",
    "de": "Uhrzeit",
    "fr": "Heure",
    "it": "Ora",
    "pt": "Hora",
    "ar": "الوقت"
  },
  "Status": {
    "en": "Status",
    "tr": "Durum",
    "es": "Estado",
    "de": "Status",
    "fr": "Statut",
    "it": "Stato",
    "pt": "Status",
    "ar": "الحالة"
  },
  "Update dose": {
    "en": "Update dose",
    "tr": "Dozu güncelle",
    "es": "Actualizar dosis",
    "de": "Dosis aktualisieren",
    "fr": "Mettre à jour la prise",
    "it": "Aggiorna dose",
    "pt": "Atualizar dose",
    "ar": "تحديث الجرعة"
  },
  "Add dose log": {
    "en": "Add dose log",
    "tr": "Doz kaydı ekle",
    "es": "Añadir registro de dosis",
    "de": "Dosisprotokoll hinzufügen",
    "fr": "Ajouter un historique de prise",
    "it": "Aggiungi registro dose",
    "pt": "Adicionar registro de dose",
    "ar": "إضافة سجل جرعة"
  },
  "Delete cloud account": {
    "en": "Delete cloud account",
    "tr": "Bulut hesabını sil",
    "es": "Eliminar cuenta en línea",
    "de": "Cloud-Konto löschen",
    "fr": "Supprimer le compte en ligne",
    "it": "Elimina account online",
    "pt": "Excluir conta online",
    "ar": "حذف الحساب عبر الإنترنت"
  },
  "Permanently delete your cloud account, family membership, cloud medication plans and dose records. Local device records stay on this device. This cannot be undone.": {
    "en": "Permanently delete your cloud account, family membership, cloud medication plans and dose records. Local device records stay on this device. This cannot be undone.",
    "tr": "Bulut hesabınız, aile üyelikleriniz, buluttaki ilaç planlarınız ve doz kayıtlarınız kalıcı olarak silinir. Cihazdaki yerel kayıtlar korunur. Bu işlem geri alınamaz.",
    "es": "Elimina permanentemente tu cuenta, membresías, planes de medicamentos y registros de dosis en línea. Los datos locales permanecen en este dispositivo. No se puede deshacer.",
    "de": "Dein Cloud-Konto, Familienmitgliedschaften, Online-Medikamentenpläne und Dosisprotokolle werden dauerhaft gelöscht. Lokale Gerätedaten bleiben erhalten. Dies ist nicht rückgängig zu machen.",
    "fr": "Supprime définitivement votre compte, vos appartenances familiales, vos plans et historiques de prises en ligne. Les données locales restent sur cet appareil. Cette action est irréversible.",
    "it": "Elimina definitivamente account, appartenenze familiari, piani e registri delle dosi online. I dati locali restano sul dispositivo. Non è possibile annullare.",
    "pt": "Exclui permanentemente sua conta, vínculos familiares, planos de medicamentos e doses online. Os registros locais permanecem neste dispositivo. Não é possível desfazer.",
    "ar": "سيتم حذف حسابك وعضويات العائلة وخطط الأدوية وسجلات الجرعات عبر الإنترنت نهائيًا. ستبقى السجلات المحلية على الجهاز. لا يمكن التراجع عن هذا الإجراء."
  },
  "I understand that cloud account deletion is permanent.": {
    "en": "I understand that cloud account deletion is permanent.",
    "tr": "Bulut hesabı silme işleminin kalıcı olduğunu anladım.",
    "es": "Entiendo que eliminar mi cuenta es permanente.",
    "de": "Ich verstehe, dass die Kontolöschung dauerhaft ist.",
    "fr": "Je comprends que la suppression du compte est définitive.",
    "it": "Comprendo che l’eliminazione dell’account è definitiva.",
    "pt": "Entendo que a exclusão da conta é permanente.",
    "ar": "أفهم أن حذف الحساب عبر الإنترنت نهائي."
  },
  "Delete my cloud account permanently": {
    "en": "Delete my cloud account permanently",
    "tr": "Bulut hesabımı kalıcı olarak sil",
    "es": "Eliminar mi cuenta definitivamente",
    "de": "Mein Cloud-Konto dauerhaft löschen",
    "fr": "Supprimer définitivement mon compte",
    "it": "Elimina definitivamente il mio account",
    "pt": "Excluir minha conta permanentemente",
    "ar": "احذف حسابي عبر الإنترنت نهائيًا"
  },
  "Cloud account deleted. Local records were not deleted.": {
    "en": "Cloud account deleted. Local records were not deleted.",
    "tr": "Bulut hesabınız silindi. Cihazdaki yerel kayıtlar silinmedi.",
    "es": "Cuenta en línea eliminada. No se borraron los datos locales.",
    "de": "Cloud-Konto gelöscht. Lokale Daten wurden nicht gelöscht.",
    "fr": "Compte en ligne supprimé. Les données locales n’ont pas été supprimées.",
    "it": "Account online eliminato. I dati locali non sono stati cancellati.",
    "pt": "Conta online excluída. Os dados locais não foram excluídos.",
    "ar": "تم حذف الحساب عبر الإنترنت. لم تُحذف السجلات المحلية."
  },
  "Family organizers cannot leave directly.": {
    "en": "Family organizers cannot leave directly.",
    "tr": "Aile yöneticileri doğrudan aileden ayrılamaz.",
    "es": "Los administradores no pueden salir directamente.",
    "de": "Familienorganisatoren können nicht direkt austreten.",
    "fr": "Les responsables de famille ne peuvent pas quitter directement.",
    "it": "Gli organizzatori non possono lasciare direttamente.",
    "pt": "Organizadores da família não podem sair diretamente.",
    "ar": "لا يمكن لمنظمي العائلة المغادرة مباشرة."
  },
  "Confirm permanent account deletion?": {
    "en": "Confirm permanent account deletion?",
    "tr": "Hesabınızı kalıcı olarak silmeyi onaylıyor musunuz?",
    "es": "¿Confirmas la eliminación permanente de tu cuenta?",
    "de": "Dauerhafte Kontolöschung bestätigen?",
    "fr": "Confirmer la suppression définitive du compte ?",
    "it": "Confermi l’eliminazione definitiva dell’account?",
    "pt": "Confirma a exclusão permanente da conta?",
    "ar": "هل تؤكد حذف حسابك نهائيًا؟"
  }
} as const;
export type CloudFamilyKey = keyof typeof strings;
export function cloudFamilyString(language: AppLanguage, key: CloudFamilyKey): string {
 return strings[key][language] || strings[key].en;
}
export const cloudFamilyKeys = Object.keys(strings) as CloudFamilyKey[];
