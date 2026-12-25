# Don Carlos | Chorus Rehearsal Companion

**[Open the learning dashboard →](https://lengning.github.io/don-carlos-chorus-study/)**

A multilingual rehearsal companion for singers studying the soprano chorus of Giuseppe Verdi’s *Don Carlos* (1883 French four-act version). Learn the words, understand the meaning, practice French pronunciation, and rehearse your voice part at your own pace.

## Using the dashboard

1. Choose one of the 19 chorus passages from the directory.
2. Switch between **English, 中文, or Français**.
3. Read the French lyrics, the passage translation, and the line-by-line IPA. Tap a word for its meaning and pronunciation.
4. Choose **Word by word · MP3** (default) or **Device speech**, then set your speed.
5. In **Passage rehearsal**, choose **Soprano I**, **Soprano II**, or an available **Soprano III / Tenor / Bass** part and your piano speed. When a voice divides on the score, the corresponding subparts can be selected. Listen to spoken French or the piano, then use the separate **Speech** and **Piano** buttons beside each lyric line. In the score-order passages, every written repetition has its own melody, and the sung syllables highlight in sync with the piano. Playback can loop. Other piano passages are explicitly marked as excerpts pending score-order review.
6. Open **Complete vocabulary** at the end of the passage directory (or after the final passage) to browse all 157 unique words, with IPA, translated definitions, and French pronunciation. Search by word, translation, or IPA. No practice tracking or personal vocabulary collection is included.

## 中文

[打开合唱学习室](https://lengning.github.io/don-carlos-chorus-study/)：包含19个唱段的法语歌词、整段及逐句释义、逐词解释、国际音标（IPA）、法语语音朗读和女高音 I / II 和已录入的男高音、男低音声部整段及逐句钢琴练习（已复核唱段完整保留重复唱词及各自旋律，并同步高亮音节；其他唱段标为节选）。可以调速和循环播放。唱段目录末尾提供完整词汇表，收录157个去重词汇，支持检索及发音。

## Français

[Ouvrir le tableau de bord](https://lengning.github.io/don-carlos-chorus-study/) : retrouvez les textes de 19 passages choraux, les explications, la prononciation en alphabet phonétique international (API) et une répétition au piano par passage et par vers pour les sopranos I et II ainsi que les ténors et basses disponibles, avec les répétitions écrites et les syllabes synchronisées dans les passages vérifiés ; les autres passages sont signalés comme extraits. Réglez la vitesse, répétez en boucle et consultez le vocabulaire complet (157 mots) à la fin du répertoire.

## Musical sources and scope

- Reference: Verdi, *Don Carlos*, French four-act version (1883), Ricordi edition. Page numbers are included for reference.
- No complete musical score or score PDF is distributed in this repository.
- Piano practice uses manually transcribed pitches and durations, rendered with sampled acoustic-piano audio. **15 of 19 passages** (Sous ces bois, Qu’il fait bon, Nous suivrons, Ô jeunes filles, La Reine !, Quelle offense !, C’est son innocence, Ouvrez-vous, Gloire à Philippe, Le fer devant le Roi, Lui ! Posa !, Gloire à Dieu, L’Infant !, Seigneur, pardonnez-nous, and Ce jour est un jour d’allégresse) have been rechecked for score-order repetitions, pitches, rhythm, and sung syllable timing, for both soprano parts. Other passages retain provisional excerpts, clearly labelled as such. All ten lyric lines of Ce jour heureux (pp. 131–149) now have Soprano I and II rehearsal audio; overlapping entries use their own voice-specific phrases. The long passage's complex repeats, occasional divisi and timing remain provisional. The December 22 pitch audit checked the printed key signatures and chromatic spellings of the available piano phrases, removed obsolete fallback transcriptions, and corrected the runs on pp. 131–132, the chorus entry on p. 157, and pp. 182–183. Run `node pitch-audit.cjs` to check pitch encoding, accidental exceptions, and available score-order voice timing. Passing these regression checks does not certify every note against the printed score. Solo-only interludes are omitted; practice tempos and the manual transcriptions remain provisional. This is not a complete accompaniment.
- **Male chorus:** tenor and bass rehearsal parts are available for Quelle offense !, Ouvrez-vous, Gloire à Philippe, Le fer devant le Roi, Lui ! Posa !, Gloire à Dieu, L’Infant !, and Seigneur, pardonnez-nous. The first phrase of Étendez sur leurs fronts (p. 157) also has Soprano III, Tenor I/II, and Bass options; the remaining lines are pending. Separate divisi options are provided where transcribed. Remaining mixed-chorus sections show male parts as pending until their pitches and rhythms are checked against the score. Female-only passages retain soprano parts only.
- Pronunciation uses short recordings or optional device speech. See [recording credits and licenses](audio/credits.html).

## Project

This is a static website hosted with GitHub Pages. HTML, CSS, JavaScript, piano samples and French dictionary clips are published from the root of the `main` branch. No account or installation is needed to use the dashboard.

### Source-based corrections (December 22)

- On pp. 31 and 35, the repeated “Dieu” / “pleurs” ends on C-sharp 5, not D-sharp 5 (the following system opens one step lower).
- On pp. 44, 48 and 49, the last note of “filles” / “brille” is B4, not C-sharp 5. The identical pitch-position error was corrected in both written occurrences.
- On p. 40, both Thibault and the first chorus soprano end Éboli on explicitly natural C5. The chorus's Chantons starts on B4 and resolves to E4. The C-natural sign was misread in an earlier transcription.
- `pitch-audit.cjs` includes direct source-based regression assertions for these positions as well as checks for double sharps and flats, chromatic spelling, and part coverage. Automated consistency checks do not replace independent note-by-note musical proofreading.

### Playback controls

The whole-passage piano and spoken-French controls now have seekable progress bars, elapsed and total duration, pause/resume, and a floating player which remains visible while scrolling. The floating controls can jump backward or forward five seconds and close playback. Piano timing follows the encoded notes, rests, tempo changes and chosen tempo. A seek into a sustained piano note rearticulates the remaining duration; browser-generated speech seeks to approximately the nearest word and its displayed duration is estimated. No new musical transcriptions or score PDFs are included in this player update. Run `node transport-audit.cjs` for playback state and timing regression tests.

- On p. 133, the second Soprano I l’accompagne begins F-sharp, E-sharp, F-sharp, unlike the first occurrence.
- Optional device speech queues short utterances together from the initial click to avoid mobile speech-engine stalls and unnecessary cancellation. A speech engine can report progress while silent. Use MP3 playback if this happens. Spoken timing and seeks remain approximate.

### Phones and offline rehearsal

- **Word by word · MP3** uses the device media player for passages, lines and vocabulary, even without installed speech voices. **Test Bonjour** plays a word through the same controls. [Open Bonjour directly](audio/bonjour.mp3) tests a standard MP3 in the browser. Choose **Word by word · WAV** if MP3 playback is silent. The WAV version carries the same recordings using the PCM format available for piano. Browsers that report no MP3 support start with WAV. The player follows the media clock and shows the word and IPA. **Two voices** is the default for both formats. The dashboard remembers your choice of speaker set. Pauses separate the words, so they do not model liaison or continuous phrasing.
- **Two voices** uses 112 entries spoken by Vion Nicolas and another 44 by Bernard, a French reader. All 19 passages have spoken practice for every line. The one remaining name, Éboli, shows /e.bo.li/ during a pause. The clips are edited from individually credited recordings. [Sources and edits](audio/credits.html) include links to the original audio.
- **One voice** plays only recordings by Vion Nicolas. It covers 112 of 157 glossary entries. Missing words have a timed pause and IPA. A line containing only missing words is labeled IPA. No other speaker starts automatically.
- **Original mix** retains the earlier dictionary clips. Of 157 glossary entries, 153 have matching pronunciations, including homophones and hyphenated forms played as two words. **D’allégresse** and **l’accompagne** play the labeled headwords **allégresse** and **accompagne**. **Entourant** and **Éboli** have an IPA pause. For continuous readings, select **Device speech** or choose a personal passage recording.
- **逐词跟读 · MP3** 默认使用“双男声”。原讲者读 112 个词，另一位男声补充 44 个。只有 Éboli 暂时仅显示音标。选“仅原声”可只听原讲者，缺词时会短暂停顿。若听不到，可改选 **逐词跟读 · WAV**。需要连读时可选系统语音或导入个人整段录音。
- **Mot à mot · MP3** propose deux voix masculines pour 156 entrées. Seul Éboli reste en transcription phonétique. Le mode Voix unique conserve les 112 mots du premier lecteur. En cas de silence, essayez **Mot à mot · WAV**. Pour une lecture liée, choisissez la voix de l’appareil ou un enregistrement personnel.
- **Version** appears beside Playback settings and in the footer with the build time in Pacific time. **Check for updates** compares the open page with a fresh copy of the published page. An update opens only on request. When publishing, update the visible version and timestamp in HTML, the release meta tag, the script and CSS query strings and the worker version and word bank URL together. The offline tests check the version labels.

- Open the dashboard online once. When the offline message appears above the footer, this browser has cached the study pages, translations, word recordings and piano samples. Reload the same URL to practice without a connection. Offline use requires service workers and storage. Private tabs and devices that clear storage may need another online visit.
- **Playback settings** lets you attach an MP3, M4A or WAV to the selected passage and lyric variant. The file stays in this tab until reload. Lines and words keep the pronunciation mode you selected. When using **Device speech**, choose a French voice here. Availability and offline support depend on your device.
- If the piano is silent, enable **Play piano through the device media player**. This player uses WAV copies of the four existing piano samples with the same timing, selected part and pitches. The player also attempts this path if Web Audio fails. Switching apps pauses playback.
- The [reading edition](reader.html) works without JavaScript. It includes lyrics, IPA, translations and the glossary. Regenerate it after editing texts with `node build-reader.cjs`. Bump the release string in both `sw.js` and `index.html` when publishing changes to cached resources.
- `node tests/browsers.cjs` runs the cross-browser tests with Node.js 20 or later and Playwright with its Chromium, WebKit and Firefox builds installed. You can also start **Check rehearsal controls** manually from the Actions tab in GitHub. Test widths are 320, 375, 412, 768, 1024 and 1366 CSS pixels. These tests exercise playback state and the reading interface. Check native speech and sound on physical devices separately.
