import type { Dict } from './en';

/** Brazilian Portuguese ("você", "arquivo", "celular"), the version most Portuguese speakers search in. */
export default {
  layout: {
    skip: 'Ir para o conteúdo',
    mainNav: 'Principal',
    footerNav: 'Rodapé',
    howItWorks: 'Como funciona',
    privacy: 'Privacidade',
    darkMode: 'Modo escuro',
    language: 'Idioma',
    footerNote: 'Os vídeos são comprimidos no seu dispositivo e nunca são enviados.',
    footerHowItWorks: 'Como funciona',
    footerAbout: 'Sobre nós',
    footerContact: 'Contato',
    footerPrivacy: 'Política de privacidade (em inglês)',
    footerTerms: 'Termos e condições (em inglês)',
    ogImageAlt: 'EZ Video Compressor: um compressor de vídeo online grátis que funciona no seu navegador',
  },

  tool: {
    dropHere: 'Solte um vídeo aqui',
    chooseVideo: 'Escolha um vídeo',
    orChoose: 'ou [escolha um arquivo] do seu dispositivo',
    tapToPick: 'Toque aqui para escolher um das suas [fotos ou arquivos]',
    formats: 'Funciona com MP4, MOV, MKV e WebM.',
    paste: 'Você também pode colar um vídeo.',
    changeVideo: 'Trocar vídeo',
    howShrink: 'Como devemos reduzir?',
    pickQuality: 'Escolher a qualidade',
    hitSize: 'Definir um tamanho',
    presets: {
      small: { label: 'Menor arquivo', blurb: 'Maior economia, imagem mais suave' },
      balanced: { label: 'Equilibrado', blurb: 'Ótimo para compartilhar e enviar' },
      high: { label: 'Melhor qualidade', blurb: 'Parece igual e ainda fica menor' },
    },
    whereGoing: 'Para onde ele vai?',
    limitLine: 'Limite de {limit}, mira em {aim} MB',
    anotherSize: 'Outro tamanho',
    anotherSizeHint: 'Digite abaixo o tamanho que você precisa',
    aimFor: 'Tamanho aproximado',
    unit: 'Unidade',
    moreOptions: 'Mais opções',
    videoFormat: 'Formato do vídeo',
    h264Note: 'roda em qualquer lugar',
    h265Note: 'arquivos menores, mas alguns players não abrem',
    setQuality: 'Definir a qualidade eu mesmo',
    qualityLevel: 'Nível de qualidade',
    frameRate: 'Taxa de quadros',
    automatic: 'Automática',
    upTo30: 'Até 30 fps',
    upTo24: 'Até 24 fps',
    removeSound: 'Remover o som',
    compress: 'Comprimir vídeo',
    progress: 'Progresso da compressão',
    working: 'Comprimindo seu vídeo',
    keepOpen: 'Mantenha esta aba aberta. Seu vídeo fica no seu dispositivo o tempo todo.',
    cancel: 'Cancelar',
    sizeCompared: 'Comparação entre o tamanho original e o comprimido',
    original: 'Original',
    compressed: 'Comprimido',
    changeSettings: 'Mudar configurações',
    compressAnother: 'Comprimir outro',
    failed: 'Não deu certo',
    tryAgain: 'Tentar de novo',
    chooseAnother: 'Escolher outro vídeo',
  },

  messages: {
    decimal: ',',
    units: 'B KB MB GB TB',
    notAVideo: 'Isso não parece um vídeo. Escolha um arquivo MP4, MOV, MKV ou WebM.',
    largeFile: 'Este arquivo é grande, então pode demorar um pouco. Mantenha esta aba aberta até terminar.',
    reading: 'Lendo seu vídeo',
    selected: '{name} selecionado.',
    unreadable: 'Não foi possível ler este arquivo. Ele pode estar danificado ou em um formato que ainda não suportamos. Tente um arquivo MP4, MOV, MKV ou WebM.',
    noVideoTrack: 'Nenhum vídeo foi encontrado neste arquivo.',
    cantDecode: 'Seu navegador não consegue abrir o formato deste vídeo ({codec}). Tente o Chrome ou o Edge, ou converta para MP4 antes.',
    cantDecodeUnknown: 'desconhecido',
    cantLoad: 'O compressor não carregou. Verifique sua conexão com a internet e recarregue a página.',
    noSupport: 'Este navegador ainda não consegue comprimir vídeos. Tente a versão mais recente do Chrome, Edge, Safari ou Firefox em um computador.',
    targetEmpty: 'Digite um tamanho maior que zero.',
    targetNotSmaller: 'Isso não é menor que o original ({size}). Escolha um tamanho menor.',
    targetTooSmall: 'Pequeno demais para um vídeo de {duration}. Tente pelo menos {size}.',
    targetHint: 'De {from} para cerca de {to}, {percent}% menor. O resultado pode ficar um pouco abaixo.',
    crfHint: 'Números menores ficam mais bonitos e geram arquivos maiores.',
    crfHintLevel: 'Nível de qualidade {level}. Números menores ficam mais bonitos e geram arquivos maiores.',
    compressing: 'Comprimindo. Isso pode levar alguns minutos.',
    stillWorking: 'Seu vídeo ainda está sendo comprimido.',
    cancelled: 'Cancelado.',
    cancelledError: 'Compressão cancelada.',
    etaUnderMinute: 'Falta menos de um minuto',
    etaOneMinute: 'Falta cerca de 1 minuto',
    etaMinutes: 'Faltam cerca de {minutes} minutos',
    etaHours: 'Faltam cerca de {hours} horas',
    saveType: 'Vídeo MP4',
    somethingWrong: 'Algo deu errado. Tente de novo.',
    fileGone: 'Seu computador parou de liberar este arquivo no meio do caminho. Se ele estiver no OneDrive, no iCloud ou em uma unidade de rede, copie-o para uma pasta local antes e tente de novo.',
    tooBig: 'Este vídeo é grande demais para o seu navegador. Tente Menor arquivo ou um trecho mais curto.',
    stopped: 'A compressão parou inesperadamente. Tente de novo ou escolha Menor arquivo.',
    cantSave: 'Não conseguimos salvar no lugar que você escolheu. Tente de novo e escolha outra pasta.',
    cantEncode: 'Seu navegador não consegue criar vídeo {codec}. Abra "Mais opções" e escolha H.264, ou tente o Chrome, o Edge ou o Safari.',
    cantDecodeFormat: 'Seu navegador não consegue abrir o formato deste vídeo. Tente o Chrome ou o Edge, ou converta para MP4 antes.',
    empty: 'O arquivo comprimido veio vazio.',
    overTarget: 'Não conseguimos deixar este vídeo abaixo de {target}. Ele ficou com {size}.',
    soundDropped: 'Não foi possível manter o som, porque seu navegador não consegue processar este formato de áudio.',
    cutShort: 'Só foi possível ler os primeiros {duration} deste vídeo, então a cópia comprimida é mais curta. O arquivo original pode estar danificado.',
    noSavings: 'Sem economia',
    savedLine: 'Seu vídeo foi de {from} para {to} em {took}.',
    notSmallerLine: 'Este vídeo já estava bem comprimido, então o resultado ficou {percent}% maior. Tente a opção Menor arquivo.',
    oneSecond: '1 segundo',
    seconds: '{count} segundos',
    sizeBarSmaller: 'O vídeo comprimido tem {percent}% do tamanho original',
    sizeBarNotSmaller: 'O vídeo comprimido não é menor que o original',
    download: 'Baixar vídeo comprimido',
    downloadAnyway: 'Baixar mesmo assim',
    savedTo: 'Salvo no seu computador como {name}, no lugar que você escolheu.',
    h265Note: 'Arquivos H.265 são menores, mas alguns players e navegadores não conseguem abri-los. Se a prévia ficar em branco, comprima de novo com H.264.',
    done: 'Pronto. Você economizou {percent} por cento.',
    doneNotSmaller: 'Pronto. O resultado não é menor que o original.',
  },

  home: {
    title: 'Compressor de vídeo grátis online, sem cadastro e sem marca d’água',
    description:
      'Compressor de vídeo online e grátis que funciona no seu navegador. Reduza MP4, MOV, MKV e WebM para qualquer tamanho, como 8 MB para o Discord. Sem upload, sem cadastro e sem marca d’água.',
    schemaDescription:
      'Compressor de vídeo online e grátis que funciona no seu navegador. Reduza vídeos para qualquer tamanho, como 8 MB para o Discord. Nada é enviado, sem cadastro e sem marca d’água.',
    heroAria: 'Comprimir um vídeo',
    heroLabel: 'Compressor de vídeo online grátis',
    heroTitle: 'Vídeos grandes, arquivos pequenos.',
    heroIntro:
      'Comprima vídeos direto no navegador, para o Discord, o e-mail ou qualquer lugar com limite de tamanho. Nada do que você envia fica salvo, sem cadastro e sem marca d’água.',
    stepsTitle: 'Três passos. Sem conta.',
    steps: [
      { title: 'Adicione seu vídeo', body: 'Solte, cole ou escolha um arquivo. Ele abre aqui mesmo, no seu navegador.' },
      { title: 'Escolha o tamanho', body: 'Escolha uma qualidade ou diga o tamanho de arquivo que você precisa.' },
      { title: 'Baixe', body: 'Confira a prévia e o novo tamanho e salve o vídeo menor.' },
    ],
    whyTitle: 'Feito para quem só quer um arquivo menor.',
    features: [
      {
        title: 'Seu vídeo fica no seu dispositivo',
        body: 'A compressão acontece dentro do navegador, então não há upload. Nada é enviado a um servidor, guardado ou visto por outras pessoas.',
      },
      {
        title: 'Sem limite de tamanho da nossa parte',
        body: 'Muitas ferramentas online param em algumas centenas de megabytes se você não pagar. Nós não colocamos limite. O único é a memória do seu dispositivo.',
      },
      {
        title: 'Grátis e sem marca d’água',
        body: 'Sem conta, sem teste e sem logo estampado no seu vídeo.',
      },
      {
        title: 'Você escolhe o equilíbrio',
        body: 'Escolha uma qualidade, mire em um tamanho de arquivo ou mude o formato e a taxa de quadros.',
      },
    ],
    guideTitle: 'Um compressor de vídeo grátis que funciona no navegador.',
    guide: [
      {
        title: 'O que um compressor de vídeo faz',
        body: [
          'Um compressor de vídeo deixa um arquivo de vídeo menor, para que seja mais rápido de enviar, subir e guardar. As câmeras de celular gravam com taxas de bits muito altas, então um clipe de um minuto passa facilmente de 100 MB. A maior parte desses dados são detalhes que você nunca vai notar na tela do celular ou em uma conversa. A compressão recodifica o vídeo de forma mais eficiente: mantém a imagem que você vê e descarta os dados que você não vê.',
          'O EZ Video Compressor faz isso no seu próprio dispositivo. Adicione um vídeo, escolha o quanto quer reduzir e baixe o resultado em MP4. Não há nada para instalar nem conta para criar.',
        ],
      },
      {
        title: 'Compressor de vídeo online grátis e sem upload',
        body: [
          'A maioria dos compressores de vídeo online envia seu arquivo para um servidor, comprime lá e faz você baixar de novo. Isso significa esperar o upload, às vezes esperar numa fila e confiar suas imagens ao servidor de outra pessoa. Os planos gratuitos costumam ter limite de tamanho, limite diário ou marca d’água para empurrar você a pagar.',
          'Este compressor de vídeo grátis funciona de outro jeito. A página carrega uma vez e depois o navegador faz o trabalho com o codificador de vídeo do seu dispositivo, usando a placa de vídeo quando possível. Seu vídeo nunca sai do seu computador ou celular, o que combina com vídeos de família, gravações de trabalho e tudo o que você prefere guardar para si. Sem marca d’água, sem cadastro, e não limitamos o tamanho do arquivo. O único limite é a memória do seu dispositivo.',
          'E é grátis de verdade, sem plano pago e sem período de teste. Seu próprio dispositivo faz a compressão, então não temos custo de servidor por vídeo para repassar a você.',
        ],
      },
      {
        title: 'Compressor de vídeo para o Discord',
        body: [
          'O Discord limita o tamanho dos arquivos que você pode enviar sem Nitro. Desde agosto de 2026, o limite gratuito é de 20 MB por arquivo. Antes era de 10 MB e, por anos, de 8 MB, por isso tantos guias ainda falam em comprimir vídeo para 8 MB. Quando um clipe é grande demais, o Discord recusa e sugere fazer upgrade.',
          'Para usar como compressor de vídeo para o Discord, escolha "Definir um tamanho" e digite o tamanho que você precisa. Uns 19 MB deixam você com folga abaixo do limite gratuito atual. Digite 8 MB se quiser um arquivo que também caiba em limites antigos ou nas regras próprias de um servidor. O compressor calcula a taxa de bits a partir da duração do vídeo, e o resultado fica no tamanho que você pediu ou um pouco abaixo.',
          'O mesmo vale para qualquer site com limite de upload, como anexos de e-mail, formulários, apps de conversa e plataformas de cursos.',
          'Vai mandar pelo Discord? Nosso [compressor de vídeo para Discord](/discord-video-compressor/) (em inglês) tem tamanhos de um clique para contas gratuitas e Nitro Basic.',
        ],
      },
      {
        title: 'Como ter o melhor resultado',
        body: [
          'Comece com Equilibrado. É rápido e reduz bastante o tamanho do arquivo. Use Melhor qualidade para vídeos que você quer guardar e Menor arquivo quando o tamanho importa mais que os detalhes.',
          'Gravações de tela e vídeos de alguém falando diminuem bem com uma taxa de quadros menor, e se um clipe não precisa de som, removê-lo economiza mais um pouco.',
          'Antes de baixar, confira a prévia e o novo tamanho. Se ainda não estiver pequeno o bastante, volte e tente uma opção mais forte. Seu arquivo original nunca é alterado.',
        ],
      },
      {
        title: 'Formatos e dispositivos',
        body: [
          'Você pode adicionar arquivos MP4, MOV, MKV e WebM, o que cobre vídeos de iPhone, celulares Android, gravadores de tela, câmeras e a maioria dos downloads. O arquivo comprimido é sempre um MP4 com vídeo H.264, que roda em quase todo lugar: Windows, Mac, iPhone, Android, Discord, WhatsApp e redes sociais. Se o seu dispositivo consegue criar vídeo H.265, você também verá essa opção para arquivos ainda menores, embora alguns players não abram H.265. Formatos antigos como AVI, WMV e FLV ainda não são suportados.',
          'O compressor usa o WebCodecs, um recurso dos navegadores modernos, e funciona melhor no Chrome e no Edge. Se o seu navegador não consegue comprimir vídeo, a página avisa logo no começo em vez de falhar no meio do caminho.',
        ],
      },
      {
        title: 'Por que usar o EZ Video Compressor',
        body: [
          'Quando você só precisa de um arquivo menor, um compressor de vídeo não deveria pedir conta, upload nem assinatura. O EZ Video Compressor é um compressor de vídeo online e grátis que mantém seu vídeo privado, deixa você mirar em um tamanho exato e entrega um MP4 limpo, sem marca d’água. Solte um vídeo no topo desta página para experimentar.',
        ],
      },
    ],
    faqTitle: 'Perguntas frequentes sobre o compressor de vídeo',
    faqs: [
      {
        q: 'O que é um compressor de vídeo?',
        a: 'Um compressor de vídeo é uma ferramenta que deixa arquivos de vídeo menores. Ele recodifica o vídeo de forma mais eficiente, então o arquivo ocupa menos espaço e continua com quase a mesma aparência. O EZ Video Compressor é um compressor grátis que funciona no navegador, sem instalar nada.',
      },
      {
        q: 'O que um compressor de vídeo faz?',
        a: 'Ele reduz a quantidade de dados usada em cada segundo de vídeo e também pode diminuir a resolução ou a taxa de quadros. Assim, um arquivo grande vira um menor, mais rápido de subir, de mandar por e-mail ou mensagem e de guardar no celular ou no computador.',
      },
      {
        q: 'Qual é o melhor compressor de vídeo grátis?',
        a: 'O melhor é o que deixa seu arquivo pequeno o bastante sem estragá-lo, e sem pegadinhas. O EZ Video Compressor é grátis, não coloca marca d’água, não pede conta, não limita o tamanho e nunca envia seu vídeo, porque comprime no seu próprio dispositivo. Você ainda pode mirar em um tamanho de arquivo exato, algo que a maioria das ferramentas grátis não faz.',
      },
      {
        q: 'Como usar este compressor de vídeo, passo a passo?',
        a: '1. Solte seu vídeo na caixa no topo desta página, cole ou clique em "escolha um arquivo". 2. Escolha uma qualidade (Menor arquivo, Equilibrado ou Melhor qualidade) ou escolha "Definir um tamanho" e digite o tamanho que você precisa. 3. Clique em "Comprimir vídeo" e espere a barra de progresso terminar. 4. Confira a prévia e o novo tamanho e baixe seu MP4 menor.',
      },
      {
        q: 'Como comprimir um vídeo?',
        a: 'Abra um compressor de vídeo como este, adicione seu vídeo, escolha o quanto quer reduzir e salve o resultado. Aqui você pode escolher um nível de qualidade ou digitar um tamanho em MB. Um clipe curto leva segundos e um vídeo longo em 4K pode levar alguns minutos, dependendo do seu dispositivo.',
      },
      {
        q: 'Este compressor de vídeo é grátis mesmo?',
        a: 'Sim. O EZ Video Compressor é totalmente grátis, sem plano pago, sem período de teste e sem limite de quantos vídeos você comprime. Seu próprio dispositivo faz o trabalho, então não temos custo de servidor por vídeo para repassar a você.',
      },
      {
        q: 'Existe compressor de vídeo grátis sem marca d’água?',
        a: 'Sim, este. O EZ Video Compressor nunca coloca marca d’água ou logo no seu vídeo, e você não precisa se cadastrar. O arquivo que você baixa é só o seu vídeo, menor.',
      },
      {
        q: 'Posso usar este compressor de vídeo para o Discord?',
        a: 'Sim. Escolha "Definir um tamanho" e digite um tamanho um pouco abaixo do seu limite de upload do Discord, como 19 MB para o limite gratuito de 20 MB, ou 8 MB para limites antigos. O resultado fica no tamanho que você digitou ou um pouco abaixo, então o Discord vai aceitar.',
      },
      {
        q: 'Comprimir um vídeo reduz a qualidade?',
        a: 'Um pouco, mas muitas vezes nem dá para notar. A opção Melhor qualidade foi pensada para parecer igual para a maioria das pessoas, mesmo economizando espaço. Equilibrado serve bem para compartilhar, e Menor arquivo economiza mais, com uma imagem mais suave. Quanto mais você reduz um vídeo longo, mais detalhes ele perde, então diminuir a resolução costuma ficar melhor do que espremer uma imagem grande num arquivo minúsculo.',
      },
    ],
  },

  howItWorks: {
    title: 'Como funciona | EZ Video Compressor',
    description:
      'Saiba como o EZ Video Compressor reduz vídeos dentro do seu navegador, o que cada configuração faz e como conseguir o menor arquivo.',
    h1: 'Como funciona',
    intro: 'Seu próprio dispositivo faz o trabalho. Nenhum servidor envolvido.',
    sections: [
      {
        title: 'No seu dispositivo',
        blocks: [
          'Os navegadores modernos conseguem ler, decodificar e codificar vídeo sozinhos, usando o hardware de vídeo do seu computador quando ele tem um. O EZ Video Compressor usa essa capacidade embutida. Quando você adiciona um vídeo, ele é lido direto do seu disco, recodificado no tamanho e na qualidade que você escolheu e devolvido para você baixar. Não há nada para instalar nem nada para esperar de um servidor.',
        ],
      },
      {
        title: 'O que as configurações fazem',
        blocks: [
          [
            '**Menor arquivo, Equilibrado, Melhor qualidade.** Definem quantos detalhes o codificador pode descartar. Menor arquivo economiza mais espaço e fica mais suave. Melhor qualidade fica quase idêntico na maioria dos vídeos.',
            '**Definir um tamanho.** Diga qual deve ser o tamanho do resultado, como 25 MB para um e-mail. Calculamos a qualidade necessária para chegar perto disso. Normalmente o resultado fica um pouco abaixo.',
            '**Mais opções.** Limite a taxa de quadros, remova o som ou defina você mesmo o nível de qualidade. Em dispositivos que conseguem criar vídeo H.265, você também pode escolhê-lo para ter arquivos menores.',
          ],
        ],
      },
      {
        title: 'Como conseguir o menor arquivo',
        blocks: [
          [
            'Remova o som se não precisar dele.',
            'Limite a taxa de quadros a 30 fps em vídeos gravados a 60.',
            'Tente Menor arquivo e só suba se a imagem ficar suave demais.',
          ],
        ],
      },
      {
        title: 'Limites que vale a pena conhecer',
        blocks: [
          [
            'A compressão usa a memória e o hardware de vídeo do seu dispositivo. Vídeos longos ou muito grandes podem demorar, e no celular arquivos muito grandes podem não terminar.',
            'Mantenha a aba aberta enquanto ele trabalha. Fechar a aba interrompe o processo.',
            'O resultado é sempre um MP4, e lemos arquivos MP4, MOV, MKV e WebM. Formatos antigos como AVI, WMV e FLV ainda não são suportados.',
            'Se um vídeo já estiver muito comprimido, o resultado pode não ficar menor, e nós avisamos.',
          ],
        ],
      },
    ],
    outro: 'Pronto para experimentar? [Comprima um vídeo](/).',
  },

  about: {
    title: 'Sobre nós | EZ Video Compressor',
    description:
      'Por que o EZ Video Compressor existe: um compressor de vídeo grátis e privado que funciona no seu navegador, sem upload, sem cadastro e sem marca d’água.',
    h1: 'Sobre nós',
    intro: 'O EZ Video Compressor deixa vídeos grandes pequenos, com rapidez e privacidade, direto no seu navegador.',
    sections: [
      {
        title: 'Por que criamos',
        blocks: [
          'Os vídeos estão cada vez maiores, e os lugares para onde os enviamos continuam tendo limites: Discord, e-mail, formulários e apps de conversa. A maioria dos compressores online resolve isso enviando seu vídeo para os servidores deles e depois fazendo você esperar, se cadastrar ou aceitar uma marca d’água. Achamos que um vídeo pessoal não deveria precisar sair do seu dispositivo só para ficar menor.',
        ],
      },
      {
        title: 'O que ele tem de diferente',
        blocks: [
          [
            '**Privado.** Seu vídeo é comprimido no seu próprio dispositivo e nunca é enviado.',
            '**Grátis.** Sem cadastro, sem marca d’água e sem limite de quantos vídeos você comprime.',
            '**Rápido.** Usa o hardware de vídeo do seu próprio dispositivo, sem nada para enviar ou baixar antes.',
            '**Simples.** Escolha uma qualidade ou digite o tamanho de arquivo que você precisa e baixe um MP4 que roda em qualquer lugar.',
          ],
        ],
      },
      {
        title: 'Como funciona',
        blocks: [
          'Os navegadores modernos conseguem ler e codificar vídeo sozinhos. O EZ Video Compressor coloca essa capacidade por trás de algumas escolhas simples. Leia [como funciona](/how-it-works/) para ver os detalhes ou confira nossa [política de privacidade](/privacy/) (em inglês).',
        ],
      },
      {
        title: 'Fale com a gente',
        blocks: ['Adoraríamos saber o que funciona e o que não funciona. [Entre em contato](/contact/) com dúvidas, relatos de erros ou ideias.'],
      },
    ],
    cta: 'Comprimir um vídeo',
  },

  contact: {
    title: 'Contato | EZ Video Compressor',
    description: 'Fale com o EZ Video Compressor por e-mail com dúvidas, relatos de erros ou ideias para o compressor de vídeo online grátis.',
    h1: 'Contato',
    intro: 'Encontrou um erro, tem uma ideia ou uma dúvida sobre privacidade? Mande um e-mail.',
    emailUs: 'Enviar e-mail',
    orWrite: 'ou escreva para {email}',
    sections: [
      {
        title: 'Como relatar um problema',
        blocks: [
          'Estas informações nos ajudam a encontrar a causa rapidamente:',
          [
            'seu dispositivo e navegador, por exemplo "iPhone 15, Safari" ou "notebook com Windows, Chrome";',
            'o formato, o tamanho e a duração do vídeo, por exemplo "MOV, 1,2 GB, 8 minutos";',
            'as configurações que você escolheu e a mensagem que apareceu, se houve alguma.',
          ],
          'Não é preciso anexar o vídeo. Nunca vemos os vídeos que você comprime, e preferimos que continue assim.',
        ],
      },
      {
        title: 'Antes de escrever',
        blocks: [
          '[Como funciona](/how-it-works/) explica cada configuração e como conseguir o menor arquivo, e as perguntas no fim da [página inicial](/) respondem às mais comuns.',
        ],
      },
    ],
  },

  notFound: {
    title: 'Página não encontrada | EZ Video Compressor',
    description: 'Esta página não existe. Comprima um vídeo na página inicial.',
    label: 'Erro 404',
    h1: 'Esta página não existe.',
    body: 'O link pode estar desatualizado ou ter sido digitado errado. O compressor fica na página inicial.',
    cta: 'Comprimir um vídeo',
  },
} satisfies Dict;
