// Copyright (c) 2026 Gabriel Worm
// SPDX-License-Identifier: PolyForm-Noncommercial-1.0.0
// Source: https://github.com/ntworm/ableton-rc-setlist

/* The words of the app window, in Portuguese and English. */
(function appStrings(globalScope) {
  'use strict';

  const STRINGS = {
    'tab.show': ['Show', 'Show'],
    'tab.setlists': ['Setlists', 'Setlists'],
    'tab.settings': ['Ajustes', 'Settings'],
    'tab.network': ['Rede', 'Network'],

    'bar.lock': ['Travar o painel', 'Lock the panel'],
    'bar.unlock': ['Destravar o painel', 'Unlock the panel'],
    'bar.fullscreen': ['Tela cheia', 'Full screen'],
    'bar.fullscreenExit': ['Sair da tela cheia', 'Exit full screen'],
    'bar.live': ['Live', 'Live'],
    'bar.noLive': ['Sem Live', 'No Live'],

    'show.next': ['Próxima', 'Next'],
    'show.end': ['Fim', 'End'],
    'st.server': ['Servidor', 'Server'],
    'st.network': ['Rede', 'Network'],
    'st.down': ['sem resposta', 'no answer'],
    'mk.noColor': ['Sem cor', 'No colour'],
    'set.rainbow': ['Colorir em arco-íris', 'Colour as a rainbow'],
    'show.nextSongLabel': ['Próxima música', 'Next song'],
    'show.endOfSet': ['Fim do show', 'End of the show'],
    'show.modeEdit': ['Edição', 'Edit'],
    'show.modeShow': ['Show', 'Show'],
    'show.mode': ['Modo do painel', 'Panel mode'],
    'show.labelShow': ['Show', 'Show'],
    'show.labelBar': ['Compasso', 'Bar'],
    'show.bar': ['Compasso e tempo dentro da música', 'Bar and beat in the song'],
    'show.loop': ['Loop', 'Loop'],
    'show.songClock': ['Tempo da música', 'Song time'],
    'show.setClock': ['Tempo do show', 'Show time'],
    'show.countIn': ['Contagem', 'Count-in'],
    'show.click': ['Click', 'Click'],
    'show.guide': ['Guia', 'Guide'],
    'show.guideHint': [
      'Liga e desliga a faixa guia no Live',
      'Turns the guide track on and off in Live',
    ],
    'show.guideNone': ['Escolha a faixa guia em Ajustes', 'Choose the guide track in Settings'],
    'show.guideMissing': [
      'A faixa guia não está neste set: escolha outra em Ajustes',
      'The guide track is not in this set: choose another in Settings',
    ],
    'show.refresh': ['Recarregar do Live', 'Reload from Live'],
    'show.prevSong': ['Música anterior (segure)', 'Previous song (hold)'],
    'show.prevSection': ['Seção anterior (segure)', 'Previous section (hold)'],
    'show.play': ['Play', 'Play'],
    'show.stop': ['Stop (segure)', 'Stop (hold)'],
    'show.nextSection': ['Próxima seção (segure)', 'Next section (hold)'],
    'show.nextSong': ['Próxima música (segure)', 'Next song (hold)'],
    'show.hold': ['Segure para confirmar', 'Hold to confirm'],
    'show.sections': ['Mostrar ou esconder as seções', 'Show or hide the sections'],
    'show.noLive.title': ['Sem conexão com o Live', 'No connection to Live'],
    'set.openActiveOnly': [
      'Use este setlist para ver e ordenar as músicas dele',
      'Use this setlist to see and order its songs',
    ],
    'live.setChanged': [
      'O set mudou enquanto a ficha estava aberta: abra de novo',
      'The set changed while the sheet was open: open it again',
    ],
    'live.stopFirst': ['Pare o Live antes de mudar isto', 'Stop Live before changing this'],
    'live.failed': ['O Live não fez o que foi pedido', 'Live did not do what was asked'],
    'show.noSongs.title': ['Nenhuma música no set', 'No song in the set'],
    'show.noSongs.body': [
      'Marque cada música e seção com um locator no Arranjo do Live.',
      "Mark each song and section with a locator in Live's Arrangement.",
    ],
    'show.noLive.body': [
      'O app reconecta sozinho quando o Live responde.',
      'The app reconnects by itself when Live answers.',
    ],
    'show.step1': ['Instale o RC Bridge no Live', 'Install the RC Bridge in Live'],
    'show.step2': ['Abra o Live e escolha o RCBridge', 'Open Live and choose RCBridge'],
    'show.step2sub': [
      'Preferências > Tempo & MIDI > Control Surface: RCBridge.',
      'Settings > Tempo & MIDI > Control Surface: RCBridge.',
    ],
    'show.step3': ['Marque as músicas com locators', 'Mark the songs with locators'],
    'show.step3sub': [
      'Um locator por música no Arranjo; uma seção é MÚSICA > SEÇÃO.',
      'One locator per song in the Arrangement; a section is SONG > SECTION.',
    ],
    'show.slave': [
      'Slave seguindo o master. Para navegar, mude para Independente.',
      'Slave following the master. To navigate, switch to Independent.',
    ],
    'show.peerDown': ['sem resposta', 'not answering'],
    'show.locked': ['Painel travado', 'Panel locked'],
    'show.reloaded': ['Setlist recarregado do Live', 'Setlist reloaded from Live'],

    'set.new': ['Novo setlist', 'New setlist'],
    'set.import': ['Importar', 'Import'],
    'set.active': ['No show', 'In the show'],
    'set.songs': ['músicas', 'songs'],
    'set.use': ['Usar no show', 'Use in the show'],
    'set.rename': ['Renomear', 'Rename'],
    'set.export': ['Exportar setlist (pacote)', 'Export setlist (package)'],
    'set.csv': ['Exportar CSV', 'Export CSV'],
    'set.delete': ['Apagar', 'Delete'],
    'set.deleted': ['Apagados', 'Deleted'],
    'set.restore': ['Restaurar', 'Restore'],
    'set.pull': ['Trazer do master', 'Bring from master'],
    'set.pullSub': [
      'Copia o setlist do computador master',
      'Copies the setlist of the master computer',
    ],
    'set.pullMasterOnly': [
      'Este computador é o master: só um slave traz do master',
      'This computer is the master: only a slave brings from the master',
    ],
    'set.back': ['Setlists', 'Setlists'],
    'set.name': ['Nome do setlist', 'Setlist name'],
    'set.create': ['Criar', 'Create'],
    'set.importTitle': ['Importar setlist', 'Import setlist'],
    'set.importHint': [
      'Setlists exportados (pacotes .rcsetlist)',
      'Exported setlists (.rcsetlist packages)',
    ],
    'set.copyPath': ['Copiar caminho', 'Copy path'],
    'set.exported': ['Pacote salvo na pasta do app', 'Package saved in the app folder'],
    'set.csvDone': ['CSV exportado', 'CSV exported'],
    'set.drag': ['Arraste para mudar a ordem', 'Drag to change the order'],
    'set.stoppedOnly': [
      'Criar, renomear e apagar pedem o Live parado.',
      'Creating, renaming and deleting need Live stopped.',
    ],

    'mk.song': ['Música', 'Song'],
    'mk.section': ['Seção', 'Section'],
    'mk.name': ['Nome', 'Name'],
    'mk.color': ['Cor', 'Colour'],
    'mk.bpm': ['Andamento', 'Tempo'],
    'mk.loop': ['Loop', 'Loop'],
    'mk.loopOff': ['Desligado', 'Off'],
    'mk.loopInf': ['Sempre', 'Forever'],
    'mk.loopN': ['N vezes', 'N times'],
    'mk.times': ['Vezes', 'Times'],
    'mk.click': ['Click', 'Click'],
    'mk.inherit': ['Herdar', 'Inherit'],
    'mk.on': ['Ligado', 'On'],
    'mk.off': ['Desligado', 'Off'],
    'mk.after': ['Ao terminar', 'When it ends'],
    'mk.go': ['Seguir', 'Go on'],
    'mk.stop': ['Parar', 'Stop'],
    'mk.skip': ['Pular esta', 'Skip this'],
    'mk.jump': ['Pular para', 'Jump to'],
    'mk.jumpNone': ['Seção seguinte', 'Following section'],
    'mk.notes': ['Notas', 'Notes'],
    'mk.lyrics': ['Letra', 'Lyrics'],
    'mk.sections': ['Seções', 'Sections'],
    'mk.lyricsHint': [
      'Cole a letra, uma linha por verso. Uma linha que já vem com tempo, como [01:02.30], chega com ele; uma linha que você só corrigiu guarda o tempo que tinha.',
      'Paste the lyrics, one line per verse. A line that comes with its time, as [01:02.30], keeps it; a line you only corrected keeps the time it had.',
    ],
    'mk.lyricsAll': ['Todas as linhas têm tempo', 'Every line has its time'],
    'mk.lyricsPlay': [
      'Toque esta música para marcar as linhas',
      'Play this song to time its lines',
    ],
    'mk.lyricsSaved': ['Letra salva', 'Lyrics saved'],

    'ly.song': ['Música', 'Song'],
    'ly.loading': ['Carregando…', 'Loading…'],
    'ly.empty': ['Sem letra', 'No lyrics'],
    'ly.draft': ['Rascunho', 'Draft'],
    'ly.untimed': ['sem tempo', 'without a time'],
    'ly.unsaved': ['Não salvo', 'Not saved'],
    'ly.saved': ['Salvo', 'Saved'],
    'ly.modeLive': ['Ouvindo', 'Listening'],
    'ly.modeOffline': ['Sem ouvir', 'Without listening'],
    'ly.playFromTop': ['Tocar do início', 'Play from the top'],
    'ly.stop': ['Parar', 'Stop'],
    'ly.liveHint': [
      'Espaço marca a linha laranja no momento em que ela entra. Backspace desfaz a última marca; ↑ ↓ escolhem a linha. Um tempo também se corrige à mão.',
      'Space times the orange line the moment it comes in. Backspace takes back the last mark; ↑ ↓ pick the line. A time can also be corrected by hand.',
    ],
    'ly.offlineHint': [
      'Abra uma seção e clique no compasso onde a linha laranja entra. Um tempo dentro do compasso se escreve na caixa da linha: 17.3 é o terceiro tempo do 17. Conta do marcador da música,',
      'Open a section and click the bar where the orange line comes in. A beat inside the bar is typed in the box of the line: 17.3 is the third beat of 17. Counted from the locator of the song,',
    ],
    'ly.nextLine': ['Próxima linha', 'Next line'],
    'ly.loose': ['Sem lugar ainda', 'No place yet'],
    'ly.countsAt': ['a', 'at'],
    'ly.otherSong': ['O Live está tocando outra música', 'Live is playing another song'],
    'ly.badBar': [
      'Compasso não entendido: escreva 17 ou 17.3',
      'Bar not understood: type 17 or 17.3',
    ],
    'ly.badClock': ['Tempo não entendido: escreva 1:23.45', 'Time not understood: type 1:23.45'],
    'ly.barLabel': ['Compasso da linha', 'Bar of the line'],
    'ly.clockLabel': ['Tempo da linha', 'Time of the line'],
    'ly.bar': ['comp.', 'bar'],
    'ly.end': ['Fim da letra', 'End of the lyrics'],
    'ly.editText': ['Editar texto', 'Edit text'],
    'ly.oldDraft': ['Rascunho antigo sem vínculo', 'Unverified previous draft'],
    'ly.oldDraftHelp': [
      'Pode ser de outro Set ou localizador. Confira a origem e copie o que precisar. Nada foi aplicado.',
      'This may belong to another Set or locator. Verify its origin and copy what you need. Nothing was applied.',
    ],
    'ly.textDone': ['Pronto', 'Done'],
    'ly.pastePlaceholder': ['Cole a letra aqui', 'Paste the lyrics here'],
    'ly.fill': ['Preencher vazios', 'Fill the gaps'],
    'ly.filled': ['linhas ganharam tempo', 'lines got a time'],
    'ly.nothingToFill': [
      'Nada a preencher: os vazios precisam de uma linha com tempo antes',
      'Nothing to fill: a gap needs a timed line before it',
    ],
    'set.tabSongs': ['Músicas', 'Songs'],
    'set.tabLyrics': ['Letras', 'Lyrics'],
    'set.lyricsNone': ['sem letra', 'no lyrics'],
    'set.lyricsLines': ['linhas', 'lines'],
    'set.lyricsUntimed': ['sem tempo', 'without a time'],
    'set.lyricsDraft': ['rascunho não salvo', 'unsaved draft'],
    'set.lyricsHint': [
      'A letra abre numa janela própria: o Show continua à mão para tocar a música enquanto você marca.',
      'The lyrics open in a window of their own: the Show stays at hand to play the song while you time it.',
    ],

    'cfg.phone': ['Celular', 'Phone'],
    'cfg.phoneUnavailable': [
      'Celular indispon\u00edvel: o certificado n\u00e3o carregou. Reinicie o app.',
      'Phone unavailable: the certificate did not load. Restart the app.',
    ],
    'cfg.control': ['Controle', 'Control'],
    'cfg.display': ['Display', 'Display'],
    'cfg.copy': ['Copiar', 'Copy'],
    'cfg.open': ['Abrir no navegador', 'Open in browser'],
    'cfg.address': ['Endereço', 'Address'],
    'cfg.sameWifi': [
      'O celular precisa estar na mesma rede deste computador.',
      'The phone must be on the same network as this computer.',
    ],
    'cfg.cert': ['Certificado', 'Certificate'],
    'cfg.certRow': ['Instalar no celular', 'Install on the phone'],
    'cfg.certSub': ['Uma vez por celular', 'Once per phone'],
    'cfg.cert1': [
      'Leia o QR code com a câmera do celular.',
      'Scan the QR code with the phone camera.',
    ],
    'cfg.cert2': [
      'Baixe e instale o certificado do RC Setlist.',
      'Download and install the RC Setlist certificate.',
    ],
    'cfg.cert3': [
      'Confie nele nos ajustes do celular e abra o Controle.',
      'Trust it in the phone settings and open Control.',
    ],
    'cfg.options': ['Opções', 'Options'],
    'cfg.autoStart': ['Iniciar o servidor ao abrir', 'Start the server on open'],
    'cfg.writeTempo': ['Definir o tempo do Live ao pular', 'Set Live tempo on jump'],
    'cfg.guide': ['Faixa guia', 'Guide track'],
    'cfg.guideHint': [
      'O botão Guia do Show liga e desliga esta faixa no Live.',
      'The Guide button of the Show turns this track on and off in Live.',
    ],
    'cfg.guideNone': ['Nenhuma', 'None'],
    'cfg.guideGone': ['não está no set', 'not in the set'],
    'cfg.writeTempoHint': [
      'Deixe desligado se o Arrangement tem automação de tempo.',
      'Leave off if the Arrangement has tempo automation.',
    ],
    'cfg.language': ['Idioma', 'Language'],
    'cfg.shortcuts': ['Atalhos', 'Shortcuts'],
    'cfg.midi': ['MIDI', 'MIDI'],
    'cfg.keyboard': ['Teclado', 'Keyboard'],
    'cfg.server': ['Servidor', 'Server'],
    'cfg.running': ['Rodando', 'Running'],
    'cfg.stopped': ['Parado', 'Stopped'],
    'cfg.port': ['porta', 'port'],
    'cfg.bridgeOk': ['conectado ao Live', 'connected to Live'],
    'cfg.bridgeDown': ['RC Bridge não responde', 'RC Bridge is not answering'],
    'cfg.test': ['Testar', 'Test'],
    'cfg.start': ['Iniciar', 'Start'],
    'cfg.stop': ['Parar', 'Stop'],
    'cfg.restart': ['Reiniciar', 'Restart'],
    'cfg.help': ['Ajuda', 'Help'],
    'cfg.report': ['Relatar um problema', 'Report a problem'],
    'cfg.clickSound': ['Som da contagem', 'Count-in sound'],
    'cfg.autoReport': ['Enviar falhas automaticamente', 'Send failures automatically'],
    'cfg.autoReportHint': [
      'O erro, onde aconteceu e as últimas linhas dos registros, sem seu nome, pastas, e-mails ou chaves',
      'The error, where it happened and the last log lines, without your name, folders, e-mails or keys',
    ],
    'cfg.logs': ['Registros', 'Logs'],
    'cfg.about': ['Sobre', 'About'],
    'cfg.serverLive': ['Servidor e Live', 'Server and Live'],
    'cfg.setup': ['Configurar o Live', 'Set up Live'],
    'cfg.update': ['Versão nova disponível', 'New version available'],
    'cfg.bridgeInstall': ['Instalar o RC Bridge no Live', 'Install the RC Bridge in Live'],
    'cfg.bridgeReinstall': ['Reinstalar o RC Bridge no Live', 'Reinstall the RC Bridge in Live'],
    'cfg.live': ['Live', 'Live'],
    'cfg.connection': ['Endereço e certificado', 'Address and certificate'],
    'cfg.bridgeRow': ['Instalado no Live', 'Installed in Live'],
    'cfg.bridgeSame': ['versão {v}, a mesma deste app', 'version {v}, the same as this app'],
    'cfg.bridgeNone': ['nenhum ainda; este app traz a {v}', 'none yet; this app carries {v}'],
    'cfg.bridgeOlder': ['versão {old}; este app traz a {v}', 'version {old}; this app carries {v}'],
    'cfg.install': ['Instalar', 'Install'],
    'cfg.reinstall': ['Reinstalar', 'Reinstall'],
    'cfg.clear': ['Limpar', 'Clear'],
    'cfg.listening': ['Ouvindo…', 'Listening…'],
    'cfg.bridgeOld': [
      'O RC Bridge do Live é mais antigo que o do app: instale e reinicie o Live.',
      "Live's RC Bridge is older than the app's: install it and restart Live.",
    ],
    'cfg.bridgeDone': [
      'RC Bridge instalado. Reinicie o Live.',
      'RC Bridge installed. Restart Live.',
    ],
    'net.startStopOld': [
      'Start/Stop pede o RC Bridge novo: instale em Ajustes',
      'Start/Stop needs the new RC Bridge: install it in Settings',
    ],
    'cfg.license': ['Licença', 'Licence'],
    'cfg.info': ['Ajuda e informações', 'Help and information'],
    'lic.none': ['Não configurada', 'Not set up'],
    'lic.active': ['Ativada', 'Activated'],
    'lic.trial': ['Teste', 'Trial'],
    'lic.expired': ['Teste vencido', 'Trial ended'],
    'lic.inactive': ['Não ativada', 'Not activated'],
    'cfg.copied': ['Copiado', 'Copied'],
    'cfg.tested': ['RC Bridge respondeu em 2 ms', 'RC Bridge answered in 2 ms'],
    'cfg.learn': ['Aprender', 'Learn'],
    'cfg.none': ['Nenhum', 'None'],
    'cfg.learnKey': ['Aperte uma tecla…', 'Press a key…'],
    'cfg.learnMidi': ['Toque uma nota ou um controle…', 'Play a note or a control…'],
    'cfg.learnHint': [
      'Toque Aprender e depois a tecla ou o controle. Backspace apaga o atalho.',
      'Tap Learn, then the key or the control. Backspace clears the shortcut.',
    ],
    'cfg.mock': ['Só no mockup', 'Mockup only'],
    'cfg.mockLive': ['Live conectado', 'Live connected'],
    'cfg.mockAlert': ['Segundo computador caiu', 'Second computer down'],

    'net.computers': ['Computadores', 'Computers'],
    'net.this': ['Este computador', 'This computer'],
    'net.role': ['Este computador é', 'This computer is'],
    'net.master': ['Master', 'Master'],
    'net.slave': ['Slave', 'Slave'],
    'net.follows': ['Segue', 'Follows'],
    'net.all': ['Tudo', 'All'],
    'net.transport': ['Transporte', 'Transport'],
    'net.independent': ['Independente', 'Independent'],
    'net.ready': ['Prontos para parear', 'Ready to pair'],
    'net.makeSlave': ['Tornar slave', 'Make slave'],
    'net.makeMaster': ['Tornar master', 'Make master'],
    'net.unpair': ['Desparear', 'Unpair'],
    'net.address': ['Endereço do slave', 'Slave address'],
    'net.pair': ['Parear', 'Pair'],
    'net.down': ['sem resposta há', 'no answer for'],
    'net.link': ['Ableton Link', 'Ableton Link'],
    'net.linkOn': ['Link', 'Link'],
    'net.linkPeers': ['pares', 'peers'],
    'net.linkOff': ['Desligado', 'Off'],
    'net.linkLive': ['Ligado no Live', 'On in Live'],
    'net.startStop': ['Sincronizar Start/Stop', 'Start/Stop sync'],
    'net.paired': ['pareado', 'paired'],

    'common.cancel': ['Cancelar', 'Cancel'],
    'common.save': ['Salvar', 'Save'],
    'common.close': ['Fechar', 'Close'],
    'common.more': ['Mais ações', 'More actions'],
  };

  // The language the operator chose, kept on this computer; the first time,
  // the language of the system: Portuguese for any Portuguese, English otherwise.
  const LANG_KEY = 'rc-app-lang';
  // The time zone says where the computer is without asking for a location:
  // a computer in Brazil or Portugal speaks Portuguese even on an English system.
  const PT_ZONES = new Set(
    (
      'America/Sao_Paulo America/Araguaina America/Bahia America/Belem America/Boa_Vista ' +
      'America/Campo_Grande America/Cuiaba America/Eirunepe America/Fortaleza America/Maceio ' +
      'America/Manaus America/Noronha America/Porto_Velho America/Recife America/Rio_Branco ' +
      'America/Santarem Europe/Lisbon Atlantic/Azores Atlantic/Madeira'
    ).split(' '),
  );
  const timeZone = () => {
    try {
      return Intl.DateTimeFormat().resolvedOptions().timeZone || '';
    } catch {
      return '';
    }
  };
  const systemLang = () => {
    const first = (
      globalScope.navigator?.languages?.[0] ||
      globalScope.navigator?.language ||
      'en'
    ).toLowerCase();
    return first.startsWith('pt') || PT_ZONES.has(timeZone()) ? 'pt' : 'en';
  };
  const savedLang = () => {
    try {
      return globalScope.localStorage?.getItem(LANG_KEY) || '';
    } catch {
      return '';
    }
  };
  let lang = savedLang() === 'pt' || savedLang() === 'en' ? savedLang() : systemLang();

  /** The words of a key in the chosen language; the key itself when unknown. */
  function t(key) {
    const pair = STRINGS[key];
    if (!pair) return key;
    return lang === 'en' ? pair[1] : pair[0];
  }

  globalScope.RcStrings = {
    t,
    getLang: () => lang,
    setLang: (next) => {
      lang = next === 'en' ? 'en' : 'pt';
      try {
        globalScope.localStorage?.setItem(LANG_KEY, lang);
      } catch {
        // A page without storage keeps the language for this visit only.
      }
    },
  };
})(globalThis);
