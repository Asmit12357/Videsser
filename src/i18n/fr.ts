import type { Dict } from './en';

/** French. Typographic apostrophes (’) throughout, and a space before "%" as French writes it. */
export default {
  layout: {
    skip: 'Aller au contenu',
    mainNav: 'Principal',
    footerNav: 'Pied de page',
    howItWorks: 'Mode d’emploi',
    privacy: 'Confidentialité',
    darkMode: 'Mode sombre',
    language: 'Langue',
    footerNote: 'Les vidéos sont compressées sur votre appareil et jamais envoyées en ligne.',
    footerHowItWorks: 'Comment ça marche',
    footerAbout: 'À propos',
    footerContact: 'Contact',
    footerPrivacy: 'Politique de confidentialité (en anglais)',
    footerTerms: 'Conditions générales (en anglais)',
    ogImageAlt: 'EZ Video Compressor : un compresseur vidéo gratuit en ligne qui fonctionne dans votre navigateur',
  },

  tool: {
    dropHere: 'Déposez une vidéo ici',
    chooseVideo: 'Choisir une vidéo',
    orChoose: 'ou [choisissez un fichier] sur votre appareil',
    tapToPick: 'Touchez ici pour en choisir une dans vos [photos ou fichiers]',
    formats: 'Fonctionne avec MP4, MOV, MKV et WebM.',
    paste: 'Vous pouvez aussi coller une vidéo.',
    changeVideo: 'Changer de vidéo',
    howShrink: 'Comment la réduire ?',
    pickQuality: 'Choisir la qualité',
    hitSize: 'Viser une taille',
    presets: {
      small: { label: 'Fichier le plus léger', blurb: 'Gain maximal, image plus douce' },
      balanced: { label: 'Équilibré', blurb: 'Idéal pour partager et envoyer' },
      high: { label: 'Meilleure qualité', blurb: 'Même rendu, fichier plus léger' },
    },
    whereGoing: 'Où va-t-elle ?',
    limitLine: 'Limite de {limit}, vise {aim} Mo',
    anotherSize: 'Autre taille',
    anotherSizeHint: 'Indiquez la taille voulue ci-dessous',
    aimFor: 'Taille visée',
    unit: 'Unité',
    moreOptions: 'Plus d’options',
    videoFormat: 'Format vidéo',
    h264Note: 'se lit partout',
    h265Note: 'fichiers plus légers, mais certains lecteurs ne l’ouvrent pas',
    setQuality: 'Régler la qualité moi-même',
    qualityLevel: 'Niveau de qualité',
    frameRate: 'Images par seconde',
    automatic: 'Automatique',
    upTo30: 'Jusqu’à 30 i/s',
    upTo24: 'Jusqu’à 24 i/s',
    removeSound: 'Supprimer le son',
    compress: 'Compresser la vidéo',
    progress: 'Progression de la compression',
    working: 'Compression de votre vidéo',
    keepOpen: 'Gardez cet onglet ouvert. Votre vidéo reste sur votre appareil du début à la fin.',
    cancel: 'Annuler',
    sizeCompared: 'Comparaison de la taille d’origine et de la taille compressée',
    original: 'Original',
    compressed: 'Compressée',
    changeSettings: 'Modifier les réglages',
    compressAnother: 'En compresser une autre',
    failed: 'Ça n’a pas marché',
    tryAgain: 'Réessayer',
    chooseAnother: 'Choisir une autre vidéo',
  },

  messages: {
    decimal: ',',
    units: 'o Ko Mo Go To',
    notAVideo: 'Ce fichier ne ressemble pas à une vidéo. Choisissez un fichier MP4, MOV, MKV ou WebM.',
    largeFile: 'C’est un gros fichier, cela peut prendre un moment. Gardez cet onglet ouvert jusqu’à la fin.',
    reading: 'Lecture de votre vidéo',
    selected: '{name} sélectionné.',
    unreadable: 'Impossible de lire ce fichier. Il est peut-être endommagé, ou dans un format que nous ne prenons pas encore en charge. Essayez un fichier MP4, MOV, MKV ou WebM.',
    noVideoTrack: 'Aucune vidéo n’a été trouvée dans ce fichier.',
    cantDecode: 'Votre navigateur ne peut pas ouvrir le format de cette vidéo ({codec}). Essayez Chrome ou Edge, ou convertissez-la d’abord en MP4.',
    cantDecodeUnknown: 'inconnu',
    cantLoad: 'Le compresseur n’a pas pu se charger. Vérifiez votre connexion internet, puis rechargez la page.',
    noSupport: 'Ce navigateur ne peut pas encore compresser de vidéo. Essayez la dernière version de Chrome, Edge, Safari ou Firefox sur un ordinateur.',
    targetEmpty: 'Indiquez une taille supérieure à zéro.',
    targetNotSmaller: 'Ce n’est pas plus petit que l’original ({size}). Choisissez une taille plus petite.',
    targetTooSmall: 'Trop petit pour une vidéo de {duration}. Essayez au moins {size}.',
    targetHint: 'De {from} à environ {to}, soit {percent} % de moins. Le résultat peut être un peu en dessous.',
    crfHint: 'Plus le nombre est bas, plus l’image est belle et le fichier lourd.',
    crfHintLevel: 'Niveau de qualité {level}. Plus le nombre est bas, plus l’image est belle et le fichier lourd.',
    compressing: 'Compression en cours. Cela peut prendre quelques minutes.',
    stillWorking: 'Votre vidéo est encore en cours de compression.',
    cancelled: 'Annulé.',
    cancelledError: 'Compression annulée.',
    etaUnderMinute: 'Moins d’une minute restante',
    etaOneMinute: 'Environ 1 minute restante',
    etaMinutes: 'Environ {minutes} minutes restantes',
    etaHours: 'Environ {hours} heures restantes',
    saveType: 'Vidéo MP4',
    somethingWrong: 'Un problème est survenu. Réessayez.',
    fileGone: 'Votre ordinateur a cessé de donner accès à ce fichier en cours de route. S’il se trouve dans OneDrive, iCloud ou sur un lecteur réseau, copiez-le d’abord dans un dossier local, puis réessayez.',
    tooBig: 'Cette vidéo est trop lourde pour votre navigateur. Essayez Fichier le plus léger, ou un extrait plus court.',
    stopped: 'La compression s’est arrêtée de façon inattendue. Réessayez, ou choisissez Fichier le plus léger.',
    cantSave: 'Impossible d’enregistrer à l’endroit choisi. Réessayez en choisissant un autre dossier.',
    cantEncode: 'Votre navigateur ne peut pas créer de vidéo {codec}. Ouvrez « Plus d’options » et choisissez H.264, ou essayez Chrome, Edge ou Safari.',
    cantDecodeFormat: 'Votre navigateur ne peut pas ouvrir le format de cette vidéo. Essayez Chrome ou Edge, ou convertissez-la d’abord en MP4.',
    empty: 'Le fichier compressé est vide.',
    overTarget: 'Impossible de descendre cette vidéo sous {target}. Elle fait {size}.',
    soundDropped: 'Le son n’a pas pu être conservé, car votre navigateur ne sait pas traiter ce format audio.',
    cutShort: 'Seul le début de cette vidéo ({duration}) a pu être lu, la copie compressée est donc plus courte. Le fichier d’origine est peut-être endommagé.',
    noSavings: 'Aucun gain',
    savedLine: 'Votre vidéo est passée de {from} à {to} en {took}.',
    notSmallerLine: 'Cette vidéo était déjà bien compressée, le résultat est donc {percent} % plus lourd. Essayez le réglage Fichier le plus léger.',
    oneSecond: '1 seconde',
    seconds: '{count} secondes',
    sizeBarSmaller: 'La vidéo compressée fait {percent} % de la taille d’origine',
    sizeBarNotSmaller: 'La vidéo compressée n’est pas plus petite que l’originale',
    download: 'Télécharger la vidéo compressée',
    downloadAnyway: 'Télécharger quand même',
    savedTo: 'Enregistrée sur votre ordinateur sous le nom {name}, à l’endroit choisi.',
    h265Note: 'Les fichiers H.265 sont plus légers, mais certains lecteurs et navigateurs ne les ouvrent pas. Si l’aperçu reste vide, compressez de nouveau en H.264.',
    done: 'Terminé. {percent} pour cent de gagnés.',
    doneNotSmaller: 'Terminé. Le résultat n’est pas plus petit que l’original.',
  },

  home: {
    title: 'Compresseur vidéo gratuit en ligne, sans inscription ni filigrane',
    description:
      'Compresseur vidéo gratuit en ligne qui fonctionne dans votre navigateur. Réduisez vos MP4, MOV, MKV et WebM à la taille voulue, comme 8 Mo pour Discord. Sans envoi, sans inscription, sans filigrane.',
    schemaDescription:
      'Compresseur vidéo gratuit en ligne qui fonctionne dans votre navigateur. Réduisez vos vidéos à la taille voulue, par exemple 8 Mo pour Discord. Rien n’est envoyé en ligne, sans inscription ni filigrane.',
    heroAria: 'Compresser une vidéo',
    heroLabel: 'Compresseur vidéo gratuit en ligne',
    heroTitle: 'Grosses vidéos, petits fichiers.',
    heroIntro:
      'Compressez vos vidéos directement dans le navigateur, pour Discord, l’e-mail ou tout site qui limite la taille des fichiers. Rien de ce que vous importez n’est conservé, sans inscription ni filigrane.',
    stepsTitle: 'Trois étapes. Sans compte.',
    steps: [
      { title: 'Ajoutez votre vidéo', body: 'Déposez-la, collez-la ou choisissez un fichier. Elle s’ouvre ici même, dans votre navigateur.' },
      { title: 'Choisissez la taille', body: 'Choisissez une qualité, ou indiquez-nous la taille de fichier voulue.' },
      { title: 'Téléchargez-la', body: 'Vérifiez l’aperçu et la nouvelle taille, puis enregistrez la vidéo allégée.' },
    ],
    whyTitle: 'Pour ceux qui veulent juste un fichier plus léger.',
    features: [
      {
        title: 'Votre vidéo reste sur votre appareil',
        body: 'La compression se fait dans votre navigateur, donc rien n’est envoyé. Rien ne part sur un serveur, rien n’est stocké, personne d’autre ne la voit.',
      },
      {
        title: 'Aucune limite de taille de notre part',
        body: 'Beaucoup d’outils en ligne s’arrêtent à quelques centaines de mégaoctets si vous ne payez pas. Nous ne fixons aucune limite : seule la mémoire de votre appareil compte.',
      },
      {
        title: 'Gratuit, sans filigrane',
        body: 'Pas de compte, pas d’essai, pas de logo incrusté sur votre vidéo.',
      },
      {
        title: 'Vous choisissez le compromis',
        body: 'Choisissez une qualité, visez une taille de fichier, ou changez le format et le nombre d’images par seconde.',
      },
    ],
    guideTitle: 'Un compresseur vidéo gratuit qui fonctionne dans votre navigateur.',
    guide: [
      {
        title: 'À quoi sert un compresseur vidéo',
        body: [
          'Un compresseur vidéo réduit la taille d’un fichier vidéo pour qu’il soit plus rapide à envoyer, à mettre en ligne et à stocker. Les smartphones filment avec des débits très élevés : une minute de vidéo dépasse facilement 100 Mo. L’essentiel de ces données, ce sont des détails que vous ne remarquerez jamais sur l’écran d’un téléphone ou dans une conversation. La compression réencode la vidéo plus efficacement : elle garde l’image que vous voyez et supprime les données que vous ne voyez pas.',
          'EZ Video Compressor fait tout cela sur votre propre appareil. Ajoutez une vidéo, choisissez jusqu’où la réduire et téléchargez le résultat en MP4. Rien à installer, aucun compte à créer.',
        ],
      },
      {
        title: 'Un compresseur vidéo gratuit en ligne, sans envoi',
        body: [
          'La plupart des compresseurs vidéo en ligne envoient votre fichier sur un serveur, le compressent là-bas, puis vous le font télécharger à nouveau. Il faut attendre l’envoi, parfois faire la queue, et confier vos images au serveur de quelqu’un d’autre. Les offres gratuites ajoutent souvent une limite de taille, un quota journalier ou un filigrane pour vous pousser à payer.',
          'Ce compresseur vidéo gratuit fonctionne autrement. La page se charge une fois, puis votre navigateur fait le travail avec l’encodeur vidéo intégré à votre appareil, en utilisant sa puce graphique quand c’est possible. Votre vidéo ne quitte jamais votre ordinateur ou votre téléphone : idéal pour les vidéos de famille, les enregistrements professionnels et tout ce que vous préférez garder pour vous. Pas de filigrane, pas d’inscription, et nous ne limitons pas la taille des fichiers. La seule limite, c’est la mémoire de votre appareil.',
          'Et c’est vraiment gratuit, sans offre payante ni période d’essai. C’est votre appareil qui compresse, donc nous n’avons pas de frais de serveur par vidéo à vous répercuter.',
        ],
      },
      {
        title: 'Un compresseur vidéo pour Discord',
        body: [
          'Discord limite la taille des fichiers que vous pouvez envoyer sans Nitro. Depuis août 2026, la limite gratuite est de 20 Mo par fichier. Avant, elle était de 10 Mo, et pendant des années de 8 Mo, ce qui explique pourquoi tant de guides parlent encore de compresser une vidéo en 8 Mo. Quand un extrait est trop lourd, Discord le refuse et vous propose de passer à une offre payante.',
          'Pour l’utiliser comme compresseur vidéo pour Discord, choisissez « Viser une taille » et indiquez la taille voulue. Environ 19 Mo vous laisse une marge sous la limite gratuite actuelle. Indiquez 8 Mo si vous voulez un fichier qui respecte aussi les anciennes limites ou les règles propres à un serveur. Le compresseur calcule le débit à partir de la durée de votre vidéo, et le résultat arrive à la taille demandée ou un peu en dessous.',
          'La même méthode marche pour tout site qui limite les envois : pièces jointes d’e-mail, formulaires, messageries et plateformes de cours.',
          'Vous l’envoyez sur Discord ? Notre [compresseur vidéo pour Discord](/discord-video-compressor/) (en anglais) propose des tailles en un clic pour les comptes gratuits et Nitro Basic.',
        ],
      },
      {
        title: 'Comment obtenir le meilleur résultat',
        body: [
          'Commencez par Équilibré. C’est rapide et cela réduit nettement la taille du fichier. Utilisez Meilleure qualité pour les vidéos à conserver, et Fichier le plus léger quand la taille compte plus que les détails.',
          'Les enregistrements d’écran et les vidéos face caméra se réduisent bien avec moins d’images par seconde, et si un extrait n’a pas besoin de son, le supprimer fait gagner un peu plus.',
          'Avant de télécharger, vérifiez l’aperçu et la nouvelle taille. Si ce n’est pas assez léger, revenez en arrière et essayez un réglage plus fort. Votre fichier d’origine n’est jamais modifié.',
        ],
      },
      {
        title: 'Formats et appareils',
        body: [
          'Vous pouvez ajouter des fichiers MP4, MOV, MKV et WebM, ce qui couvre les vidéos d’iPhone, de smartphones Android, d’enregistreurs d’écran, d’appareils photo et la plupart des téléchargements. Le fichier compressé est toujours un MP4 en H.264, lisible presque partout : Windows, Mac, iPhone, Android, Discord, WhatsApp et réseaux sociaux. Si votre appareil sait créer de la vidéo H.265, vous verrez aussi cette option pour des fichiers encore plus légers, même si certains lecteurs n’ouvrent pas le H.265. Les anciens formats comme AVI, WMV et FLV ne sont pas encore pris en charge.',
          'Le compresseur utilise WebCodecs, une fonction des navigateurs récents, et fonctionne au mieux dans Chrome et Edge. Si votre navigateur ne peut pas compresser de vidéo, la page vous le dit d’emblée au lieu d’échouer en cours de route.',
        ],
      },
      {
        title: 'Pourquoi utiliser EZ Video Compressor',
        body: [
          'Quand vous voulez juste un fichier plus léger, un compresseur vidéo ne devrait pas vous demander de compte, d’envoi ou d’abonnement. EZ Video Compressor est un compresseur vidéo gratuit en ligne qui garde votre vidéo privée, vous laisse viser une taille précise et vous donne un MP4 propre, sans filigrane. Déposez une vidéo en haut de cette page pour l’essayer.',
        ],
      },
    ],
    faqTitle: 'Questions fréquentes sur le compresseur vidéo',
    faqs: [
      {
        q: 'Qu’est-ce qu’un compresseur vidéo ?',
        a: 'Un compresseur vidéo est un outil qui réduit la taille des fichiers vidéo. Il réencode la vidéo plus efficacement : le fichier prend moins de place tout en gardant à peu près le même rendu. EZ Video Compressor est un compresseur gratuit qui fonctionne dans votre navigateur, sans rien installer.',
      },
      {
        q: 'Que fait un compresseur vidéo ?',
        a: 'Il réduit la quantité de données utilisée pour chaque seconde de vidéo, et peut aussi baisser la résolution ou le nombre d’images par seconde. Un gros fichier devient ainsi plus léger, plus rapide à mettre en ligne, à envoyer par e-mail ou par message, et à stocker sur votre téléphone ou votre ordinateur.',
      },
      {
        q: 'Quel est le meilleur compresseur vidéo gratuit ?',
        a: 'Le meilleur est celui qui rend votre fichier assez léger sans l’abîmer, et sans piège. EZ Video Compressor est gratuit, n’ajoute pas de filigrane, ne demande pas de compte, ne limite pas la taille et n’envoie jamais votre vidéo, puisqu’il compresse sur votre propre appareil. Vous pouvez viser une taille de fichier précise, ce que la plupart des outils gratuits ne permettent pas.',
      },
      {
        q: 'Comment utiliser ce compresseur vidéo, étape par étape ?',
        a: '1. Déposez votre vidéo dans le cadre en haut de cette page, collez-la ou cliquez sur « choisissez un fichier ». 2. Choisissez une qualité (Fichier le plus léger, Équilibré ou Meilleure qualité), ou choisissez « Viser une taille » et indiquez la taille voulue. 3. Cliquez sur « Compresser la vidéo » et attendez la fin de la barre de progression. 4. Vérifiez l’aperçu et la nouvelle taille, puis téléchargez votre MP4 allégé.',
      },
      {
        q: 'Comment compresser une vidéo ?',
        a: 'Ouvrez un compresseur vidéo comme celui-ci, ajoutez votre vidéo, choisissez jusqu’où la réduire et enregistrez le résultat. Ici, vous pouvez choisir un niveau de qualité ou indiquer une taille cible en Mo. Un court extrait prend quelques secondes, et une longue vidéo en 4K quelques minutes, selon votre appareil.',
      },
      {
        q: 'Ce compresseur vidéo est-il vraiment gratuit ?',
        a: 'Oui. EZ Video Compressor est entièrement gratuit, sans offre payante, sans période d’essai et sans limite sur le nombre de vidéos. C’est votre appareil qui fait le travail, donc nous n’avons aucun coût de serveur par vidéo à vous répercuter.',
      },
      {
        q: 'Existe-t-il un compresseur vidéo gratuit sans filigrane ?',
        a: 'Oui, celui-ci. EZ Video Compressor n’ajoute jamais de filigrane ni de logo à votre vidéo, et vous n’avez pas besoin de vous inscrire. Le fichier téléchargé, c’est simplement votre vidéo, en plus léger.',
      },
      {
        q: 'Puis-je utiliser ce compresseur vidéo pour Discord ?',
        a: 'Oui. Choisissez « Viser une taille » et indiquez une taille juste sous votre limite d’envoi Discord, par exemple 19 Mo pour la limite gratuite de 20 Mo, ou 8 Mo pour les anciennes limites. Le résultat arrive à la taille indiquée ou un peu en dessous, donc Discord l’acceptera.',
      },
      {
        q: 'Compresser une vidéo réduit-il la qualité ?',
        a: 'Un peu, mais souvent sans que cela se voie. Le réglage Meilleure qualité est conçu pour paraître identique à la plupart des gens tout en gagnant de la place. Équilibré convient au partage, et Fichier le plus léger gagne le plus, avec une image plus douce. Plus vous réduisez une longue vidéo, plus elle perd de détails : baisser la résolution donne souvent un meilleur rendu que de faire entrer une grande image dans un tout petit fichier.',
      },
    ],
  },

  howItWorks: {
    title: 'Comment ça marche | EZ Video Compressor',
    description:
      'Découvrez comment EZ Video Compressor réduit vos vidéos dans le navigateur, à quoi sert chaque réglage et comment obtenir le fichier le plus léger.',
    h1: 'Comment ça marche',
    intro: 'C’est votre appareil qui fait le travail. Aucun serveur n’intervient.',
    sections: [
      {
        title: 'Sur votre appareil',
        blocks: [
          'Les navigateurs récents savent lire, décoder et encoder de la vidéo par eux-mêmes, en utilisant la puce vidéo de votre ordinateur quand il en a une. EZ Video Compressor s’appuie sur cette capacité intégrée. Quand vous ajoutez une vidéo, elle est lue directement depuis votre disque, réencodée à la taille et à la qualité choisies, puis vous est rendue pour le téléchargement. Rien à installer, aucun serveur à attendre.',
        ],
      },
      {
        title: 'À quoi servent les réglages',
        blocks: [
          [
            '**Fichier le plus léger, Équilibré, Meilleure qualité.** Ils fixent la quantité de détails que l’encodeur peut supprimer. Fichier le plus léger gagne le plus de place, avec une image plus douce. Meilleure qualité est quasi identique pour la plupart des vidéos.',
            '**Viser une taille.** Indiquez-nous la taille du résultat, par exemple 25 Mo pour un e-mail. Nous calculons la qualité nécessaire pour s’en approcher. Le résultat arrive en général un peu en dessous.',
            '**Plus d’options.** Limitez le nombre d’images par seconde, supprimez le son ou réglez vous-même la qualité. Sur les appareils qui savent créer de la vidéo H.265, vous pouvez aussi la choisir pour des fichiers plus légers.',
          ],
        ],
      },
      {
        title: 'Obtenir le fichier le plus léger',
        blocks: [
          [
            'Supprimez le son si vous n’en avez pas besoin.',
            'Limitez à 30 images par seconde une vidéo filmée en 60.',
            'Essayez Fichier le plus léger, et ne montez que si l’image paraît trop douce.',
          ],
        ],
      },
      {
        title: 'Limites à connaître',
        blocks: [
          [
            'La compression utilise la mémoire et la puce vidéo de votre appareil. Les vidéos longues ou très lourdes peuvent prendre du temps, et sur téléphone les très gros fichiers peuvent ne pas aboutir.',
            'Gardez l’onglet ouvert pendant le traitement. Le fermer arrête la compression.',
            'Le résultat est toujours un MP4, et nous lisons les fichiers MP4, MOV, MKV et WebM. Les anciens formats comme AVI, WMV et FLV ne sont pas encore pris en charge.',
            'Si une vidéo est déjà très compressée, le résultat peut ne pas être plus léger, et nous vous le dirons.',
          ],
        ],
      },
    ],
    outro: 'Prêt à essayer ? [Compressez une vidéo](/).',
  },

  about: {
    title: 'À propos | EZ Video Compressor',
    description:
      'Pourquoi EZ Video Compressor existe : un compresseur vidéo gratuit et privé qui fonctionne dans votre navigateur, sans envoi, sans inscription et sans filigrane.',
    h1: 'À propos',
    intro: 'EZ Video Compressor rend les grosses vidéos légères, vite et en toute confidentialité, directement dans votre navigateur.',
    sections: [
      {
        title: 'Pourquoi nous l’avons créé',
        blocks: [
          'Les vidéos sont de plus en plus lourdes, et les endroits où nous les envoyons ont toujours des limites : Discord, l’e-mail, les formulaires et les messageries. La plupart des compresseurs en ligne règlent le problème en envoyant votre vidéo sur leurs serveurs, puis en vous faisant attendre, vous inscrire ou accepter un filigrane. Nous avons pensé qu’une vidéo personnelle ne devrait pas quitter votre appareil juste pour devenir plus légère.',
        ],
      },
      {
        title: 'Ce qui le rend différent',
        blocks: [
          [
            '**Privé.** Votre vidéo est compressée sur votre propre appareil et n’est jamais envoyée.',
            '**Gratuit.** Sans inscription, sans filigrane et sans limite sur le nombre de vidéos.',
            '**Rapide.** Il utilise la puce vidéo de votre appareil, sans rien à envoyer ni à télécharger avant.',
            '**Simple.** Choisissez une qualité, ou indiquez la taille de fichier voulue, et téléchargez un MP4 lisible partout.',
          ],
        ],
      },
      {
        title: 'Comment ça marche',
        blocks: [
          'Les navigateurs récents savent lire et encoder de la vidéo par eux-mêmes. EZ Video Compressor met cette capacité derrière quelques choix simples. Lisez [comment ça marche](/how-it-works/) pour les détails, ou consultez notre [politique de confidentialité](/privacy/) (en anglais).',
        ],
      },
      {
        title: 'Nous écrire',
        blocks: ['Nous aimerions savoir ce qui marche et ce qui ne marche pas. [Contactez-nous](/contact/) pour vos questions, vos signalements de bugs ou vos idées.'],
      },
    ],
    cta: 'Compresser une vidéo',
  },

  contact: {
    title: 'Contact | EZ Video Compressor',
    description: 'Contactez EZ Video Compressor par e-mail pour vos questions, signalements de bugs ou idées sur le compresseur vidéo gratuit en ligne.',
    h1: 'Contact',
    intro: 'Vous avez trouvé un bug, une idée ou une question sur la confidentialité ? Écrivez-nous.',
    emailUs: 'Nous écrire',
    orWrite: 'ou écrivez à {email}',
    sections: [
      {
        title: 'Signaler un problème',
        blocks: [
          'Ces informations nous aident à trouver rapidement la cause :',
          [
            'votre appareil et votre navigateur, par exemple « iPhone 15, Safari » ou « PC portable Windows, Chrome » ;',
            'le format, la taille et la durée de la vidéo, par exemple « MOV, 1,2 Go, 8 minutes » ;',
            'les réglages choisis, et le message affiché, s’il y en a eu un.',
          ],
          'Inutile de joindre la vidéo. Nous ne voyons jamais les vidéos que vous compressez, et nous préférons que cela reste ainsi.',
        ],
      },
      {
        title: 'Avant d’écrire',
        blocks: [
          '[Comment ça marche](/how-it-works/) explique chaque réglage et comment obtenir le fichier le plus léger, et les questions en bas de la [page d’accueil](/) répondent aux plus courantes.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Page introuvable | EZ Video Compressor',
    description: 'Cette page n’existe pas. Compressez une vidéo depuis la page d’accueil.',
    label: 'Erreur 404',
    h1: 'Cette page n’existe pas.',
    body: 'Le lien est peut-être ancien ou mal saisi. Le compresseur se trouve sur la page d’accueil.',
    cta: 'Compresser une vidéo',
  },
} satisfies Dict;
