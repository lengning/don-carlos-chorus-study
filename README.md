# Don Carlos | Chorus Rehearsal Companion

**[Open the learning dashboard →](https://lengning.github.io/don-carlos-chorus-study/)**

A multilingual rehearsal companion for singers studying the soprano chorus of Giuseppe Verdi’s *Don Carlos* (1883 French four-act version). Learn the words, understand the meaning, practice French pronunciation, and rehearse your voice part at your own pace.

## Using the dashboard

1. Choose one of the 19 chorus passages from the directory.
2. Switch between **English, 中文, or Français**.
3. Read the French lyrics, the passage translation, and the line-by-line IPA. Tap a word for its meaning and pronunciation.
4. Try **Device speech** for natural French phrasing. Support varies by operating system and browser. If there is no sound or playback stops, switch to **MP3** or **WAV**. Open **Playback settings** for a sound test, voice selection and pronunciation options.
5. In **Passage rehearsal**, choose **Soprano I**, **Soprano II**, or an available **Soprano III / Tenor / Bass** part and your piano speed. Choose **0.6×, 0.75×, 1×, 1.25× or 1.5×** for both full passages and individual lines. Piano speed is independent of speech speed. When a voice divides on the score, the corresponding subparts can be selected. Listen to spoken French or the piano, then use the separate **Speech** and **Piano** buttons beside each lyric line. In the score-order passages, every written repetition has its own melody, and the sung syllables highlight in sync with the piano. Playback can loop.
6. Open **Complete vocabulary** at the end of the passage directory (or after the final passage) to browse 164 words, with IPA, translated definitions, and French pronunciation. Search by word, translation, or IPA. No practice tracking or personal vocabulary collection is included.

## 中文

[打开合唱学习室](https://lengning.github.io/don-carlos-chorus-study/)：包含19个唱段的法语歌词、整段及逐句释义、逐词解释、国际音标（IPA）、法语语音朗读和女高音 I / II 和已录入的男高音、男低音声部整段及逐句钢琴练习（按声部列出反复唱词，随钢琴高亮音节）。可以调速和循环播放。唱段目录末尾提供完整词汇表，收录164个去重词汇，支持检索及发音。

## Français

[Ouvrir le tableau de bord](https://lengning.github.io/don-carlos-chorus-study/) : retrouvez les textes de 19 passages choraux, les explications, la prononciation en alphabet phonétique international (API) et une répétition au piano par passage et par vers pour les sopranos I et II ainsi que les ténors et basses disponibles, avec les répétitions écrites et les syllabes synchronisées. Réglez la vitesse, répétez en boucle et consultez le vocabulaire complet (164 mots) à la fin du répertoire.

## Musical sources and scope

- Reference: Verdi, *Don Carlos*, French four-act version (1883), Ricordi edition. Page numbers are included for reference.
- No complete musical score or score PDF is distributed in this repository.
- The 19 rehearsal passages offer 85 voice selections. Piano practice plays the selected vocal line from the supplied score with acoustic piano samples. The conductor sets actual tempos and fermatas. The player skips solo and orchestral interludes and shortens long waits between some choral entries. It shows a countdown during long rests.
- The January 2 update adds 18 tenor and bass parts across *C’est son innocence*, *Ce jour heureux*, *Prenez pitié*, *Ce jour est un jour* and *La mort !*. All 14 mixed passages now offer both tenor and bass. The first five passages are for women only. **Ce jour heureux** follows the people’s chorus, with the upper notes of the final Soprano I split. **La mort !** includes both responses by the Spanish grandees. The new male parts have their own sung text and repetitions.
- **Étendez sur leurs fronts** now includes the people’s continuation on pp. 163–168. The same 20 beats are trimmed from the wait for each part between ensembles. The six deputies and six monks have separate staves outside the practice parts. The transcription also corrects the triplet across *chaîne, au* on p. 160 and places the tenors’ *à la* on E natural and F on p. 171.
- Run `node pitch-audit.cjs` and `node transport-audit.cjs` to check encoded pitches, score references, voice timing, syllable order and playback. Automated checks supplement musical proofreading.
- Pronunciation uses short recordings or optional device speech. See [recording credits and licenses](audio/credits.html).

## Project

This is a static website hosted with GitHub Pages. HTML, CSS, JavaScript, piano samples and French dictionary clips are published from the root of the `main` branch. No account or installation is needed to use the dashboard.

### Source-based corrections (December 22)

- On pp. 31 and 35, the repeated “Dieu” / “pleurs” ends on C-sharp 5, not D-sharp 5 (the following system opens one step lower).
- On pp. 44, 48 and 49, the last note of “filles” / “brille” is B4, not C-sharp 5. The identical pitch-position error was corrected in both written occurrences.
- On p. 40, both Thibault and the first chorus soprano end Éboli on explicitly natural C5. The chorus's Chantons starts on B4 and resolves to E4. The C-natural sign was misread in an earlier transcription.
- `pitch-audit.cjs` includes direct source-based regression assertions for these positions as well as checks for double sharps and flats, chromatic spelling, and part coverage. Automated consistency checks do not replace independent note-by-note musical proofreading.

### Playback controls

The lyrics appear in one continuous list in performance order. The keyboard and speaker on the right play just that occurrence, even when the words recur with a different melody. Tap a French word for its definition. Whole-passage piano highlights the syllables in that same text and scrolls gently only when it would leave the visible area. Scroll by hand to read elsewhere or tap **Following** to stop. Tap **Follow lyrics** in the floating player to return. Individual lines and spoken French leave the page where it is. Reduced motion is respected.

The whole-passage piano and spoken-French controls now have seekable progress bars, elapsed and total duration, pause/resume, and a floating player which remains visible while scrolling. The floating controls can jump backward or forward five seconds and close playback. Piano timing follows the encoded notes, rests, tempo changes and chosen tempo. A seek into a sustained piano note rearticulates the remaining duration; browser-generated speech seeks to approximately the nearest word and its displayed duration is estimated. Run `node transport-audit.cjs` for playback state and timing regression tests.

- On p. 133, the second Soprano I l’accompagne begins F-sharp, E-sharp, F-sharp, unlike the first occurrence.
- Optional device speech queues short utterances together from the initial click to avoid mobile speech-engine stalls and unnecessary cancellation. A speech engine can report progress while silent. Use MP3 playback if this happens. Spoken timing and seeks remain approximate.

### Phones and offline rehearsal

- **MP3 and WAV speech speed** defaults to 1×, matching the former 0.6×. Choose 0.75×, 0.9×, 1×, 1.25×, 1.5× or 2× for passages, lines and words. Changing speed keeps your place. Device speech and piano have independent settings. A personal recording keeps its original pace at 1×.
- **MP3 and WAV** share the same recordings. Bernard reads the original 157 glossary entries. The four new male parts in *La mort !* use a synthetic female diction voice for all 21 words. The new line containing *sanglant* is included in the piano and lyrics. It has no MP3 or WAV reading and is explicitly excluded from the recorded excerpt. **Connected** joins recorded groups of words and individual clips into 72 timed phrases, including repeated lyrics. **Word by word** uses the same voice with an extra pause after each word. Both styles follow the audio clock for seeking and the IPA display. Change the reading style under **Playback settings**. The dashboard remembers your choices on this browser when storage is available.
- Bernard’s spoken examples are edited from public-domain readings. The original links between words are preserved in recorded groups such as *dans ses yeux*. Intonation and liaison can differ from a continuous studio reading. The name *Éboli* uses the uninterrupted sounds /e.bo.li/ from *les beaux livres*. The speaker did not read this name in the source. [Recording sources and edits](audio/credits.html) lists the excerpts and homophones.
- The dashboard starts with MP3 when supported and remembers your last choice. In **Playback settings**, **Test Bonjour** uses the selected playback method. [Open Bonjour directly](audio/bonjour.mp3) tests the browser’s MP3 player. If MP3 is silent, try **WAV**. The two formats contain the same speech. **Device speech** uses the system voice you choose.
- 建议先试「系统连读」。如果没有声音，改用 **MP3** 或 **WAV**。两种录音的默认 1× 相当于原来的 0.6×，可在 0.75× 到 2× 之间调整。逐句歌词、音标和本段词汇会跟着所选声部切换。录音默认使用「连贯跟读」，可在「播放设置」里试听或切换到「逐词练习」。原有 157 个单词为 Bernard 朗读。《La mort !》四个男声声部的法语发音由合成女声示范。含 sanglant 的一句有钢琴和音标，暂无 MP3/WAV 朗读。词组与单词取自不同录音，标点处保留短暂停顿。「逐词练习」会把词隔开，方便辨音。Éboli 采用 *les beaux livres* 中连续的三个音节示范发音。钢琴整段和逐句练习支持 0.6×、0.75×、1×、1.25× 和 1.5×。
- Essayez d’abord **Voix de l’appareil**. Si le son manque, choisissez **MP3** ou **WAV**. La vitesse par défaut de 1× correspond à l’ancienne vitesse de 0,6×. Vous pouvez ralentir à 0,75× ou accélérer jusqu’à 2×. Le texte et le vocabulaire du passage suivent le pupitre choisi. Bernard lit les 157 entrées d’origine. Une voix féminine de synthèse prononce les mots des pupitres masculins de La mort ! Le vers avec sanglant est sans enregistrement MP3/WAV. La **Lecture liée** assemble des extraits et préserve les liaisons dans les groupes enregistrés. Le mode **Mot à mot** marque une pause entre les mots. Choisissez le mode dans **Réglages audio**. Le piano permet aussi de travailler à 1,25× ou 1,5×.
- **Version** appears beside Playback settings and in the footer with the build time in Pacific time. **Check for updates** compares the open page with a fresh copy of the published page. An update opens only on request. When publishing, update the visible version and timestamp in HTML, the release meta tag, the script and CSS query strings and the worker version and word bank URL together. The offline tests check the version labels.

- Open the dashboard online once. When the offline message appears above the footer, this browser has cached the study pages, translations, word recordings and piano samples. Reload the same URL to practice without a connection. Offline use requires service workers and storage. Private tabs and devices that clear storage may need another online visit.
- **Playback settings** lets you attach an MP3, M4A or WAV to the selected passage and lyric variant. The file stays in this tab until reload. Lines and words keep the pronunciation mode you selected. When using **Device speech**, choose a French voice here. Availability and offline support depend on your device.
- If the piano is silent, enable **Play piano through the device media player**. This player uses WAV copies of the four existing piano samples with the same timing, selected part and pitches. The player also attempts this path if Web Audio fails. Switching apps pauses playback.
- The [reading edition](reader.html) works without JavaScript. It includes lyrics, IPA, translations and the glossary. Regenerate it after editing texts with `node build-reader.cjs`. Bump the release string in both `sw.js` and `index.html` when publishing changes to cached resources.
- `node tests/browsers.cjs` runs the cross-browser tests with Node.js 20 or later and Playwright with its Chromium, WebKit and Firefox builds installed. You can also start **Check rehearsal controls** manually from the Actions tab in GitHub. Test widths are 320, 375, 412, 768, 1024 and 1366 CSS pixels. These tests exercise playback state and the reading interface. Check native speech and sound on physical devices separately.
