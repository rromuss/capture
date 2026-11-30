// Shared UI messages. Each entry pairs English and Russian.
export const messages = {
  'app.title': ["Capture — Multi-Stream Recorder", "Capture — запись нескольких источников"],
  'app.resize': [
    "Drag to resize · double-click to reset",
    "Перетащи для изменения размера · двойной щелчок сбрасывает размер",
  ],
  'app.unsupportedTitle': ["Unsupported browser", "Браузер не поддерживается"],
  'app.unsupportedBody': [
    "This recorder needs getUserMedia, getDisplayMedia and MediaRecorder. Please use a recent Chrome, Edge or Firefox over http(s).",
    "Для записи нужна поддержка getUserMedia, getDisplayMedia и MediaRecorder. Открой Capture в актуальном Chrome, Edge или Firefox по HTTP или HTTPS.",
  ],

  'settings.language': ["Language", "Язык"],
  'settings.interfaceMode': ["Interface mode", "Режим интерфейса"],
  'settings.simpleMode': ["Simple", "Простой"],
  'settings.advancedMode': ["Advanced", "Расширенный"],

  'source.display': ["Display", "Экран"],
  'source.mainDisplay': ["Main display", "Главный экран"],
  'source.desktop': ["Desktop audio", "Системный звук"],
  'source.tabAudio': ["Desktop audio", "Звук вкладки"],
  'source.namedVideo': ["Video - {title}", "Видео - {title}"],
  'source.namedAudio': ["Audio - {title}", "Аудио - {title}"],
  'source.untitledTab': ["Untitled tab", "Вкладка без названия"],
  'capture.chromeTabFailed': ["Could not add the Chrome tab.", "Не удалось добавить вкладку Chrome."],
  'source.recording': ["recording", "запись"],
  'source.recovered': ["recovered", "восстановленная запись"],

  'kind.video': ["video", "видео"],
  'kind.audio': ["audio", "звук"],
  'kind.display': ["display", "экран"],
  'kind.camera': ["camera", "камера"],
  'kind.mic': ["mic", "микрофон"],
  'kind.desktop': ["desktop", "системный"],

  'status.idle': ["idle", "готово"],
  'status.recording': ["recording", "запись"],
  'status.paused': ["paused", "пауза"],
  'status.stopped': ["stopped", "завершено"],
  'status.ended': ["ended", "отключено"],
  'status.error': ["error", "ошибка"],
  'status.dead': ["not capturing", "нет сигнала"],
  'status.stalled': ["stalled", "зависло"],
  'status.muted': ["muted", "без звука"],
  'status.timelapse': ["time lapse", "ускорение"],
  'status.loading': ["loading", "загрузка"],
  'status.running': ["running", "обработка"],
  'status.ready': ["ready", "готово"],

  'unit.fps': ["{value} fps", "{value} кадр/с"],
  'unit.hz': ["{value} Hz", "{value} Гц"],
  'unit.mbps': ["{value} Mbps", "{value} Мбит/с"],
  'unit.kbps': ["{value} kbps", "{value} кбит/с"],
  'unit.bytes': ["B", "Б"],
  'unit.kilobytes': ["KB", "КБ"],
  'unit.megabytes': ["MB", "МБ"],
  'unit.gigabytes': ["GB", "ГБ"],

  'settings.title': ["Settings", "Настройки"],
  'settings.light': ["Light", "Светлая"],
  'settings.dark': ["Dark", "Тёмная"],
  'settings.close': ["Close", "Закрыть"],
  'settings.appearance': ["Appearance", "Оформление"],
  'settings.lowHardware': ['Low-end hardware', 'Слабое железо'],
  'capture.tabReconnectFailed': ['Could not reconnect. Add the tab again using the Capture extension.',
    'Не удалось переподключить вкладку. Добавь её снова через расширение Capture.'],
  'settings.lowHardwareHelp': ['New Chrome tabs start at 480p and 30 fps. During recording, turn on previews as needed.',
    'Новые вкладки Chrome добавляются в 480p при 30 кадр/с. Во время записи предпросмотр можно включить вручную.'],
  'video.showPreview': ['Show preview', 'Показать предпросмотр'],
  'video.hidePreview': ['Hide preview', 'Скрыть предпросмотр'],
  'settings.highContrast': [
    "High contrast (invert buttons & inputs)",
    "Высокий контраст (инверсия кнопок и полей)",
  ],
  'settings.highContrastHelp': [
    "High contrast flips controls to your text color for maximum separation from the background.",
    "Элементы управления выделяются цветом текста, чтобы лучше читаться на фоне.",
  ],

  'toolbar.reload': ["Reload Capture", "Перезагрузить Capture"],
  'toolbar.reloadName': ["Capture — reload page", "Capture — перезагрузить страницу"],
  'toolbar.version': ["Version (year.month.commit-of-month)", "Версия (год, месяц и номер коммита)"],
  'toolbar.magma': ["By Magma Labs", "От Magma Labs"],
  'toolbar.quickStart': ["Quick start", "Быстрый старт"],
  'toolbar.quickStartHelp': [
    "Main display + desktop audio + microphone",
    "Главный экран, системный звук и микрофон",
  ],
  'toolbar.defaultCamera': ["Default camera", "Камера по умолчанию"],
  'toolbar.defaultMic': ["Default microphone", "Микрофон по умолчанию"],
  'toolbar.addCamera': ["Add camera", "Добавление камеры"],
  'toolbar.addScreen': ["Add screen", "Добавление экрана"],
  'toolbar.addMic': ["Add microphone", "Добавление микрофона"],

  'source.camera': ["Camera", "Камера"],
  'source.screen': ["Screen", "Экран"],
  'source.microphone': ["Microphone", "Микрофон"],

  'toolbar.mic': ["Mic", "Микр."],
  'toolbar.screenHelp': [
    "Capture a screen, window, or tab — desktop audio is included if you tick \"Share audio\"",
    "Захват экрана, окна или вкладки. Для записи звука включи его передачу в окне Chrome.",
  ],
  'toolbar.recordAll': ["Record all", "Записать всё"],
  'toolbar.pauseAll': ["Pause all", "Пауза"],
  'toolbar.resumeAll': ["Resume all", "Продолжить"],
  'toolbar.stopAll': ["Stop all", "Стоп"],
  'toolbar.grid': ["Grid", "Сетка"],
  'toolbar.speaker': ["Speaker", "Фокус"],

  'controls.start': ["Start", "Начать запись"],
  'controls.pauseResume': ["Pause / resume", "Приостановить или продолжить"],
  'controls.finish': ["Finish", "Завершить запись"],
  'controls.remove': ["Remove", "Убрать"],

  'controls.startRecording': ["Start recording", "Начать запись"],
  'controls.promote': ["Set as main (speaker view)", "Сделать главным в режиме «Фокус»"],
  'controls.removeSource': ["Remove source", "Убрать источник"],

  'video.paused': ["PAUSED", "ПАУЗА"],
  'video.noData': ["NO DATA", "НЕТ ДАННЫХ"],
  'video.emptyTitle': ["No video sources yet", "Нет видеоисточников"],
  'video.emptyBody': [
    "Use Quick start, or add a camera / screen capture from the top bar.",
    "Выбери «Быстрый старт» или добавь камеру или экран на верхней панели.",
  ],

  'confirm.title': ["Are you sure?", "Подтвердить действие?"],
  'confirm.confirm': ["Confirm", "Подтвердить"],
  'confirm.cancel': ["Cancel", "Отмена"],
  'confirm.removeTitle': ["Remove this stream?", "Убрать источник?"],
  'confirm.keepFootage': [
    " Its footage stays in Downloads until you delete it there.",
    " Запись останется доступна в панели экспорта до удаления.",
  ],

  'inspector.title': ["Inspector", "Параметры"],
  'inspector.empty': [
    "Click a video or audio track to inspect and configure it.",
    "Выбери дорожку для просмотра её параметров.",
  ],
  'inspector.name': ["Name", "Название"],
  'inspector.linkedAudio': ["Linked audio", "Связанное аудио"],
  'inspector.resolution': ["Resolution", "Разрешение"],
  'inspector.targetResolution': ["Target resolution", "Разрешение захвата"],
  'inspector.frameRate': ["Frame rate", "Частота кадров"],
  'inspector.sampleRate': ["Sample rate", "Частота дискретизации"],
  'inspector.level': ["Level", "Уровень"],
  'inspector.status': ["Status", "Состояние"],
  'inspector.elapsed': ["Elapsed", "Длительность"],
  'inspector.recorded': ["Recorded", "Объём записи"],
  'inspector.codec': ["Codec", "Кодек"],
  'inspector.liveStats': ["Live stats", "Статистика"],
  'inspector.auto': ["Auto", "Авто"],
  'inspector.cameraDevice': ["Camera device", "Камера"],
  'inspector.micDevice': ["Microphone device", "Микрофон"],
  'inspector.bitrate': ["Recording bitrate", "Битрейт записи"],
  'inspector.mirror': ["Mirror preview", "Отразить предпросмотр"],
  'inspector.recapture': ["Re-capture source", "Повторить захват"],
  'inspector.recaptureFailed': ["Re-capture failed.", "Повторный захват не удался."],
  'inspector.remove': ["Remove this track", "Убрать дорожку"],

  'hotkey.set': ["Set hotkey…", "Назначить…"],
  'hotkey.press': ["Press a key…", "Нажми клавишу…"],
  'hotkey.clear': ["Clear hotkey", "Сбросить сочетание клавиш"],
  'hotkey.title': ["Speaker hotkey", "Клавиша фокуса"],
  'hotkey.help': [
    "Press this key anywhere to jump this stream into speaker view.",
    "Нажми сочетание клавиш, чтобы сделать эту дорожку главной.",
  ],
  'hotkey.reassignTitle': ["Reassign hotkey?", "Заменить назначение?"],
  'hotkey.reassign': ["Reassign", "Заменить"],

  'timelapse.title': ["Time-lapse", "Ускорение"],
  'timelapse.mode': ["Mode", "Режим"],
  'timelapse.off': ["Off", "Выкл."],
  'timelapse.static': ["Static (constant speed)", "Постоянная скорость"],
  'timelapse.dynamic': ["Fit to length", "По длительности"],
  'timelapse.compress': ["Compress", "Сжать по времени"],
  'timelapse.target': ["Target length", "Итоговая длительность"],
  'timelapse.hours': ["hours", "ч"],
  'timelapse.minutes': ["minutes", "мин"],
  'timelapse.seconds': ["seconds", "с"],
  'timelapse.speedAtExport': [
    "Speed is computed from the final recorded length at export.",
    "Скорость рассчитается по длительности записи при экспорте.",
  ],

  'inspector.echo': ["Echo cancellation", "Эхоподавление"],
  'inspector.noise': ["Noise suppression", "Шумоподавление"],
  'inspector.gain': ["Auto gain control", "Автоусиление"],

  'export.title': ["Export", "Экспорт"],
  'export.single': ["Single", "Один"],
  'export.all': ["Export all", "Все"],
  'export.allHelp': ["Export every track separately", "Экспортировать все дорожки отдельно"],
  'export.merge': ["Merge", "Свести"],
  'export.save': ["Save", "Сохранить"],
  'export.unavailable': ["Not available for the current setup", "Недоступно для этого набора дорожек"],
  'export.failed': ["Export failed.", "Экспорт не удался."],
  'export.actionFailed': ["Action failed.", "Действие не выполнено."],
  'export.downloadFailed': ["Download failed.", "Скачать файл не удалось."],
  'export.preparing': ["Preparing…", "Подготовка…"],
  'export.converting': ["Converting…", "Преобразование…"],
  'export.rendering': ["Rendering…", "Обработка…"],
  'export.noDataForTrack': ["No readable data for this track.", "Данные этой дорожки не удалось прочитать."],
  'export.ffmpegHelp': [
    "Combined exports are muxed with ffmpeg.wasm (video stream-copied, audio mixed).",
    "При сведении видео копируется, а аудиодорожки смешиваются.",
  ],
  'export.recoveryHelp': [
    "From a previous session that ended unexpectedly.",
    "Записи сеанса, который завершился неожиданно.",
  ],
  'export.discard': ["Discard", "Удалить"],
  'export.discardTitle': ["Discard recording?", "Удалить восстановленную запись?"],
  'export.discardAll': ["Delete all recovered recordings", "Удалить все восстановленные записи"],
  'export.discardAllTitle': ["Delete all recovered recordings?", "Удалить все восстановленные записи?"],
  'export.discardAllConfirm': ["Delete all", "Удалить все"],
  'export.discardAllMessage': [
    "All recordings in this recovery list will be permanently deleted.",
    "Все записи из блока восстановления будут удалены без возможности вернуть их.",
  ],
  'export.discardFailed': [
    "Some recovered recordings could not be deleted.",
    "Не удалось удалить некоторые восстановленные записи.",
  ],
  'export.removedHelp': [
    "These streams were deleted, but their recordings stay here until you delete them.",
    "Записи убранных дорожек доступны здесь до удаления.",
  ],
  'export.deleteRemovedAll': ["Delete all removed recordings", "Удалить все записи убранных дорожек"],
  'export.deleteRemovedAllTitle': ["Delete all removed recordings?", "Удалить все записи убранных дорожек?"],
  'export.deleteRemovedAllMessage': [
    "All recordings in the removed tracks list will be permanently deleted.",
    "Все записи из блока убранных дорожек будут удалены без возможности вернуть их.",
  ],
  'export.deleteRemovedFailed': [
    "Some removed recordings could not be deleted.",
    "Не удалось удалить некоторые записи убранных дорожек.",
  ],
  'export.removedBadge': ["removed", "убрана"],
  'export.download': ["Download", "Скачать"],
  'export.delete': ["Delete", "Удалить"],
  'export.deleteTitle': ["Delete recording?", "Удалить запись?"],
  'export.downloadLocation': ["Download location", "Папка сохранения"],
  'export.browserFolderHelp': [
    "Choosing a folder needs Chrome or Edge — files go to your browser’s Downloads.",
    "Для выбора папки нужен Chrome или Edge. Файлы сохраняются в загрузки браузера.",
  ],
  'export.browserDownloads': ["Browser downloads", "Загрузки браузера"],
  'export.reconnectFolder': ["Reconnect folder", "Вернуть доступ"],
  'export.changeFolder': ["Change folder", "Сменить папку"],
  'export.chooseFolder': ["Choose folder", "Выбрать папку"],
  'export.useBrowserDownloads': ["Use browser downloads", "В загрузки"],

  'auto.title': ["Auto-export", "Автоэкспорт"],
  'auto.enable': ["Export a clip periodically", "Сохранять фрагменты по таймеру"],
  'auto.intervalLabel': ["Minutes between auto-exports", "Интервал автоэкспорта в минутах"],
  'auto.every': ["Every", "Каждые"],
  'auto.minutes': ["min", "мин"],
  'auto.help': [
    "Keeps recording running and downloads a zip clip each interval (audio as MP3). Final footage is in the next manual export.",
    "Через заданный интервал сохраняется ZIP со звуком в MP3, а запись продолжается. Остаток войдёт в следующий ручной экспорт.",
  ],
  'auto.waiting': ["waiting for a recording to start", "ожидание начала записи"],

  'export.singleHelp': [
    "Combines the single video with all recorded audio tracks into one file.",
    "Одно видео и все записанные аудиодорожки в одном файле.",
  ],
  'export.combined': ["Export combined file", "Скачать видео со звуком"],
  'export.allEmpty': [
    "Stop a recording to make it available for export.",
    "Останови запись, чтобы её экспортировать.",
  ],
  'export.mergeHelp': [
    "Assign one or more audio tracks to each video, then export each as its own file.",
    "Выбери звук для каждого видео. Каждое видео сохранится отдельным файлом.",
  ],
  'export.saveHelp': [
    "Each video is saved as a separate file. Linked audio is included automatically.",
    "Каждое видео сохранится отдельным файлом. Связанный звук добавится автоматически.",
  ],
  'export.mergeEmpty': ["No recorded video yet.", "Видео ещё не записано."],
  'export.mergeNoAudio': ["No recorded audio to assign.", "Нет записанных аудиодорожек."],
  'export.noLinkedAudio': ["No recorded linked audio.", "Связанный звук не записан."],
  'export.switchToAdvanced': ["Switch to Advanced mode", "Переключитесь в расширенный режим"],
  'export.mergeOne': ["Export merged (1 file)", "Скачать 1 файл"],

  'toolbar.denied': ["{action} canceled or permission denied.", "{action}: действие отменено или доступ запрещён."],
  'toolbar.failure': ["{action} failed.", "{action}: не удалось выполнить."],
  'toolbar.pauseHelp': ["Pause all recordings", "Приостановить все записи"],
  'toolbar.resumeHelp': ["Resume all recordings", "Продолжить все записи"],
  'toolbar.stopHelp': ["Stop all recordings", "Остановить все записи"],

  'source.cameraNumber': ["Camera {number}", "Камера {number}"],
  'source.micNumber': ["Microphone {number}", "Микрофон {number}"],

  'confirm.removeMessage': [
    "“{name}” will be removed from the session.",
    "Дорожка «{name}» будет убрана из сеанса.",
  ],
  'confirm.removeActive': [
    "“{name}” is still recording. Removing it stops the recording.",
    "Запись дорожки «{name}» ещё идёт. Если убрать дорожку, запись остановится.",
  ],
  'confirm.removePairTitle': ["Remove video and linked audio?", "Убрать видео и связанное аудио?"],
  'confirm.removePairMessage': [
    "“{video}” and “{audio}” will be removed from the session.",
    "Из сеанса будут убраны «{video}» и «{audio}».",
  ],
  'confirm.removePair': ["Remove both tracks", "Убрать обе дорожки"],
  'confirm.stopPair': [" Any active recordings will stop.", " Идущая запись остановится."],
  'confirm.keepPairFootage': [
    " Recorded footage remains available in the Export panel.",
    " Записанные фрагменты будут доступны в панели экспорта.",
  ],

  'inspector.highFpsLowerRes': [
    "High frame rates (up to 240 fps) need a resolution of 1080p or lower — lower the resolution.",
    "Для высокой частоты кадров (до 240 кадр/с) нужно разрешение 1080p или ниже. Уменьши разрешение захвата.",
  ],
  'inspector.highFpsDevice': [
    "High frame rates (up to 240 fps) need a resolution of 1080p or lower and a capable device.",
    "Для высокой частоты кадров (до 240 кадр/с) нужно разрешение 1080p или ниже и подходящее устройство.",
  ],

  'hotkey.reassignMessage': [
    "{hotkey} is already assigned to “{owner}”. Reassign it to “{name}”?",
    "Сочетание {hotkey} уже назначено дорожке «{owner}». Переназначить на «{name}»?",
  ],

  'timelapse.faster': ["≈ {speed}× faster", "≈ в {speed}× быстрее"],
  'timelapse.slower': ["≈ {speed}× slower", "≈ в {speed}× медленнее"],
  'timelapse.speedNote': [
    "{speed} · audio sped to match · re-encoded on export (slower).",
    "{speed} · темп звука изменится · экспорт займёт больше времени из-за перекодирования.",
  ],

  'unit.decimalSeparator': [".", ","],

  'app.lowStorage': ["Storage is {percent}% full{remaining}.", "Хранилище заполнено на {percent}%{remaining}."],
  'app.storageStop': [
    "Storage is {percent}% full{remaining}. Stop and export now.",
    "Хранилище заполнено на {percent}%{remaining}. Останови и экспортируй запись.",
  ],
  'app.storageTime': [" — about {minutes} min of recording left", " — осталось примерно {minutes} мин записи"],

  'export.failedReason': ["Export failed: {reason}", "Экспорт не удался: {reason}"],
  'export.actionReason': ["Action failed: {reason}", "Действие не выполнено: {reason}"],
  'export.downloadReason': ["Download failed: {reason}", "Не удалось скачать файл: {reason}"],
  'export.prepareTrack': ["Preparing {name}…", "Подготовка «{name}»…"],
  'export.convertTrack': ["Converting {name}…", "Преобразование «{name}»…"],
  'export.savedTrack': ["Saved {name}.", "«{name}» сохранено."],
  'export.savedProblems': [
    "Saved {count} file(s) with problems: {reason}",
    "Сохранено с замечаниями: {count}. {reason}",
  ],
  'export.savedFiles': [
    {"one": "Saved {count} file.", "other": "Saved {count} files."},
    {"one": "Сохранён {count} файл.", "few": "Сохранено {count} файла.", "many": "Сохранено {count} файлов.", "other": "Сохранено {count} файлов."},
  ],
  'export.readyTracks': [
    {"one": "{count} recorded track ready.", "other": "{count} recorded tracks ready."},
    {"one": "Готова {count} дорожка.", "few": "Готовы {count} дорожки.", "many": "Готово {count} дорожек.", "other": "Готово {count} дорожек."},
  ],
  'export.recovered': [
    {"one": "Recovered {count} unfinished recording", "other": "Recovered {count} unfinished recordings"},
    {"one": "Восстановлена {count} запись", "few": "Восстановлены {count} записи", "many": "Восстановлено {count} записей", "other": "Восстановлено {count} записей"},
  ],
  'export.removed': [
    {"one": "{count} removed track kept for download", "other": "{count} removed tracks kept for download"},
    {"one": "Доступна {count} убранная дорожка", "few": "Доступны {count} убранные дорожки", "many": "Доступно {count} убранных дорожек", "other": "Доступно {count} убранных дорожек"},
  ],
  'export.discardMessage': [
    "Permanently delete the recovered “{name}”? This can’t be undone.",
    "Удалить восстановленную запись «{name}» без возможности вернуть её?",
  ],
  'export.deleteMessage': [
    "Permanently delete “{name}”? This can’t be undone.",
    "Удалить «{name}» без возможности вернуть запись?",
  ],
  'export.folderGone': [
    "“{name}” is unavailable — drive removed? Exports fall back to browser downloads.",
    "Папка «{name}» недоступна. Файлы сохранятся в загрузки браузера.",
  ],
  'export.summaryVideo': ["Video: {name} {ready}", "Видео: {name} {ready}"],
  'export.notRecorded': ["(not recorded)", "(без записи)"],
  'export.summaryAudio': ["Audio tracks: {count}", "Аудиодорожек: {count}"],
  'export.downloadZip': ["Download all ({count}) as .zip", "Скачать ZIP ({count})"],
  'export.mergeZip': ["Export merged ({count} files as .zip)", "Скачать ZIP ({count})"],

  'auto.nextClip': ["next clip in {seconds}s", "следующий фрагмент через {seconds} с"],
  'auto.clips': [
    {"one": "{count} clip exported · {next}.", "other": "{count} clips exported · {next}."},
    {"one": "Сохранён {count} фрагмент · {next}.", "few": "Сохранено {count} фрагмента · {next}.", "many": "Сохранено {count} фрагментов · {next}.", "other": "Сохранено {count} фрагментов · {next}."},
  ],

  'download.denied': ["Folder permission denied.", "Доступ к папке не предоставлен."],
  'download.saving': ["Saving downloads to “{name}”.", "Файлы будут сохраняться в папку «{name}»."],
  'download.fallback': [
    "Couldn't save to “{name}” (drive removed?). Using browser downloads.",
    "Не удалось сохранить в папку «{name}». Файл будет в загрузках браузера.",
  ],
  'download.unavailable': [
    "Download folder “{name}” is unavailable — was the drive removed?",
    "Папка «{name}» недоступна. Проверь, подключён ли диск.",
  ],
  'download.restored': ["Download folder “{name}” is back.", "Папка «{name}» снова доступна."],

  'capture.muted': ["{name} muted — no signal is being captured.", "«{name}» без сигнала."],
  'capture.noAudio': [
    "No audio shared — tick “Share audio” in the picker.",
    "Звук недоступен. Включи передачу звука в окне выбора источника.",
  ],
  'capture.shareAudio': [
    "Screen added. To also capture desktop audio, re-share and tick “Share audio”.",
    "Источник добавлен. Чтобы записать звук, выбери источник ещё раз и включи передачу звука.",
  ],
  'capture.micDenied': [
    "Microphone was not added (permission denied or unavailable).",
    "Микрофон недоступен. Проверь разрешение на его использование.",
  ],
  'capture.videoConstraint': [
    "Could not apply that resolution/frame rate.",
    "Не удалось применить разрешение или частоту кадров.",
  ],
  'capture.micLost': [
    "Could not change that audio processing setting; the microphone was lost.",
    "Не удалось изменить обработку звука. Микрофон отключился.",
  ],
  'capture.ended': ["{name} stopped (source ended).", "Источник «{name}» отключился."],
  'capture.endedActive': [
    "{name} stopped (source ended). Footage preserved — use Re-capture to continue.",
    "Источник «{name}» отключился. Запись сохранена. Повтори захват, чтобы продолжить.",
  ],

  'watch.restart': [
    "{name} was not capturing — restarting its recorder.",
    "Дорожка «{name}» не записывается. Захват перезапускается.",
  ],
  'watch.reconnect': [
    "{name} stopped capturing — reconnecting the device.",
    "Захват дорожки «{name}» прервался. Устройство подключается заново.",
  ],
  'watch.reconnectFailed': [
    "Could not reconnect {name}. Re-add it from the toolbar.",
    "Не удалось подключить «{name}». Добавь источник заново с верхней панели.",
  ],
  'watch.recapture': [
    "{name} stopped capturing. Open its settings and re-capture the source.",
    "Захват дорожки «{name}» прервался. Открой её параметры и повтори захват.",
  ],
  'watch.stalledUnhealthy': [
    "{name} stopped producing data — it may be muted or disconnected.",
    "Дорожка «{name}» перестала получать данные. Возможно, источник отключён или заглушён.",
  ],
  'watch.stalledLive': [
    "{name} stopped producing data even though its source looks live.",
    "Дорожка «{name}» перестала получать данные, хотя источник подключён.",
  ],

  'recorder.memoryFallback': [
    "Storage write failed for {name}; keeping this recording in memory.",
    "Не удалось записать данные дорожки «{name}» в хранилище. Запись сохраняется в памяти.",
  ],
  'recorder.error': [
    "Recording error on {name}; footage up to here is preserved.",
    "Ошибка записи дорожки «{name}». Уже записанный фрагмент сохранён.",
  ],
  'recorder.startFailed': [
    "Could not start recording {name}: {reason}",
    "Не удалось начать запись дорожки «{name}»: {reason}",
  ],
  'recorder.resizeFailed': [
    "Could not scale the video for {name}. {reason}",
    "Не удалось изменить разрешение видео «{name}». {reason}",
  ],
  'recorder.memoryFull': [
    "{name}: storage is unavailable and the in-memory buffer is full ({size}). Recording stopped — export now to keep this footage.",
    "«{name}»: хранилище недоступно, а буфер памяти заполнен ({size}). Запись остановлена. Экспортируй записанный фрагмент.",
  ],

  'auto.skipped': [
    "Auto-export skipped {name}: {reason}",
    "Дорожка «{name}» пропущена при автоэкспорте: {reason}",
  ],
  'auto.failed': ["Auto-export failed: {reason}", "Автоэкспорт не удался: {reason}"],
  'auto.partial': [" — some footage was unreadable and skipped", " · часть записи не удалось прочитать"],
  'auto.exported': [
    {"one": "Auto-exported clip {number} ({count} track){partial}.", "other": "Auto-exported clip {number} ({count} tracks){partial}."},
    {"one": "Сохранён фрагмент №{number} ({count} дорожка){partial}.", "few": "Сохранён фрагмент №{number} ({count} дорожки){partial}.", "many": "Сохранён фрагмент №{number} ({count} дорожек){partial}.", "other": "Сохранён фрагмент №{number} ({count} дорожек){partial}."},
  ],

  'zip.largeFile': ["“{name}” is larger than 4 GiB", "Файл «{name}» больше 4 ГиБ"],
  'zip.tooMany': ["{count} files exceeds the 65535-entry limit", "Число файлов ({count}) превышает лимит 65 535"],
  'zip.largeArchive': ["the archive would exceed 4 GiB", "размер архива превысит 4 ГиБ"],

  'ffmpeg.timeout': ["ffmpeg timed out ({reason}).", "FFmpeg не ответил вовремя ({reason})."],
  'ffmpeg.loadFailed': ["Failed to load {source}", "Не удалось загрузить {source}"],
  'ffmpeg.wasmFailed': [
    "ffmpeg.wasm failed to load (vendor/ffmpeg).",
    "Не удалось загрузить ffmpeg.wasm (vendor/ffmpeg).",
  ],
  'ffmpeg.wasmTimeout': [
    "ffmpeg.wasm took too long to load (slow or blocked network?).",
    "Загрузка ffmpeg.wasm заняла слишком много времени. Проверь соединение.",
  ],
  'ffmpeg.exit': ["ffmpeg failed (exit {code}): {reason}", "Ошибка FFmpeg (код {code}): {reason}"],
  'ffmpeg.noOutput': ["no output", "без вывода"],

  'export.skippedChunks': [
    {"one": "{count} stored chunk could not be read", "other": "{count} stored chunks could not be read"},
    {"one": "не удалось прочитать {count} сохранённый фрагмент", "few": "не удалось прочитать {count} сохранённых фрагмента", "many": "не удалось прочитать {count} сохранённых фрагментов", "other": "не удалось прочитать {count} сохранённых фрагментов"},
  ],
  'export.recoveredFiles': [
    {"one": "Recovered {count} file.", "other": "Recovered {count} files."},
    {"one": "Восстановлен {count} файл.", "few": "Восстановлено {count} файла.", "many": "Восстановлено {count} файлов.", "other": "Восстановлено {count} файлов."},
  ],
  'export.bundleDone': [
    {"one": "Exported {count} file", "other": "Exported {count} files"},
    {"one": "Сохранён {count} файл", "few": "Сохранено {count} файла", "many": "Сохранено {count} файлов", "other": "Сохранено {count} файлов"},
  ],
  'export.mergeDone': [
    {"one": "Merged {count} file", "other": "Merged {count} files"},
    {"one": "Готов {count} сведённый файл", "few": "Готово {count} сведённых файла", "many": "Готово {count} сведённых файлов", "other": "Готово {count} сведённых файлов"},
  ],
  'export.unreadableFootage': [
    "stored footage could not be read ({reason})",
    "не удалось прочитать сохранённую запись ({reason})",
  ],
  'export.noFootage': ["no footage to render", "нет записи для обработки"],
  'export.segmentRead': [
    "segment {index}/{total} ({size}) could not be loaded: {reason}",
    "не удалось загрузить сегмент {index}/{total} ({size}): {reason}",
  ],
  'export.ffmpegEmpty': ["ffmpeg produced no output", "FFmpeg не создал выходной файл"],
  'export.noReadableTrack': ["{name}: no readable data", "«{name}»: данные не удалось прочитать"],
  'export.renderPart': ["Rendering {name} part {index}/{total}…", "Обработка «{name}», часть {index}/{total}…"],
  'export.renderTrack': ["Rendering {name}…", "Обработка «{name}»…"],
  'export.couldNotRead': ["could not be read", "не удалось прочитать"],
  'export.recovering': ["Recovering {name}…", "Восстановление «{name}»…"],
  'export.recoveryProblems': ["Recovered with problems: {reason}", "Запись восстановлена с замечаниями: {reason}"],
  'export.saving': ["Saving {index}/{total}: {name}…", "Сохранение {index}/{total}: {name}…"],
  'export.prepareAll': ["Preparing export…", "Подготовка экспорта…"],
  'export.prepareIndexed': ["Preparing {index}/{total}: {name}…", "Подготовка {index}/{total}: «{name}»…"],
  'export.renderTimelapse': ["Time-lapsing {name}…", "Изменение скорости «{name}»…"],
  'export.noTracks': ["No tracks could be read for export.", "Не удалось прочитать дорожки для экспорта."],
  'export.packageZip': ["Packaging zip…", "Создание ZIP…"],
  'export.failedTracks': [
    "Some tracks could not be exported: {tracks}.",
    "Некоторые дорожки не удалось экспортировать: {tracks}.",
  ],
  'export.finishedWithProblems': [
    "Export finished with problems: {reason}",
    "Экспорт завершился с замечаниями: {reason}",
  ],
  'export.mp3Empty': ["MP3 conversion produced no output.", "Не удалось создать файл MP3."],
  'export.mp3Fallback': [
    "couldn't convert to MP3 ({reason}); exported the original .{ext}",
    "не удалось преобразовать в MP3 ({reason}). Сохранён исходный .{ext}",
  ],
  'export.singleNeedsOne': [
    "Single export needs exactly one recorded video.",
    "Для этого режима нужна ровно одна видеозапись.",
  ],
  'export.reassembling': ["Reassembling…", "Сборка фрагментов…"],
  'export.muxingSpeed': ["Time-lapsing + muxing…", "Изменение скорости и сведение…"],
  'export.muxing': ["Muxing video + audio…", "Сведение видео и звука…"],
  'export.combinedDone': ["Exported combined file", "Видео со звуком сохранено"],
  'export.noVideo': ["No recorded video to merge.", "Нет видеозаписи для сведения."],
  'export.startMerge': ["Starting merge…", "Подготовка к сведению…"],
  'export.merging': ["Merging {index}/{total}: {name}…", "Сведение {index}/{total}: «{name}»…"],
  'export.noReadableVideo': [
    "No videos could be read for merge.",
    "Не удалось прочитать видеозаписи для сведения.",
  ],
  'export.splitParts': [
    "{name} is {size} — exporting it as {count} parts (a single file that size cannot be assembled in the browser).",
    "«{name}» занимает {size}. Запись сохранится по частям ({count}): браузер не может собрать файл такого размера.",
  ],
  'export.rawSegments': [
    "{name}{part}{span}: {reason} — exported as raw segments",
    "«{name}»{part}{span}: {reason} · сохранено в виде отдельных фрагментов",
  ],
  'export.partName': [" {part}", ", часть {part}"],
  'export.rejoin': ["Rejoin losslessly:", "Объединение без перекодирования:"],
  'export.bundleTooLarge': [
    "Export is {size} — too large for a zip ({reason}). Saving {count} files individually instead.",
    "Размер экспорта ({size}) превышает возможности ZIP: {reason}. Файлы сохранятся отдельно ({count}).",
  ],
  'export.tooLargeToMux': [
    "{name} is {size} — too large to combine into one file in the browser. In Advanced mode, select \"Export all\" to save it in parts.",
    "«{name}» занимает {size}. Браузер не может собрать один файл такого размера. В расширенном режиме выбери «Все», чтобы сохранить запись по частям.",
  ],
  'export.result': ["{summary}{problems}{failed}.", "{summary}{problems}{failed}."],
  'export.resultProblems': [". Problems: {reason}", ". Замечания: {reason}"],
  'export.resultFailed': [". Could not read: {tracks}", ". Не удалось прочитать: {tracks}"],

  'ffmpeg.silent': ["no output for 2 minutes", "вывода нет 2 минуты"],
  'ffmpeg.runtimeLimit': ["exceeded the 60 minute ceiling", "достигнут лимит в 60 минут"],
};
