IRONLOG 5.7.0 — PROFILE, SETTINGS AND VERSION CONSOLIDATION
======================================================

IronLog 5.2.0 combines the offline analytical foundation with a unified home/gym training mode. The app works locally; it does not connect to ChatGPT and does not require network access for its calculations.

HOME TRAINING
- Home equipment profile: pull-up bar, push-up handles, two 8 kg dumbbells, fixed 35 kg assembled barbell and mat.
- Five home templates: full body, upper body, pull-up + push-up, barbell + dumbbells, short session.
- Exercise catalogue is filtered by selected equipment. Romanian deadlift variants are selectable but are not automatically placed into a default plan.
- Home and gym sessions share one athlete history; the app does not claim that loads on different machines or movements are equivalent.

ANALYTICS AND COACHING
- Same-exercise estimated 1RM: mean of Epley and Brzycki, restricted to 1–10 effective repetitions. RIR is only used when explicitly recorded.
- Squat proxy: only a clearly named 45-degree leg press 10RM can activate the Willardson & Bressel (2004) regression to parallel-squat 10RM. This is a low-confidence proxy, not a direct measurement.
- No automatic conversion from Romanian deadlift, hip thrust, back extension or leg curl to conventional deadlift.
- Direct and indirect muscle workload is shown separately by subgroup; indirect workload is a heuristic and is not treated as a full direct set.
- Muscle-attention prompts can queue an exercise for the next plan (up to two sets). Dismissed/skipped suggestions are snoozed for 14 days and do not count as completed muscle work.
- Progression prompts require explicitly recorded RIR ≥ 2 across the latest work sets and comparable load in the previous session. They are advisory; weights are never changed automatically.
- Per-exercise metrics include working weight, best set volume, session volume, work sets, repetitions, averages, eligible estimated 1RM/intensity and density only when session duration is recorded. Period filters include 7/30/90/180/365 days and all time, with comparison to the previous equal period.
- Exercise substitution preserves the set/repetition structure and only reuses history from the exact replacement exercise. It does not invent cross-machine load conversions; the original exercise can be restored during the active session.
- Post-workout completion summary is calculated from completed vs planned working sets; warm-up-tagged sets are excluded.
- Strength-base calibration session includes warm-up sets based on the same exercise history when available. Warm-ups are labelled separately and excluded from working-set records, e1RM and workout tonnage; the session does not require maximal or failure attempts.
- Local attention prompts are based on recorded direct workload and are not a physiological recovery or medical diagnosis.
- Activity category (ЛФК / ОФП / Зарядка) is separated from strength work and excluded from strength tonnage.

STRENGTH RESEARCH SCOPE
Willardson JM, Bressel E. Predicting a 10 repetition maximum for the free weight parallel squat using the 45 degrees angled leg press. J Strength Cond Res. 2004;18(3):567-571. PMID: 15320657.
The study tested 60 men. The regression equations explain only a portion of squat-strength variance; subgroup estimates are not a confidence interval and should not be treated as a guaranteed conversion.

DATA PRESERVATION
- The app retains the existing local database key ironlog_db, athlete profiles, workout history, templates, timer, photo history and JSON import/export paths.
- The first 5.0 launch creates a local pre-migration snapshot before adding home-mode metadata. History and templates are not rewritten by this metadata migration.
- Install/replace the app files in place in the same browser origin to preserve localStorage and IndexedDB data. Do not clear browser site data when upgrading. Export a JSON backup before updating.
- Photos are stored separately in IndexedDB and are not automatically included in JSON backups.

THEMES
Pip-Boy, Midnight Blue, Pink, Cat Pink, Violet, Amber, Graphite and softened Light theme.

IRONLOG 5.5.0 ADDITIONS
-----------------------
- Active workout exercise removal requires confirmation.
- Saved history workouts can be edited: sets and exercises can be added/removed; weight, reps, RIR, exercise notes, group and rest interval can be changed.
- Two selected history records can be merged. Matching exercise names are combined; derived statistics are recalculated from the merged record.
- Saved plans are available in Profile: save an AI text plan, edit, start or delete.
- Profile includes local "Идеи и пожелания" notes with edit/delete and copy-all; notes are included in 5.5.0 JSON export/import.
- Rest timer uses a stronger bounded audio envelope, repeated pulse and vibration where supported. Actual loudness is still controlled by the operating system and audio output.
- Detailed muscle workload estimate is available for 7/30/60 days. Direct sets and heuristic indirect sets are shown separately.
- Exercise metric periods: 7/30/60/180/360 days and all time.

DATA SAFETY NOTES FOR 5.5.0
- The source database key remains ironlog_db. Existing history is not bulk-rewritten at startup.
- A new pre-migration localStorage snapshot key is created before the 5.5.0 metadata transition.
- The photo-history IndexedDB store is unchanged.
- Keep the same HTTPS origin when updating and do not clear site data. Export JSON before replacing app files.

INSTALL ON ANDROID
1. Place the contents of the folder on HTTPS hosting.
2. Open the published address in Chrome on Android.
3. Chrome menu → Install app / Add to Home screen.
4. After the first successful load, the app can work offline.

LIMITS
- This is a PWA, not an APK from Google Play.
- Offline intelligence is deterministic rules/heuristics, not generative ChatGPT.
- The 35 kg barbell is listed as fixed equipment; the app does not assume it is a safe starting load for every movement.
- The app is not a medical rehabilitation tool. Doctor-provided lumbar guidance must be added only after the user supplies the source material.
- Timer sounds work while the app process is active. Guaranteed alerts after Android force-closes the app are not implemented.
- No physical Android device test has been completed for this build.

5.3.0 CORE UPDATE
- Shared completed-set normalization now drives workout totals, report records, exercise history and average working-weight points.
- Legacy array history remains supported; old completed sets without an explicit completion flag are retained. Warm-ups and explicitly incomplete sets are excluded.
- No bulk history rewrite; the app adds a versioned pre-migration snapshot before updating profile metadata.

BUILD
Visible app version: 5.3.0
Offline service-worker cache: ironlog-athlete-v18

PREVIOUS RELEASE NOTES
======================
IRONLOG ATHLETE SYSTEM — Android-friendly тренировочный дневник (PWA)
Текущая версия: 3.7.0 · сборка 2026.12.21-r2

Что это:
- Устанавливаемое веб-приложение для Android Chrome.
- Работает офлайн после первого открытия.
- Хранит данные локально на устройстве: профиль и тренировки в localStorage, фотографии в IndexedDB.
- Экспорт и импорт резервной копии JSON.
- Pip-Boy-inspired панель Athlete Status и локальная фотоистория вместо синтетической модели тела.
- Расчётный 1ПМ по Эпли и история оценок по упражнениям.
- Личные рекорды, тоннаж и тренировочный объём по мышечным группам.
- Календарь занятий, цели, история замеров и сравнение дат.
- Программы, импорт текстовых тренировок от ИИ, отметки подходов, редактирование весов/повторов, таймер отдыха, JSON backup.

Как установить на Android:
1. Разместить содержимое папки на HTTPS-хостинге (например, GitHub Pages или Netlify).
2. Открыть опубликованный адрес в Chrome на Android.
3. Меню Chrome → «Установить приложение» / «Добавить на главный экран».
4. После первого открытия приложение сможет работать офлайн.

Важно:
- Это PWA, не APK из Google Play. Новые аналитические показатели являются оценочными и зависят от полноты записей.
- Для полноценной установки нужен HTTPS-хостинг. Локально открытый index.html не поддерживает установку PWA.
- Данные хранятся в браузере на устройстве. Регулярно используйте экспорт JSON; приложение показывает напоминание по выбранному интервалу.
- Таймер и звуковой сигнал работают, пока приложение активно; гарантированные фоновые уведомления при закрытом приложении в этой версии не реализованы.
- Исторические тренировки добавлены из ранее предоставленных записей. Некоторые записи сокращены до известных упражнений/подходов; приложение не подменяет исходный журнал.
- Веса EZ-грифа на скамье Скотта показаны как добавочный вес, а не полный вес системы.

Медицинская осторожность:
Приложение не является медицинским устройством и не заменяет рекомендации врача. Не используй приложение как источник лечебных назначений. Упражнения для поясницы и ограничения по нагрузке будут добавлены только после проверки предоставленных рекомендаций специалиста. При боли или необычных симптомах прекрати упражнение и обратись за медицинской оценкой.

Обновление Athlete System v2:
- Сохраняет существующий ключ localStorage ironlog_db и прежнюю структуру истории.
- Новые поля профиля, цели и параметры резервного копирования добавляются без сброса существующей базы.
- При импорте JSON создаётся дополнительная локальная копия текущей базы в ключе ironlog_preimport_backup.
- Оценка 1ПМ по Эпли является приблизительной; при большом числе повторений точность снижается.
- Силуэт — схематичная визуализация, не медицинская модель тела.


Обновление Athlete System v2.1:
- Симметричная фронтальная модель тела рассчитывается по росту, массе, проценту жира и введённым окружностям. Парные замеры усредняются, поэтому стандартная модель зеркально симметрична. При нехватке замеров форма частично оценивается по ИМТ и другим параметрам. Это 2D-визуализация пропорций, а не медицинское сканирование или 3D-модель.
- В разделе Профиль → Атлеты и профили можно создать отдельного атлета и переключаться между профилями. История, замеры, цели и тренировки изолированы.
- Сброс очищает данные только текущего атлета. Встроенные планы, схемы подходов и пользовательские шаблоны упражнений/подходов остаются общими.
- Кнопка «Экспорт полного отчёта атлета для ИИ» создаёт Markdown-отчёт. JSON экспорт остаётся полным резервным форматом для восстановления данных.


Обновление v3:
- При первом запуске новой версии выполняется версионная миграция localStorage. До инициализации профилей сохраняется снимок ключей IronLog; затем миграция нормализует каталог и историю без удаления подходов и дат.
- Резервная копия до миграции хранится в localStorage под ключом ironlog_pre_migration_backup_v3. Восстановление доступно в Профиле.
- Упражнения с собственным весом (подтягивания и брусья) учитывают массу тела при расчёте объёма; введённый вес остаётся дополнительным отягощением.
- Состав тела включает процент жира, скелетную мышечную массу, жировую и безжировую массу. Для модели доступны виды спереди, сбоку и сзади; это пропорциональная визуализация, не 3D-скан.
- В завершении тренировки можно отметить самочувствие; заметки к подходам сохраняются в отчёте.
- Статистика предупреждает о подозрительных значениях и высокой недавней нагрузке, но не изменяет данные автоматически.


Обновление v3.1.0 (19.12.2026):
- В профиле и на главной используется одна увеличенная фронтальная модель тела; боковая и задняя проекции убраны.
- Модель стала детальнее: симметричные группы мышц, грудные мышцы, плечи, руки, пресс, косые мышцы, квадрицепсы и голени; форма масштабируется по росту, окружностям, проценту жира и скелетной мышечной массе.
- Галочки выполненных подходов увеличены до 44×44 px для удобного нажатия на Android.
- На главной странице добавлена заметная версия приложения 3.1.0 и номер сборки.
- Версия кеша Service Worker обновлена до v7, чтобы браузер загрузил новые файлы.

Обновление Athlete System v3.2.0 (20.12.2026):
- Автосохранение черновика активной тренировки после каждого изменения (подход, отметка, вес, повторы, комментарий, добавление/удаление упражнения).
- Восстановление незавершённой тренировки после перезапуска: предложение продолжить, отложить или удалить черновик.
- Локальная резервная копия черновика в localStorage и дополнительное зеркалирование в IndexedDB; интернет для восстановления не нужен.
- Предупреждение браузера о выходе со страницы во время активной тренировки; сохранение при pagehide/скрытии приложения.
- Таймер отдыха переведён на абсолютную временную отметку: +30 секунд ровно один раз, точная пауза/продолжение, корректное восстановление после сворачивания.
- Отчёт привязан к стабильному ID тренировки, добавлен предпросмотр перед копированием и редактирование исторических записей.
- В историю однократно добавлена подтверждённая тренировка от 19.12.2026: 29 подходов, 10 715 кг×повторы, с заметками и самочувствием. Перед добавлением проверяется наличие записи.
- Фронтальная модель тела отдельно учитывает окружности плеч/груди, бицепса, предплечья, бёдер и голеней; процент жира влияет на мягкие ткани, мышечная масса — на мышечные объёмы.
- Видимая галочка уменьшена, область нажатия сохранена 44×44 px.
- Сохранён утверждённый знак IronLog (иконки PWA 192/512); тема согласована с тёмно-синим фоном и салатовым акцентом.
- Версия приложения 3.2.0, сборка 2026.12.20-r1; кеш Service Worker обновлён до v8.
- Добавлены предпросмотр отчёта, стабильные ID тренировок и базовое редактирование истории.

Ограничения восстановления:
- Сохранение локальное и работает офлайн. Если пользователь очистит данные сайта/браузера или удалит хранилище приложения, локальную копию восстановить нельзя; регулярно экспортируйте JSON.
- Предупреждение beforeunload зависит от поддержки браузером и может не показываться при принудительном завершении Android-процесса. Автосохранение черновика от этого не зависит.
- В активной тренировке добавлена команда отмены черновика; запуск новой тренировки блокируется, пока предыдущая не продолжена или не отменена.
- В отчёте тренировки и полном отчёте атлета показывается только максимальный расчётный 1ПМ за каждую тренировку; разминочные веса отсекаются по порогу 70% от максимального веса упражнения, Pec Deck и Reverse Fly исключены.


IRONLOG 3.3.0
- Reports now include per-set RIR values, including zero.
- Activity-only exercise types are not included in strength tonnage.
- Analytics includes weekly working sets by muscle group.
- Set removal control has its own column and no longer overlaps comments.
- Body model uses a new anatomical-style front illustration.


Обновление Athlete System v3.4.0 (20.12.2026):
- Статистика переработана по принципу «сначала главное, подробности по запросу».
- На первом экране аналитики оставлены тренировки за 30 дней, рабочие подходы за 7 дней и силовой объём за 30 дней.
- Вместо двух отдельных графиков используется один график с переключением максимального рабочего веса и расчётного 1ПМ.
- Рекорды, нагрузка по мышечным группам, баланс, предупреждения качества данных и сигналы нагрузки перенесены в раскрывающиеся блоки.
- Каталог упражнений убран из статистики: он не является аналитическим показателем. Сами упражнения доступны в выборе графика.
- История, замеры, цели, тренировки, шаблоны, localStorage ironlog_db и JSON-формат не мигрируют и не очищаются. Изменения касаются только представления аналитики.
- Версия приложения 3.4.0, сборка 2026.12.20-r3; кеш Service Worker обновлён до v10.

Обновление v3.5.0 (20.12.2026)
- Старая синтетическая модель тела больше не отображается на главной и в профиле. История замеров и данные состава тела сохранены.
- Фотографии доступны в отдельной вкладке «Фото»: галерея, камера, ракурс, дата, замеры, заметка, хронология и сравнение одинаковых ракурсов.
- Фотофайлы хранятся локально в IndexedDB, не отправляются в сеть и не включаются в JSON автоматически. Отдельный снимок можно экспортировать вручную.
- PWA cache обновлён до v11.

PHOTO HISTORY (v3.5.0)
- Open the new «Фото» tab.
- Add a picture from the gallery or use the phone camera.
- Select a date and angle (front / side / back), then save the photo report.
- A snapshot of the current profile measurements and your note is saved with each photo.
- Compare two reports only when they use the same angle.
- Use «Экспорт фото» on an entry to save that image outside the app.
- Photo files are stored locally in the browser's IndexedDB. They are not uploaded or automatically included in JSON backups. Export photos individually when you choose.
- Clearing browser/site data can erase local photos. Keep separate exports of images you want to preserve.


Изменения версии 3.6.0:
- Даты в интерфейсе отображаются числом: ДД.ММ.ГГГГ.
- Дата фотоотчёта и редактирования тренировки вводится в формате ДД.ММ.ГГГГ.
- При добавлении фото замеры не подставляются автоматически. Их можно пропустить, ввести вручную или явно скопировать выбранный замер из истории.
- Нажатие на фото открывает полноэкранный просмотр; закрытие — кнопка × или клавиша Escape.
- Удалены остаточные разделы и подписи о модели тела с главной и из профиля.


Изменения версии 3.7.0:
- Стандартизированы личные рекорды с указанием веса, повторений и даты.
- Добавлен скрытый офлайн-модуль формул силового профиля. Расчётный 1ПМ усредняет Epley и Brzycki в ограниченном диапазоне эффективных повторений и не показывается для изолирующих упражнений.
- Удалён расчёт максимального 1ПМ по каждой тренировке.
- Прогноз приседа ограничен условиями опубликованного исследования по 45-градусному жиму ногами 10RM; универсального пересчёта становой из вспомогательных упражнений не заявляется.
- Таймер подаёт короткие сигналы каждую секунду с 5 до 1 и длинный сигнал в ноль. Звук можно отключить в профиле.
- Новая логика работает офлайн.


IRONLOG 5.1.0 — STATISTICS REBUILD
=================================
- Removed the duplicate exercise-strength chart block, standalone calculated-best block and legacy workload/break table from the statistics overview.
- Reordered the overview around a compact summary, classic strength base, personal records, muscle workload and concise progression prompts.
- Added All / Gym / Home filters to the statistics overview; the selected filter is stored in the athlete profile.
- Rebuilt muscle workload around one canonical owner group per muscle. Direct and indirect working sets appear in the same muscle row and remain separate counts; no blanket 0.5 coefficient is applied.
- Exercise-specific mappings cover bench press, push-ups, shoulder press, rows, pull-ups, leg extension/curl, RDL, squat patterns, calves, arms and trunk exercises.
- Corrected the broad 'extension' classifier so leg extensions are classified as quadriceps rather than triceps; narrow-grip push-ups are classified as triceps-primary.
- Historical completed workout detail sets count only when not explicitly marked incomplete; warm-ups and skipped exercises are excluded. Legacy compact history arrays remain supported as completed history.
- Added bench press to the classic strength base using only bench-press history; no chest-press substitution. Added standing overhead/army press as a separate additional indicator.
- Home/gym tonnage and working-set totals are filtered by the workout's saved trainingMode; legacy workouts without mode use known home-catalogue exercise names as a fallback.
- Preserved the calendar and goals as separate statistics tabs, existing workout history, templates, timer, photos, database key and JSON backup format.
- Updated metadata migration to 5.1.0 with a pre-migration snapshot and no rewrite of workout history; Service Worker cache bumped to v16.


5.2.0 UPDATE
- Statistics navigation/rendering error fixed.
- Equal-period comparison includes average working weight per exercise and set counts.
- Per-exercise average working-weight chart: 1 month by workout day; 3, 6 and 12 months by monthly average.
- Profile contains a unified Reports center with period selection, preview, text copy, JSON and browser print-to-PDF.
- Statistics panels are collapsed by default to reduce visual clutter; the underlying functions remain available.
- No physical Android device test is claimed.


Версия 5.5.1: оперативный мышечный баланс теперь находится на главной странице. Оценка ведётся по завершённым прямым рабочим подходам за скользящие 10 дней; косвенные подходы показываются отдельно. Цвета являются ориентиром объёма/давности записи, а не оценкой медицинского восстановления. История снова отображает комментарии к подходам и заметки к упражнениям; карточки и кнопки адаптированы для узких экранов.


IRONLOG 5.7.0
- One authoritative app-version source (`version.js`) drives the header, analytics/build metadata and module version exports; manifest metadata is aligned to the same release.
- Moved application theme controls into Application Settings.
- Preserved the selected Profile / Settings tab across re-renders, including adding and deleting app notes.
- Simplified the athlete parameter card to height, body mass, body-fat percentage and waist; all remaining measurements and body-composition fields remain available under Details.
- The muscle-balance attention list now shows the exact date of the latest recorded workout for each group with a known direct-load date.
- No database migration or workout-history rewrite.


IRONLOG 5.8.1
- New-athlete setup and exact-exercise starting-load entry.
- Submaximal calibration with 6–8 reps and 2–3 RIR; no 1RM test or failure attempt.
- Individualized progression based on same-exercise history; automatic increases require two consecutive successful sessions with explicit RIR.
- Expanded gym and home exercise catalogue/muscle mapping.
- Photo lightbox previous/next navigation.
- Confirmation before adding muscle-balance queued sets to any new workout type.


5.8.1 patch: direct muscle-to-exercise matching now uses canonical muscle mappings and subgroups; high-risk spinal-loading patterns are excluded from automatic queued recommendations.


5.8.2 patch: supported one-arm home row is the direct rhomboid recommendation; calibration description and set target are aligned.


5.8.3 patch: the muscle-balance queue action now uses the same live canonical muscle-to-exercise mapping as the expanded library.


5.8.4 patch: fixed home loads and bodyweight movements progress through repetitions; adjustable gym loads progress through conservative weight increments.


5.8.5 patch: one-arm row and dumbbell shrug entries explicitly store load per hand.
