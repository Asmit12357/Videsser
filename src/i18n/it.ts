import type { Dict } from './en';

/** Italian, addressing the reader as "tu". Typographic apostrophes (’) throughout. */
export default {
  layout: {
    skip: 'Vai al contenuto',
    mainNav: 'Principale',
    footerNav: 'Piè di pagina',
    howItWorks: 'Come funziona',
    privacy: 'Privacy',
    darkMode: 'Modalità scura',
    language: 'Lingua',
    footerNote: 'I video vengono compressi sul tuo dispositivo e non vengono mai caricati.',
    footerHowItWorks: 'Come funziona',
    footerAbout: 'Chi siamo',
    footerContact: 'Contatti',
    footerPrivacy: 'Informativa sulla privacy (in inglese)',
    footerTerms: 'Termini e condizioni (in inglese)',
    ogImageAlt: 'EZ Video Compressor: un compressore video online gratuito che funziona nel tuo browser',
  },

  tool: {
    dropHere: 'Trascina qui un video',
    chooseVideo: 'Scegli un video',
    orChoose: 'oppure [scegli un file] dal tuo dispositivo',
    tapToPick: 'Tocca qui per sceglierne uno tra [foto o file]',
    formats: 'Funziona con MP4, MOV, MKV e WebM.',
    paste: 'Puoi anche incollare un video.',
    changeVideo: 'Cambia video',
    howShrink: 'Come lo riduciamo?',
    pickQuality: 'Scegli la qualità',
    hitSize: 'Imposta una dimensione',
    presets: {
      small: { label: 'File più piccolo', blurb: 'Massimo risparmio, immagine più morbida' },
      balanced: { label: 'Bilanciato', blurb: 'Ottimo per condividere e caricare' },
      high: { label: 'Qualità migliore', blurb: 'Uguale alla vista, ma più leggero' },
    },
    whereGoing: 'Dove lo invii?',
    limitLine: 'Limite di {limit}, punta a {aim} MB',
    anotherSize: 'Altra dimensione',
    anotherSizeHint: 'Scrivi qui sotto la dimensione che ti serve',
    aimFor: 'Dimensione circa',
    unit: 'Unità',
    moreOptions: 'Altre opzioni',
    videoFormat: 'Formato video',
    h264Note: 'si riproduce ovunque',
    h265Note: 'file più piccoli, ma alcuni lettori non lo aprono',
    setQuality: 'Imposta io la qualità',
    qualityLevel: 'Livello di qualità',
    frameRate: 'Fotogrammi al secondo',
    automatic: 'Automatico',
    upTo30: 'Fino a 30 fps',
    upTo24: 'Fino a 24 fps',
    removeSound: 'Rimuovi l’audio',
    compress: 'Comprimi video',
    progress: 'Avanzamento della compressione',
    working: 'Compressione del video in corso',
    keepOpen: 'Tieni aperta questa scheda. Il tuo video resta sul tuo dispositivo per tutto il tempo.',
    cancel: 'Annulla',
    sizeCompared: 'Confronto tra dimensione originale e compressa',
    original: 'Originale',
    compressed: 'Compresso',
    changeSettings: 'Cambia impostazioni',
    compressAnother: 'Comprimine un altro',
    failed: 'Non ha funzionato',
    tryAgain: 'Riprova',
    chooseAnother: 'Scegli un altro video',
  },

  messages: {
    decimal: ',',
    units: 'B KB MB GB TB',
    notAVideo: 'Non sembra un video. Scegli un file MP4, MOV, MKV o WebM.',
    largeFile: 'È un file grande, quindi potrebbe volerci un po’. Tieni aperta questa scheda finché non ha finito.',
    reading: 'Lettura del video',
    selected: '{name} selezionato.',
    unreadable: 'Non è stato possibile leggere questo file. Potrebbe essere danneggiato o in un formato che non supportiamo ancora. Prova con un file MP4, MOV, MKV o WebM.',
    noVideoTrack: 'In questo file non è stato trovato nessun video.',
    cantDecode: 'Il tuo browser non riesce ad aprire il formato di questo video ({codec}). Prova con Chrome o Edge, oppure convertilo prima in MP4.',
    cantDecodeUnknown: 'sconosciuto',
    cantLoad: 'Il compressore non si è caricato. Controlla la connessione a internet e ricarica la pagina.',
    noSupport: 'Questo browser non può ancora comprimere video. Prova l’ultima versione di Chrome, Edge, Safari o Firefox su un computer.',
    targetEmpty: 'Inserisci una dimensione maggiore di zero.',
    targetNotSmaller: 'Non è più piccolo dell’originale ({size}). Scegli una dimensione minore.',
    targetTooSmall: 'Troppo piccolo per un video di {duration}. Prova con almeno {size}.',
    targetHint: 'Da {from} a circa {to}, il {percent}% in meno. Il risultato può essere un po’ sotto l’obiettivo.',
    crfHint: 'I numeri più bassi rendono meglio e danno file più grandi.',
    crfHintLevel: 'Livello di qualità {level}. I numeri più bassi rendono meglio e danno file più grandi.',
    compressing: 'Compressione in corso. Può richiedere qualche minuto.',
    stillWorking: 'Il tuo video è ancora in compressione.',
    cancelled: 'Annullato.',
    cancelledError: 'Compressione annullata.',
    etaUnderMinute: 'Manca meno di un minuto',
    etaOneMinute: 'Manca circa 1 minuto',
    etaMinutes: 'Mancano circa {minutes} minuti',
    etaHours: 'Mancano circa {hours} ore',
    saveType: 'Video MP4',
    somethingWrong: 'Qualcosa è andato storto. Riprova.',
    fileGone: 'Il computer ha smesso di dare accesso a questo file a metà lavoro. Se si trova su OneDrive, iCloud o un’unità di rete, copialo prima in una cartella locale e riprova.',
    tooBig: 'Questo video è troppo grande per il tuo browser. Prova File più piccolo, o una clip più corta.',
    stopped: 'La compressione si è interrotta all’improvviso. Riprova, oppure scegli File più piccolo.',
    cantSave: 'Non siamo riusciti a salvare nel punto che hai scelto. Riprova e scegli un’altra cartella.',
    cantEncode: 'Il tuo browser non riesce a creare video {codec}. Apri «Altre opzioni» e scegli H.264, oppure prova Chrome, Edge o Safari.',
    cantDecodeFormat: 'Il tuo browser non riesce ad aprire il formato di questo video. Prova con Chrome o Edge, oppure convertilo prima in MP4.',
    empty: 'Il file compresso è risultato vuoto.',
    overTarget: 'Non siamo riusciti a portare questo video sotto {target}. È venuto {size}.',
    soundDropped: 'Non è stato possibile mantenere l’audio, perché il tuo browser non sa elaborare questo formato audio.',
    cutShort: 'È stato possibile leggere solo i primi {duration} di questo video, quindi la copia compressa è più corta. Il file originale potrebbe essere danneggiato.',
    noSavings: 'Nessun risparmio',
    savedLine: 'Il tuo video è passato da {from} a {to} in {took}.',
    notSmallerLine: 'Questo video era già ben compresso, quindi il risultato è più grande del {percent}%. Prova l’opzione File più piccolo.',
    oneSecond: '1 secondo',
    seconds: '{count} secondi',
    sizeBarSmaller: 'Il video compresso è il {percent}% della dimensione originale',
    sizeBarNotSmaller: 'Il video compresso non è più piccolo dell’originale',
    download: 'Scarica il video compresso',
    downloadAnyway: 'Scarica comunque',
    savedTo: 'Salvato sul tuo computer come {name}, nel punto che hai scelto.',
    h265Note: 'I file H.265 sono più piccoli, ma alcuni lettori e browser non riescono ad aprirli. Se l’anteprima resta vuota, comprimi di nuovo con H.264.',
    done: 'Fatto. Hai risparmiato il {percent} per cento.',
    doneNotSmaller: 'Fatto. Il risultato non è più piccolo dell’originale.',
  },

  home: {
    title: 'Compressore video gratis online, senza registrazione né filigrana',
    description:
      'Compressore video online e gratuito che funziona nel tuo browser. Riduci MP4, MOV, MKV e WebM alla dimensione che vuoi, come 8 MB per Discord. Senza upload, senza registrazione, senza filigrana.',
    schemaDescription:
      'Compressore video online e gratuito che funziona nel tuo browser. Riduci i video alla dimensione che vuoi, come 8 MB per Discord. Non si carica nulla, senza registrazione né filigrana.',
    heroAria: 'Comprimi un video',
    heroLabel: 'Compressore video online gratis',
    heroTitle: 'Video grandi, file piccoli.',
    heroIntro:
      'Comprimi i video direttamente nel browser, per Discord, l’email o qualsiasi sito con un limite di dimensione. Nulla di ciò che carichi viene salvato, senza registrazione né filigrana.',
    stepsTitle: 'Tre passaggi. Nessun account.',
    steps: [
      { title: 'Aggiungi il video', body: 'Trascinalo, incollalo o scegli un file. Si apre qui, nel tuo browser.' },
      { title: 'Scegli quanto ridurlo', body: 'Scegli una qualità, oppure dicci la dimensione del file che ti serve.' },
      { title: 'Scaricalo', body: 'Controlla l’anteprima e la nuova dimensione, poi salva il video più leggero.' },
    ],
    whyTitle: 'Per chi vuole solo un file più piccolo.',
    features: [
      {
        title: 'Il tuo video resta sul tuo dispositivo',
        body: 'La compressione avviene nel browser, quindi non c’è nessun upload. Niente viene inviato a un server, salvato o visto da altri.',
      },
      {
        title: 'Nessun limite di dimensione da parte nostra',
        body: 'Molti strumenti online si fermano a qualche centinaio di megabyte se non paghi. Noi non mettiamo limiti: l’unico è la memoria del tuo dispositivo.',
      },
      {
        title: 'Gratis, senza filigrana',
        body: 'Nessun account, nessuna prova, nessun logo stampato sul tuo video.',
      },
      {
        title: 'Decidi tu il compromesso',
        body: 'Scegli una qualità, punta a una dimensione del file, o cambia formato e fotogrammi al secondo.',
      },
    ],
    guideTitle: 'Un compressore video gratuito che funziona nel browser.',
    guide: [
      {
        title: 'Cosa fa un compressore video',
        body: [
          'Un compressore video riduce le dimensioni di un file video, così è più veloce da inviare, caricare e archiviare. Le fotocamere dei telefoni registrano con bitrate molto alti, quindi una clip di un minuto supera facilmente i 100 MB. Gran parte di quei dati sono dettagli che non noterai mai sullo schermo di un telefono o in una chat. La compressione ricodifica il video in modo più efficiente: mantiene l’immagine che vedi ed elimina i dati che non vedi.',
          'EZ Video Compressor lo fa sul tuo dispositivo. Aggiungi un video, scegli quanto ridurlo e scarica il risultato in MP4. Niente da installare, nessun account da creare.',
        ],
      },
      {
        title: 'Comprimere video online gratis, senza upload',
        body: [
          'La maggior parte dei compressori video online carica il tuo file su un server, lo comprime lì e te lo fa scaricare di nuovo. Significa aspettare il caricamento, a volte fare la coda, e affidare le tue riprese al server di qualcun altro. I piani gratuiti spesso aggiungono un limite di dimensione, un limite giornaliero o una filigrana per spingerti a pagare.',
          'Questo compressore video gratuito funziona in modo diverso. La pagina si carica una volta, poi il browser fa il lavoro con l’encoder video integrato nel tuo dispositivo, usando la scheda grafica quando può. Il tuo video non lascia mai il computer o il telefono: perfetto per i video di famiglia, le registrazioni di lavoro e tutto ciò che preferisci tenere per te. Niente filigrana, niente registrazione, e non limitiamo la dimensione dei file. L’unico limite è la memoria del tuo dispositivo.',
          'Ed è davvero gratis, senza piani a pagamento né periodi di prova. A comprimere è il tuo dispositivo, quindi non abbiamo costi di server per ogni video da far ricadere su di te.',
        ],
      },
      {
        title: 'Un compressore video per Discord',
        body: [
          'Discord limita la dimensione dei file che puoi inviare senza Nitro. Da agosto 2026 il limite gratuito è di 20 MB per file. Prima era di 10 MB, e per anni di 8 MB, ed è per questo che tante guide parlano ancora di comprimere un video a 8 MB. Quando una clip è troppo grande, Discord la rifiuta e ti propone di passare a un piano superiore.',
          'Per usarlo come compressore video per Discord, scegli «Imposta una dimensione» e scrivi quella che ti serve. Circa 19 MB ti tengono con margine sotto l’attuale limite gratuito. Scrivi 8 MB se vuoi un file che rispetti anche i vecchi limiti o le regole di un server. Il compressore calcola il bitrate in base alla durata del video, e il risultato arriva alla dimensione richiesta o poco sotto.',
          'Lo stesso metodo vale per qualsiasi sito con un limite di caricamento, come allegati email, moduli, app di chat e piattaforme di corsi.',
          'Lo invii su Discord? Il nostro [compressore video per Discord](/discord-video-compressor/) (in inglese) ha dimensioni a un clic per gli account gratuiti e Nitro Basic.',
        ],
      },
      {
        title: 'Come ottenere il risultato migliore',
        body: [
          'Inizia con Bilanciato. È veloce e riduce molto la dimensione del file. Usa Qualità migliore per i video che vuoi conservare, e File più piccolo quando la dimensione conta più dei dettagli.',
          'Le registrazioni dello schermo e i video di una persona che parla si riducono bene con meno fotogrammi al secondo, e se una clip non ha bisogno dell’audio, toglierlo fa risparmiare ancora un po’.',
          'Prima di scaricare, controlla l’anteprima e la nuova dimensione. Se non è abbastanza piccolo, torna indietro e prova un’impostazione più forte. Il file originale non viene mai modificato.',
        ],
      },
      {
        title: 'Formati e dispositivi',
        body: [
          'Puoi aggiungere file MP4, MOV, MKV e WebM, che coprono i video di iPhone, telefoni Android, registratori dello schermo, fotocamere e la maggior parte dei download. Il file compresso è sempre un MP4 con video H.264, che si riproduce quasi ovunque: Windows, Mac, iPhone, Android, Discord, WhatsApp e social network. Se il tuo dispositivo sa creare video H.265, vedrai anche questa opzione per file ancora più piccoli, anche se alcuni lettori non aprono l’H.265. I formati più vecchi come AVI, WMV e FLV non sono ancora supportati.',
          'Il compressore usa WebCodecs, una funzione dei browser moderni, e funziona al meglio in Chrome ed Edge. Se il tuo browser non può comprimere video, la pagina te lo dice subito invece di bloccarsi a metà.',
        ],
      },
      {
        title: 'Perché usare EZ Video Compressor',
        body: [
          'Quando ti serve solo un file più piccolo, un compressore video non dovrebbe chiederti un account, un upload o un abbonamento. EZ Video Compressor è un compressore video online gratuito che mantiene privato il tuo video, ti fa puntare a una dimensione precisa e ti dà un MP4 pulito, senza filigrana. Trascina un video in cima a questa pagina per provarlo.',
        ],
      },
    ],
    faqTitle: 'Domande frequenti sul compressore video',
    faqs: [
      {
        q: 'Cos’è un compressore video?',
        a: 'Un compressore video è uno strumento che riduce le dimensioni dei file video. Ricodifica il video in modo più efficiente, così il file occupa meno spazio e appare quasi uguale. EZ Video Compressor è un compressore gratuito che funziona nel browser, senza installare nulla.',
      },
      {
        q: 'Cosa fa un compressore video?',
        a: 'Riduce la quantità di dati usata per ogni secondo di video, e può anche abbassare la risoluzione o i fotogrammi al secondo. Così un file grande diventa più piccolo, più veloce da caricare, inviare via email o chat e salvare sul telefono o sul computer.',
      },
      {
        q: 'Qual è il miglior compressore video gratuito?',
        a: 'Il migliore è quello che rende il tuo file abbastanza piccolo senza rovinarlo, e senza trucchi. EZ Video Compressor è gratuito, non aggiunge filigrane, non chiede un account, non limita la dimensione e non carica mai il tuo video, perché comprime sul tuo dispositivo. Puoi anche puntare a una dimensione esatta del file, cosa che la maggior parte degli strumenti gratuiti non permette.',
      },
      {
        q: 'Come si usa questo compressore video, passo per passo?',
        a: '1. Trascina il video nel riquadro in cima a questa pagina, incollalo o fai clic su «scegli un file». 2. Scegli una qualità (File più piccolo, Bilanciato o Qualità migliore), oppure scegli «Imposta una dimensione» e scrivi quella che ti serve. 3. Fai clic su «Comprimi video» e aspetta che la barra di avanzamento finisca. 4. Controlla l’anteprima e la nuova dimensione, poi scarica il tuo MP4 più leggero.',
      },
      {
        q: 'Come si comprime un video?',
        a: 'Apri un compressore video come questo, aggiungi il video, scegli quanto ridurlo e salva il risultato. Qui puoi scegliere un livello di qualità o scrivere una dimensione obiettivo in MB. Una clip breve richiede pochi secondi, un lungo video in 4K qualche minuto, a seconda del dispositivo.',
      },
      {
        q: 'Questo compressore video è davvero gratis?',
        a: 'Sì. EZ Video Compressor è completamente gratuito, senza piani a pagamento, senza periodo di prova e senza limiti sul numero di video. Il lavoro lo fa il tuo dispositivo, quindi non abbiamo costi di server per ogni video da far ricadere su di te.',
      },
      {
        q: 'Esiste un compressore video gratis senza filigrana?',
        a: 'Sì, questo. EZ Video Compressor non aggiunge mai filigrane o loghi al tuo video, e non devi registrarti. Il file che scarichi è semplicemente il tuo video, più piccolo.',
      },
      {
        q: 'Posso usare questo compressore video per Discord?',
        a: 'Sì. Scegli «Imposta una dimensione» e scrivi una dimensione appena sotto il tuo limite di caricamento su Discord, come 19 MB per il limite gratuito di 20 MB, o 8 MB per i vecchi limiti. Il risultato arriva alla dimensione che hai scritto o poco sotto, quindi Discord lo accetterà.',
      },
      {
        q: 'Comprimere un video ne riduce la qualità?',
        a: 'Un po’, ma spesso non si nota. L’impostazione Qualità migliore è pensata per sembrare identica alla maggior parte delle persone, pur risparmiando spazio. Bilanciato va bene per condividere, e File più piccolo è quello che risparmia di più, con un’immagine più morbida. Più riduci un video lungo, più dettagli perde: abbassare la risoluzione spesso rende meglio che stipare un’immagine grande in un file minuscolo.',
      },
    ],
  },

  howItWorks: {
    title: 'Come funziona | EZ Video Compressor',
    description:
      'Scopri come EZ Video Compressor riduce i video nel tuo browser, cosa fa ogni impostazione e come ottenere il file più piccolo.',
    h1: 'Come funziona',
    intro: 'Il lavoro lo fa il tuo dispositivo. Nessun server coinvolto.',
    sections: [
      {
        title: 'Sul tuo dispositivo',
        blocks: [
          'I browser moderni sanno leggere, decodificare e codificare video da soli, usando l’hardware video del computer quando c’è. EZ Video Compressor sfrutta questa capacità integrata. Quando aggiungi un video, viene letto direttamente dal disco, ricodificato con la dimensione e la qualità che hai scelto e restituito per il download. Niente da installare e nessun server da aspettare.',
        ],
      },
      {
        title: 'Cosa fanno le impostazioni',
        blocks: [
          [
            '**File più piccolo, Bilanciato, Qualità migliore.** Stabiliscono quanti dettagli l’encoder può eliminare. File più piccolo risparmia più spazio e appare più morbido. Qualità migliore appare quasi identico per la maggior parte dei video.',
            '**Imposta una dimensione.** Dicci quanto deve essere grande il risultato, come 25 MB per un’email. Calcoliamo la qualità necessaria per avvicinarci. Di solito il risultato arriva un po’ sotto l’obiettivo.',
            '**Altre opzioni.** Limita i fotogrammi al secondo, togli l’audio o imposta tu il livello di qualità. Sui dispositivi che sanno creare video H.265 puoi sceglierlo anche per ottenere file più piccoli.',
          ],
        ],
      },
      {
        title: 'Come ottenere il file più piccolo',
        blocks: [
          [
            'Togli l’audio se non ti serve.',
            'Limita a 30 fps i video girati a 60.',
            'Prova File più piccolo, e sali solo se l’immagine sembra troppo morbida.',
          ],
        ],
      },
      {
        title: 'Limiti da conoscere',
        blocks: [
          [
            'La compressione usa la memoria e l’hardware video del tuo dispositivo. I video lunghi o molto grandi possono richiedere tempo, e sui telefoni i file molto grandi potrebbero non arrivare alla fine.',
            'Tieni aperta la scheda mentre lavora. Se la chiudi, il lavoro si ferma.',
            'Il risultato è sempre un MP4, e leggiamo file MP4, MOV, MKV e WebM. I formati più vecchi come AVI, WMV e FLV non sono ancora supportati.',
            'Se un video è già molto compresso, il risultato potrebbe non essere più piccolo, e te lo diremo.',
          ],
        ],
      },
    ],
    outro: 'Pronto a provarlo? [Comprimi un video](/).',
  },

  about: {
    title: 'Chi siamo | EZ Video Compressor',
    description:
      'Perché esiste EZ Video Compressor: un compressore video gratuito e privato che funziona nel tuo browser, senza upload, senza registrazione e senza filigrana.',
    h1: 'Chi siamo',
    intro: 'EZ Video Compressor rende piccoli i video grandi, in modo veloce e privato, direttamente nel tuo browser.',
    sections: [
      {
        title: 'Perché l’abbiamo creato',
        blocks: [
          'I video diventano sempre più grandi, e i posti dove li inviamo hanno ancora dei limiti: Discord, l’email, i moduli e le app di chat. La maggior parte dei compressori online risolve il problema caricando il tuo video sui loro server, e poi facendoti aspettare, registrare o accettare una filigrana. Abbiamo pensato che un video personale non dovesse lasciare il tuo dispositivo solo per diventare più piccolo.',
        ],
      },
      {
        title: 'Cosa lo rende diverso',
        blocks: [
          [
            '**Privato.** Il tuo video viene compresso sul tuo dispositivo e non viene mai caricato.',
            '**Gratuito.** Niente registrazione, niente filigrana e nessun limite al numero di video.',
            '**Veloce.** Usa l’hardware video del tuo dispositivo, senza nulla da caricare o scaricare prima.',
            '**Semplice.** Scegli una qualità o scrivi la dimensione del file che ti serve, e scarica un MP4 che si riproduce ovunque.',
          ],
        ],
      },
      {
        title: 'Come funziona',
        blocks: [
          'I browser moderni sanno leggere e codificare video da soli. EZ Video Compressor mette questa capacità dietro poche scelte semplici. Leggi [come funziona](/how-it-works/) per i dettagli, o consulta la nostra [informativa sulla privacy](/privacy/) (in inglese).',
        ],
      },
      {
        title: 'Scrivici',
        blocks: ['Ci piacerebbe sapere cosa funziona e cosa no. [Contattaci](/contact/) per domande, segnalazioni di bug o idee.'],
      },
    ],
    cta: 'Comprimi un video',
  },

  contact: {
    title: 'Contatti | EZ Video Compressor',
    description: 'Contatta EZ Video Compressor via email per domande, segnalazioni di bug o idee sul compressore video online gratuito.',
    h1: 'Contatti',
    intro: 'Hai trovato un bug, hai un’idea o una domanda sulla privacy? Mandaci un’email.',
    emailUs: 'Scrivici',
    orWrite: 'oppure scrivi a {email}',
    sections: [
      {
        title: 'Segnalare un problema',
        blocks: [
          'Queste informazioni ci aiutano a trovare la causa in fretta:',
          [
            'il tuo dispositivo e browser, per esempio «iPhone 15, Safari» o «portatile Windows, Chrome»;',
            'formato, dimensione e durata del video, per esempio «MOV, 1,2 GB, 8 minuti»;',
            'le impostazioni che hai scelto e il messaggio che hai visto, se c’era.',
          ],
          'Non serve allegare il video. Non vediamo mai i video che comprimi, e preferiamo che resti così.',
        ],
      },
      {
        title: 'Prima di scrivere',
        blocks: [
          '[Come funziona](/how-it-works/) spiega ogni impostazione e come ottenere il file più piccolo, e le domande in fondo alla [home page](/) rispondono a quelle più comuni.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Pagina non trovata | EZ Video Compressor',
    description: 'Questa pagina non esiste. Comprimi un video dalla home page.',
    label: 'Errore 404',
    h1: 'Questa pagina non esiste.',
    body: 'Il link potrebbe essere vecchio o scritto male. Il compressore è nella home page.',
    cta: 'Comprimi un video',
  },
} satisfies Dict;
