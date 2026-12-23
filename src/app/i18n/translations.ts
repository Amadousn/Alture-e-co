export type Language = "en" | "fr" | "it" | "ru";

export const LANGUAGES: { code: Language; label: string }[] = [
    { code: "en", label: "EN" },
    { code: "fr", label: "FR" },
    { code: "it", label: "IT" },
    { code: "ru", label: "RU" },
];

export const DEFAULT_LANGUAGE: Language = "en";

type Dictionary = {
    nav: {
        home: string;
        alturelock: string;
        journal: string;
        indicators: string;
        education: string;
        contact: string;
    };
    hero: {
        headline: string;
        headlineAccent: string;
        headlineSuffix: string;
        subtext: string;
    };
    offer: {
        alturelock: { label: string; title: string; description: string; cta: string };
        journal: { label: string; title: string; description: string; cta: string };
        education: { label: string; title: string; description: string; cta: string };
        indicators: { label: string; title: string; description: string; cta: string; available: string };
    };
    contact: {
        label: string;
        title: string;
        text: string;
        cta: string;
        email: string;
        location: string;
    };
    footer: {
        explore: string;
        legal: string;
        contact: string;
        home: string;
        alturelock: string;
        contactLink: string;
        education: string;
        privacyPolicy: string;
        termsOfService: string;
        disclaimer: string;
        rightsReserved: string;
    };
    education: {
        badge: string;
        headlineLine1: string;
        headlinePrefix: string;
        headlineAccent: string;
        subtext: string;
        requestAccess: string;
        exploreProgramme: string;
        dashboardHeading: string;
        usernameLabel: string;
        passwordLabel: string;
        enterButton: string;
        checkingButton: string;
        successMessage: string;
        errorIncorrect: string;
        errorGeneric: string;
    };
    mobile: { cockpit: string; logIn: string; workspace: string };
    entry: {
        headline: string;
        pillars: string;
        text: string;
        explore: string;
        enter: string;
        seeDemo: string;
        note: string;
        functions: { title: string; text: string }[];
        systems: string[];
        live: string;
        connecting: string;
        unavailable: string;
        previewCaption: string;
    };
    loginPage: { title: string; noAccount: string; tryDemo: string; or: string; explore: string; closed: string; requestAccess: string };
    alturelockLogin: {
        tagline: string;
        usernameLabel: string;
        passwordLabel: string;
        signInButton: string;
        signingInButton: string;
        errorDefault: string;
        errorGeneric: string;
        quote: string;
    };
};

export const translations: Record<Language, Dictionary> = {
    // English is the source of record for this site's copy and tone (confident,
    // direct, no corporate padding). Left untouched here; the other languages
    // are adapted to read the same way natively, not translated word-for-word.
    en: {
        nav: { home: "HOME", alturelock: "ALTURELOCK", journal: "JOURNAL", indicators: "INDICATORS", education: "EDUCATION", contact: "CONTACT" },
        hero: {
            headline: "For traders who follow their",
            headlineAccent: "rules",
            headlineSuffix: ".",
            subtext: "AltureLock, the Trading Journal, TradingView indicators and a structured trading programme. Read-only on your exchange. Every decision stays yours.",
        },
        offer: {
            alturelock: {
                label: "Trading Rules System",
                title: "AltureLock",
                description: "A structured workflow to prepare, execute, manage and review your trades.",
                cta: "Explore AltureLock",
            },
            journal: {
                label: "Free",
                title: "Trading Journal",
                description: "Record your trades, track your performance and review your trading decisions.",
                cta: "Explore the Journal",
            },
            education: {
                label: "Education",
                title: "Alture Education",
                description: "Structured trading education focused on market analysis, strategy development, execution, and risk management.",
                cta: "Explore Education →",
            },
            indicators: {
                label: "TradingView",
                title: "Alture Indicators",
                description: "Volume profile, footprint and order flow indicators, running on your own charts.",
                cta: "See the indicators",
                available: "Available on TradingView",
            },
        },
        contact: { label: "Contact", title: "Talk to the desk.", text: "For AltureLock access or education, write to us directly. We reply personally.", cta: "Write to us →", email: "Email", location: "Location" },
        footer: {
            explore: "Explore",
            legal: "Legal",
            contact: "Contact",
            home: "Home",
            alturelock: "AltureLock",
            contactLink: "Contact",
            education: "Education",
            privacyPolicy: "Privacy Policy",
            termsOfService: "Terms of Service",
            disclaimer: "Disclaimer",
            rightsReserved: "All rights reserved.",
        },
        education: {
            badge: "Alture Education",
            headlineLine1: "Trade with discipline.",
            headlinePrefix: "Learn from",
            headlineAccent: "traders who already do",
            subtext: "A private circle for people learning to trade crypto with structure, not guesswork. Mentorship, rules, and real access, built by someone who's in the room.",
            requestAccess: "Request Access",
            exploreProgramme: "Explore the programme",
            dashboardHeading: "Access your dashboard",
            usernameLabel: "Username",
            passwordLabel: "Password",
            enterButton: "Enter",
            checkingButton: "Checking...",
            successMessage: "You're in. There's nothing here yet, but you'll be the first to know when it opens.",
            errorIncorrect: "Incorrect username or password.",
            errorGeneric: "Something went wrong. Please try again.",
        },
        mobile: { cockpit: "AltureLock", logIn: "Log in", workspace: "Workspace" },
        entry: {
            headline: "Your copilot for consistent trading.",
            pillars: "Trading Rules. Risk Management. Trading Journal.",
            text: "AltureLock helps you structure your process, manage your risk and review your performance, one trade at a time.",
            explore: "Explore AltureLock",
            enter: "Enter your workspace",
            seeDemo: "See the demo",
            note: "No account needed to explore. It runs on a simulated account.",
            functions: [
                { title: "Trading Rules", text: "Plan the trade on the chart and confirm you are ready before you commit." },
                { title: "Risk Management", text: "Know your size, your risk and your reward before the trade is open." },
                { title: "Trading Journal", text: "Every finished trade is reviewed and recorded, so your results teach you something." },
            ],
            systems: ["Markets", "News", "Calendar", "Chart", "Journal"],
            live: "Bybit, live",
            connecting: "Connecting to the market…",
            unavailable: "Market data unavailable",
            previewCaption: "The AltureLock terminal, on a simulated trade",
        },
        loginPage: { title: "Log in", noAccount: "No account?", tryDemo: "Try the demo", or: "or", explore: "explore AltureLock", closed: "Access is not open yet.", requestAccess: "Request access" },
        alturelockLogin: {
            tagline: "Your Co-Pilot",
            usernameLabel: "Username",
            passwordLabel: "Password",
            signInButton: "Sign In",
            signingInButton: "Signing In...",
            errorDefault: "Incorrect username or password.",
            errorGeneric: "Something went wrong. Please try again.",
            quote: "Ten years of experience does not stop a broken rule. Under pressure, everyone is human, not a machine. This is not about being a beginner or being profitable. It is about staying disciplined when it matters most.",
        },
    },
    fr: {
        nav: { home: "ACCUEIL", alturelock: "ALTURELOCK", journal: "JOURNAL", indicators: "INDICATEURS", education: "FORMATION", contact: "CONTACT" },
        hero: {
            headline: "Pour les traders qui respectent leurs",
            headlineAccent: "règles",
            headlineSuffix: ".",
            subtext: "AltureLock, le Trading Journal, des indicateurs TradingView et une formation structurée. En lecture seule sur votre exchange : chaque décision reste la vôtre.",
        },
        offer: {
            alturelock: {
                label: "Système de règles de trading",
                title: "AltureLock",
                description: "Un parcours structuré pour préparer, exécuter, gérer et analyser vos trades.",
                cta: "Découvrir AltureLock",
            },
            journal: {
                label: "Gratuit",
                title: "Journal de trading",
                description: "Enregistrez vos trades, suivez vos performances et revoyez vos décisions de trading.",
                cta: "Découvrir le journal",
            },
            education: {
                label: "Formation",
                title: "Alture Education",
                description: "Une formation au trading structurée : analyse de marché, construction de stratégie, exécution et gestion du risque.",
                cta: "Découvrir la formation →",
            },
            indicators: {
                label: "TradingView",
                title: "Alture Indicators",
                description: "Volume profile, footprint et order flow, directement sur vos propres graphiques.",
                cta: "Voir les indicateurs",
                available: "Disponible sur TradingView",
            },
        },
        contact: { label: "Contact", title: "Parlons-en.", text: "Une question sur AltureLock ou sur la formation ? Écrivez-nous, nous vous répondons personnellement.", cta: "Nous écrire →", email: "Email", location: "Adresse" },
        footer: {
            explore: "Explorer",
            legal: "Mentions légales",
            contact: "Contact",
            home: "Accueil",
            alturelock: "AltureLock",
            contactLink: "Contact",
            education: "Formation",
            privacyPolicy: "Politique de confidentialité",
            termsOfService: "Conditions d'utilisation",
            disclaimer: "Avertissement sur les risques",
            rightsReserved: "Tous droits réservés.",
        },
        education: {
            badge: "Alture Education",
            headlineLine1: "Tradez avec discipline.",
            headlinePrefix: "Apprenez auprès de",
            headlineAccent: "traders qui le font déjà",
            subtext: "Un cercle privé pour celles et ceux qui apprennent à trader la crypto avec méthode, pas au hasard. Mentorat, règles et un accès réel, construit par quelqu'un qui est sur le terrain.",
            requestAccess: "Demander l'Accès",
            exploreProgramme: "Découvrir le programme",
            dashboardHeading: "Accédez à votre espace",
            usernameLabel: "Nom d'utilisateur",
            passwordLabel: "Mot de passe",
            enterButton: "Entrer",
            checkingButton: "Vérification...",
            successMessage: "Vous y êtes. Il n'y a rien ici pour l'instant, mais vous serez la première informée à l'ouverture.",
            errorIncorrect: "Nom d'utilisateur ou mot de passe incorrect.",
            errorGeneric: "Une erreur est survenue. Merci de réessayer.",
        },
        mobile: { cockpit: "AltureLock", logIn: "Connexion", workspace: "Mon espace" },
        entry: {
            headline: "Votre copilote pour trader avec régularité.",
            pillars: "Vos règles. Votre risque. Votre journal.",
            text: "Préparez vos trades, gardez votre risque sous contrôle et comprenez vos résultats, un trade à la fois.",
            explore: "Découvrir AltureLock",
            enter: "Accéder à votre espace",
            seeDemo: "Voir la démo",
            note: "Pas besoin de compte : la démo utilise de l'argent fictif.",
            functions: [
                { title: "Règles de trading", text: "Posez votre plan sur le graphique et vérifiez qu'il respecte vos règles avant d'entrer." },
                { title: "Gestion du risque", text: "Sachez combien vous risquez et combien vous visez avant d'ouvrir la position." },
                { title: "Journal de trading", text: "Revenez sur chaque trade terminé pour voir ce qui marche et ce qu'il faut corriger." },
            ],
            systems: ["Marchés", "Actualités", "Calendrier", "Graphique", "Journal"],
            live: "Bybit, en direct",
            connecting: "Connexion au marché…",
            unavailable: "Données de marché indisponibles",
            previewCaption: "Le terminal AltureLock, avec un trade fictif",
        },
        loginPage: { title: "Connexion", noAccount: "Pas de compte ?", tryDemo: "Essayer la démo", or: "ou", explore: "découvrir AltureLock", closed: "L'accès n'est pas encore ouvert.", requestAccess: "Demander un accès" },
        alturelockLogin: {
            tagline: "Votre copilote",
            usernameLabel: "Nom d'utilisateur",
            passwordLabel: "Mot de passe",
            signInButton: "Se connecter",
            signingInButton: "Connexion...",
            errorDefault: "Nom d'utilisateur ou mot de passe incorrect.",
            errorGeneric: "Une erreur est survenue. Merci de réessayer.",
            quote: "Même après dix ans d'expérience, il arrive de ne pas respecter ses propres règles. Sous pression, personne n'est une machine. Débutant ou déjà rentable, le plus dur est de rester discipliné quand ça compte vraiment.",
        },
    },
    it: {
        nav: { home: "HOME", alturelock: "ALTURELOCK", journal: "DIARIO", indicators: "INDICATORI", education: "FORMAZIONE", contact: "CONTATTI" },
        hero: {
            headline: "Per i trader che rispettano le proprie",
            headlineAccent: "regole",
            headlineSuffix: ".",
            subtext: "AltureLock, il diario di trading, gli indicatori per TradingView e un percorso di formazione completo. Sola lettura sul tuo exchange: a decidere sei sempre tu.",
        },
        offer: {
            alturelock: {
                label: "Sistema di regole di trading",
                title: "AltureLock",
                description: "Un percorso strutturato per preparare, eseguire, gestire e rivedere le tue operazioni.",
                cta: "Scopri AltureLock",
            },
            journal: {
                label: "Gratis",
                title: "Diario di trading",
                description: "Registra le tue operazioni, monitora le performance e rivedi le tue decisioni di trading.",
                cta: "Scopri il diario",
            },
            education: {
                label: "Formazione",
                title: "Alture Education",
                description: "Formazione al trading strutturata: analisi di mercato, sviluppo della strategia, esecuzione e gestione del rischio.",
                cta: "Scopri la formazione →",
            },
            indicators: {
                label: "TradingView",
                title: "Alture Indicators",
                description: "Volume profile, footprint e order flow, direttamente sui tuoi grafici.",
                cta: "Scopri gli indicatori",
                available: "Disponibile su TradingView",
            },
        },
        contact: { label: "Contatti", title: "Parliamone.", text: "Hai una domanda su AltureLock o sulla formazione? Scrivici, ti rispondiamo personalmente.", cta: "Scrivici →", email: "Email", location: "Sede" },
        footer: {
            explore: "Esplora",
            legal: "Note legali",
            contact: "Contatti",
            home: "Home",
            alturelock: "AltureLock",
            contactLink: "Contatti",
            education: "Formazione",
            privacyPolicy: "Informativa sulla privacy",
            termsOfService: "Termini di servizio",
            disclaimer: "Avvertenza sui rischi",
            rightsReserved: "Tutti i diritti riservati.",
        },
        education: {
            badge: "Alture Education",
            headlineLine1: "Fai trading con disciplina.",
            headlinePrefix: "Impara da",
            headlineAccent: "chi lo fa già",
            subtext: "Una community privata per chi impara il trading crypto con metodo, non a caso. Mentorship, regole e accesso reale, direttamente da chi il trading lo vive ogni giorno.",
            requestAccess: "Richiedi l'accesso",
            exploreProgramme: "Scopri il programma",
            dashboardHeading: "Accedi alla tua area riservata",
            usernameLabel: "Nome utente",
            passwordLabel: "Password",
            enterButton: "Entra",
            checkingButton: "Verifica in corso...",
            successMessage: "Sei dentro. Per ora non c'è ancora nulla, ma sarai la prima a saperlo quando aprirà.",
            errorIncorrect: "Nome utente o password errati.",
            errorGeneric: "Qualcosa è andato storto. Riprova.",
        },
        mobile: { cockpit: "AltureLock", logIn: "Accedi", workspace: "Il mio spazio" },
        entry: {
            headline: "Il tuo copilota per un trading più costante.",
            pillars: "Le tue regole. Il tuo rischio. Il tuo diario.",
            text: "Prepara ogni trade, tieni il rischio sotto controllo e capisci i tuoi risultati, un trade alla volta.",
            explore: "Scopri AltureLock",
            enter: "Entra nel tuo spazio",
            seeDemo: "Guarda la demo",
            note: "Non serve un account: la demo usa denaro virtuale.",
            functions: [
                { title: "Regole di trading", text: "Definisci il piano sul grafico e controlla che rispetti le tue regole prima di entrare." },
                { title: "Gestione del rischio", text: "Sai quanto rischi e a quanto punti prima di aprire la posizione." },
                { title: "Diario di trading", text: "Rivedi ogni trade chiuso per capire cosa funziona e cosa correggere." },
            ],
            systems: ["Mercati", "Notizie", "Calendario", "Grafico", "Diario"],
            live: "Bybit, in tempo reale",
            connecting: "Connessione al mercato…",
            unavailable: "Dati di mercato non disponibili",
            previewCaption: "Il terminale AltureLock con un trade simulato",
        },
        loginPage: { title: "Accesso", noAccount: "Non hai un account?", tryDemo: "Prova la demo", or: "oppure", explore: "scopri AltureLock", closed: "L'accesso non è ancora aperto.", requestAccess: "Richiedi l'accesso" },
        alturelockLogin: {
            tagline: "Il tuo copilota",
            usernameLabel: "Nome utente",
            passwordLabel: "Password",
            signInButton: "Accedi",
            signingInButton: "Accesso in corso...",
            errorDefault: "Nome utente o password errati.",
            errorGeneric: "Qualcosa è andato storto. Riprova.",
            quote: "Anche dopo dieci anni di esperienza capita di non rispettare le proprie regole. Sotto pressione nessuno è una macchina. Che tu sia agli inizi o già in profitto, il difficile è restare disciplinati quando conta davvero.",
        },
    },
    ru: {
        nav: { home: "ГЛАВНАЯ", alturelock: "ALTURELOCK", journal: "ДНЕВНИК", indicators: "ИНДИКАТОРЫ", education: "ОБУЧЕНИЕ", contact: "КОНТАКТЫ" },
        hero: {
            headline: "Для трейдеров, которые соблюдают свои",
            headlineAccent: "правила",
            headlineSuffix: ".",
            subtext: "AltureLock, дневник трейдера, индикаторы для TradingView и системное обучение. Доступ к бирже только для чтения: все решения принимаете вы.",
        },
        offer: {
            alturelock: {
                label: "Система торговых правил",
                title: "AltureLock",
                description: "Структурированный процесс: подготовка, вход, сопровождение и разбор каждой сделки.",
                cta: "Познакомиться с AltureLock",
            },
            journal: {
                label: "Бесплатно",
                title: "Дневник трейдера",
                description: "Записывайте сделки, отслеживайте результаты и разбирайте свои торговые решения.",
                cta: "Подробнее о дневнике",
            },
            education: {
                label: "Обучение",
                title: "Alture Education",
                description: "Системное обучение трейдингу: анализ рынка, разработка стратегии, исполнение и управление рисками.",
                cta: "Подробнее об обучении →",
            },
            indicators: {
                label: "TradingView",
                title: "Alture Indicators",
                description: "Профиль объёма, футпринт и ордер-флоу прямо на ваших графиках.",
                cta: "Смотреть индикаторы",
                available: "Доступно на TradingView",
            },
        },
        contact: { label: "Контакты", title: "Свяжитесь с нами.", text: "Есть вопросы об AltureLock или обучении? Напишите нам, мы ответим лично.", cta: "Написать нам →", email: "Email", location: "Адрес" },
        footer: {
            explore: "Разделы",
            legal: "Документы",
            contact: "Контакты",
            home: "Главная",
            alturelock: "AltureLock",
            contactLink: "Контакты",
            education: "Обучение",
            privacyPolicy: "Политика конфиденциальности",
            termsOfService: "Условия использования",
            disclaimer: "Предупреждение о рисках",
            rightsReserved: "Все права защищены.",
        },
        education: {
            badge: "Alture Education",
            headlineLine1: "Торгуйте с дисциплиной.",
            headlinePrefix: "Учитесь",
            headlineAccent: "у тех, кто уже это делает",
            subtext: "Закрытое сообщество для тех, кто учится трейдингу криптовалют системно, а не наугад. Менторство, правила и реальный доступ от той, кто сама в деле.",
            requestAccess: "Запросить доступ",
            exploreProgramme: "Смотреть программу",
            dashboardHeading: "Доступ в личный кабинет",
            usernameLabel: "Имя пользователя",
            passwordLabel: "Пароль",
            enterButton: "Войти",
            checkingButton: "Проверка...",
            successMessage: "Вы внутри. Пока здесь ничего нет, но вы узнаете первой, когда всё откроется.",
            errorIncorrect: "Неверное имя пользователя или пароль.",
            errorGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
        },
        mobile: { cockpit: "AltureLock", logIn: "Войти", workspace: "Кабинет" },
        entry: {
            headline: "Ваш второй пилот в трейдинге.",
            pillars: "Ваши правила. Ваш риск. Ваш дневник.",
            text: "Готовьте каждую сделку, держите риск под контролем и разбирайтесь в своих результатах. Сделка за сделкой.",
            explore: "Узнать об AltureLock",
            enter: "Войти в кабинет",
            seeDemo: "Посмотреть демо",
            note: "Регистрация не нужна: демо работает на виртуальном счёте.",
            functions: [
                { title: "Правила торговли", text: "Постройте план на графике и проверьте, что он соответствует вашим правилам, прежде чем входить." },
                { title: "Управление риском", text: "Ещё до входа вы знаете, сколько рискуете и на какую прибыль рассчитываете." },
                { title: "Дневник трейдера", text: "Разбирайте каждую закрытую сделку: что сработало, а что нужно исправить." },
            ],
            systems: ["Рынки", "Новости", "Календарь", "График", "Дневник"],
            live: "Bybit, онлайн",
            connecting: "Подключение к рынку…",
            unavailable: "Рыночные данные недоступны",
            previewCaption: "Терминал AltureLock с виртуальной сделкой",
        },
        loginPage: { title: "Вход", noAccount: "Нет аккаунта?", tryDemo: "Попробовать демо", or: "или", explore: "узнать об AltureLock", closed: "Доступ пока не открыт.", requestAccess: "Запросить доступ" },
        alturelockLogin: {
            tagline: "Ваш второй пилот",
            usernameLabel: "Имя пользователя",
            passwordLabel: "Пароль",
            signInButton: "Войти",
            signingInButton: "Вход...",
            errorDefault: "Неверное имя пользователя или пароль.",
            errorGeneric: "Что-то пошло не так. Попробуйте ещё раз.",
            quote: "Даже с десятилетним опытом можно нарушить собственные правила. Под давлением никто не действует как машина. Новичок вы или уже зарабатываете, труднее всего сохранить дисциплину в решающий момент.",
        },
    },
};
