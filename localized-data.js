// Translations are keyed to the original French text and the score-based segment order.
const localizedSections = [
["Rest beneath the trees","The Queen’s ladies rest in the shade near the monastery. The trees form a quiet shelter from the scorching sun.","In this leafy woodland, a wall of shade and silence surrounds the house of God. Beneath these inviting pines, we can escape the burning heat and the glare of the fiery sky.","In feuillage, /j/ glides like English y; immense contains the nasal vowel /ɑ̃/. Follow the score and conductor for sustained vowels.",
"Repos sous les arbres","Les dames de la Reine se reposent à l’ombre, près du monastère, à l’abri du soleil.","Dans ce bois au feuillage épais, l’ombre et le silence entourent la demeure de Dieu. Les pins offrent un refuge contre la chaleur et la lumière ardente du ciel.","Dans feuillage, /j/ est une semi-voyelle ; immense contient /ɑ̃/. Respectez les liaisons et les tenues du chef.",
`Beneath these woods with their vast canopy,|Sous ces arbres au feuillage abondant,
With a rampart of shade and silence,|Avec une barrière d’ombre et de calme,
Surrounding the house of God,|Autour de la demeure de Dieu,
Beneath these pines whose shelter tempts us,|Sous les pins qui nous offrent un abri agréable,
We can escape the burning heat|On peut se protéger de la chaleur intense
And the glare of this fiery sky!|Et de la lumière éclatante du ciel !`],
["The fountain and flowers","The ladies enjoy the calm garden and hear water flowing over marble.","How pleasant to sit beneath the trees! Listen to the fountain’s mournful song flowing over marble. In the heat of the day, shade and flowers make its slow passage delightful.","Bon /bɔ̃/ and chanson /ʃɑ̃sɔ̃/ contain nasal vowels. In bruire /bʁɥiʁ/, glide from rounded lips into /i/. Sing bru-ir over two beats as printed on p. 34.",
"Fontaine et fleurs","Les dames apprécient la fraîcheur du jardin et écoutent l’eau couler sur le marbre.","Quel plaisir de s’asseoir sous les arbres, d’écouter la fontaine et d’adoucir les heures brûlantes à l’ombre, parmi les fleurs !","Bon /bɔ̃/ et chanson /ʃɑ̃sɔ̃/ contiennent des voyelles nasales. Dans bruire /bʁɥiʁ/, arrondissez les lèvres avant /i/. Chantez bru-ir sur deux temps comme à la page 34.",
`How pleasant it is, sitting beneath the trees,|Quel plaisir d’être assis sous les arbres,
Listen to the murmuring over the marble|Écoutez le murmure sur le marbre
Of the fountain’s weeping song,|Le chant de la source, comme des pleurs,
How pleasant, in the burning hour,|Quel plaisir, au moment le plus chaud,
To sweeten the day’s slow passage|De rendre agréables les heures qui passent lentement
Amid the shade and among the flowers!|À l’ombre et au milieu des fleurs !`],
["Accepting Éboli’s invitation","Princess Éboli suggests singing. The ladies gladly agree.","Charming Princess Éboli, we will all follow your wishes. Let us sing!","Tous, referring to everyone here, is pronounced /tus/. Round the lips for /ɥ/ in suivrons.",
"L’invitation d’Éboli","La princesse Éboli propose de chanter ; les dames acceptent avec plaisir.","Nous suivrons toutes vos envies, charmante princesse Éboli. Chantons ensemble !","Tous, ici pronom, se prononce /tus/. Dans suivrons, arrondissez les lèvres pour /ɥ/.",
`We will all follow your wishes,|Nous ferons tous ce que vous souhaitez,
Charming Princess Éboli!|Aimable princesse Éboli !
Let us sing!|Chantons ensemble !`],
["The veil song","The ladies answer Éboli’s Moorish-style song with a recurring refrain.","Young maidens, weave your veils! In the light of day and the glow of the stars, veils are dear to love.","The double l in filles /fij/ becomes /j/, not /l/. The oi in voiles /vwal/ sounds like /wa/.",
"La chanson du voile","Les dames répondent par un refrain à la chanson mauresque d’Éboli.","Jeunes filles, tissez vos voiles ! Au soleil ou à la lumière des étoiles, les voiles sont précieux pour les amoureux.","Dans filles /fij/, ll se prononce /j/. Dans voiles /vwal/, oi se prononce /wa/.",
`O young maidens, weave your veils!|Jeunes filles, fabriquez vos voiles !
When the sky shines with the fires of day,|Lorsque le soleil illumine le ciel,
By the glimmer of the stars,|À la faible lumière des étoiles,
Veils are dear to love, to love!|Les voiles sont précieux aux amoureux !`],
["The Queen arrives","The ladies notice Queen Elisabeth approaching.","The Queen is here!","The ei in reine /ʁɛn/ is an open /ɛ/.",
"L’arrivée de la Reine","Les dames aperçoivent la reine Élisabeth.","Voici la Reine !","Dans reine /ʁɛn/, ei se prononce /ɛ/.",
`The Queen!|Voici la Reine !`],
["An insult to the Queen","The court voices its shock and sympathy at the insult to the Queen.","Ah! What an offence to the Queen!","Link quelle smoothly to offense. The en in offense is /ɑ̃/.",
"Un affront à la Reine","La cour s’indigne de l’affront fait à la Reine.","Quel outrage envers la Reine !","Enchaînez quelle et offense ; en dans offense se prononce /ɑ̃/.",
`Ah! What an insult to the Queen!|Ah ! Quel affront envers la Reine !`],
["The innocent Queen","The ladies sympathize with the Queen and sing of the innocence visible in her eyes.","Ah, it is her innocence, her innocence that shines in her eyes.","Ses yeux has a /z/ liaison. In yeux /jø/, glide into rounded /ø/.",
"L’innocence de la Reine","Les dames compatissent avec la Reine ; son innocence se lit dans son regard.","Ah ! C’est sa pureté, son innocence, que l’on voit dans ses yeux.","Faites la liaison /z/ dans ses yeux. Dans yeux /jø/, passez de /j/ à /ø/.",
`Ah! It is her innocence, her innocence|Ah ! C’est sa pureté, son innocence,
That shines in her eyes, that shines in her eyes.|Qui se voit dans son regard.`],
["Acclaiming the King","Before the auto-da-fé, the crowd hails the Spanish King and his authority. The soprano parts overlap.","This happy day is filled with joy! Honour to the mightiest of kings. The world addresses its wishes to him and bows to his laws. Our love follows him everywhere; no love was ever more deserved. His name is the pride of Spain and will live eternally. Honour to the King!","The h in heureux is silent; jour heureux flows smoothly. The final s of plus in plus puissant is silent.",
"Acclamations au Roi","Avant l’autodafé, le peuple célèbre le roi d’Espagne et son autorité ; les voix de soprano se superposent.","Ce jour est plein de joie ! Honneur au roi le plus puissant. Le monde lui adresse ses vœux et se soumet à ses lois. L’amour de son peuple le suit partout. Il est la fierté de l’Espagne ; son nom restera à jamais.","Le h de heureux est muet. Enchaînez jour heureux ; le s final de plus puissant ne se prononce pas.",
`This happy day is full of rejoicing!|Cette heureuse journée est pleine de joie !
Honour to the mightiest of kings!|Honneur au roi le plus puissant !
The world's wish is addressed to him,|Tous les peuples lui adressent leurs vœux,
The world bows beneath his laws!|Le monde se soumet à ses lois !
Our love accompanies him everywhere,|Notre amour le suit partout,
Never was love more deserved;|Jamais un amour ne fut plus justifié ;
His name is the pride of Spain,|L’Espagne est fière de son nom,
His name will live for eternity!|Son nom demeurera à jamais !
He will live for eternity!|Il vivra pour toujours !
Honour to the King!|Honneur au Roi !`],
["Open the sacred doors","The herald calls out, and the crowd echoes his plea for the King to emerge from the church.","Open, sacred doors! House of the Lord, open! Revered vaults, return our King to us!","Distinguish /vʁ/ in ouvrez-vous from /vu/ in voûtes. The gn in Seigneur /sɛɲœʁ/ is /ɲ/.",
"Ouvrir les portes sacrées","Le héraut appelle le Roi à sortir de l’église ; le peuple reprend son appel.","Ouvrez les portes saintes, ouvrez la demeure du Seigneur ! Que les voûtes de l’église nous rendent le Roi !","Distinguez /vʁ/ dans ouvrez-vous et /vu/ dans voûtes. Le gn de Seigneur se prononce /ɲ/.",
`Open, O sacred doors,|Ouvrez-vous, portes saintes,
House of the Lord, open!|Demeure de Dieu, ouvre-toi !
O revered vaults,|Ô voûtes que l’on respecte,
Give us back our King!|Rendez-nous notre Roi !`],
["Glory to King and God","The King appears; the crowd honours him.","Glory to Philip! Glory to God!","The oi of gloire /ɡlwaʁ/ is /wa/. Round the lips for /ø/ in Dieu /djø/.",
"Gloire au Roi et à Dieu","Le Roi paraît et le peuple l’acclame.","Gloire au roi Philippe et à Dieu !","Le oi de gloire /ɡlwaʁ/ vaut /wa/. Arrondissez les lèvres pour /ø/ dans Dieu /djø/.",
`Glory to Philip!|Honneur à Philippe !
Glory to God!|Honneur à Dieu !`],
["Pleading for the Flemish people","The Flemish deputies plead for mercy. The Queen, court and crowd join them; the friars and King refuse.","Extend your sovereign hand over their brows, Sire, have pity on an unfortunate people dragging its chains, in despair, condemned to death.","Fronts /fʁɔ̃/ has a silent final ts. Souveraine /suvʁɛn/ and pitié /pitje/ are worth practising.",
"Plaidoyer pour les Flamands","Les députés flamands implorent la clémence ; la Reine, la cour et le peuple les soutiennent, mais le Roi refuse.","Étendez sur eux votre protection royale, Sire, ayez pitié de ce peuple malheureux qui porte ses chaînes, désespéré et condamné à mourir.","Dans fronts /fʁɔ̃/, ts est muet. Travaillez souveraine /suvʁɛn/ et pitié /pitje/.",
`Extend your sovereign hand over their brows,|Étendez votre main royale au-dessus de leurs têtes,
Sire, have pity on an unfortunate people,|Majesté, ayez compassion de ce peuple malheureux,
Who goes on, dragging its chain,|Qui avance en traînant ses chaînes,
In despair, condemned to death!|Désespéré, condamné à mourir !`],
["Renewed pleas for mercy","The crowd continues pleading for clemency, ending in repeated cries for pity.","Have pity on a people in despair, condemned to death! Sire, mercy! Sire, mercy! Mercy!","The first s in désespoir /dezɛspwaʁ/ is /z/. Pitié has a /j/ glide before the last vowel.",
"Imploration renouvelée","Le peuple continue d’implorer la clémence, jusqu’aux cris de pitié.","Ayez compassion de ce peuple désespéré, condamné à mort ! Sire, ayez pitié ! Sire, ayez pitié ! Pitié !","Le premier s de désespoir /dezɛspwaʁ/ se prononce /z/. Dans pitié, /j/ précède la dernière voyelle.",
`Have pity on a people in despair,|Ayez pitié d’un peuple désespéré,
Condemned to death!|Condamné à mourir !
Sire, mercy! Sire, mercy!|Majesté, ayez pitié ! Majesté, ayez pitié !
Mercy!|Ayez pitié !`],
["The prince draws his sword","Carlos draws his sword against the King, provoking a cry of astonishment.","A sword before the King! The Prince has gone mad!","Infant here is the title of a Spanish royal prince, not the ordinary French enfant (child).",
"L’épée du prince","Carlos tire son épée devant le Roi, ce qui provoque la stupeur.","Une épée tirée devant le Roi ! Le prince a perdu la raison !","Infant désigne ici un prince de la famille royale d’Espagne, et non un enfant au sens courant.",
`A sword before the King!|Une épée tirée devant le Roi !
The Prince is delirious!|Le prince a perdu la raison !`],
["Posa steps forward","The Marquis of Posa takes Carlos’s sword; the crowd recognises him in astonishment.","Him! Posa!","Glide rapidly from rounded lips in lui /lɥi/.",
"Posa intervient","Le marquis de Posa prend l’épée de Carlos ; le peuple le reconnaît avec surprise.","Lui ! C’est Posa !","Dans lui /lɥi/, passez rapidement d’une voyelle arrondie à /i/.",
`Him! Posa!|Lui ! C’est Posa !`],
["The acclamation returns","The ceremony continues and the crowd resumes its praise. The first soprano sustains Ah while other voices sing the text.","This is a day of rejoicing! Honour to the mightiest of kings! The world addresses its wishes to him and bows to his laws.","The first and second sopranos have different words and sustained notes here; consult the score.",
"Reprise des acclamations","La cérémonie continue et le peuple acclame de nouveau le Roi. Les premières sopranos tiennent Ah tandis que les autres voix chantent le texte.","C’est une journée de joie ! Honneur au roi le plus puissant ! Le monde lui adresse ses vœux et se soumet à ses lois.","Les premières et deuxièmes sopranos n’ont pas toujours les mêmes paroles ni les mêmes tenues. Consultez la partition.",
`This day is a day of rejoicing!|C’est une journée pleine de joie !
Honour to the mightiest of kings!|Honneur au roi le plus puissant !
The world's wish is addressed to him,|Le monde lui adresse ses vœux,
The world bows beneath his laws!|Le monde se soumet à ses lois !`],
["End of Act II","The auto-da-fé scene ends with the crowd proclaiming glory to God.","Glory to God!","Distinguish Dieu /djø/ from deux /dø/: the former contains /j/.",
"Fin de l’acte II","La scène de l’autodafé s’achève sur les acclamations du peuple à Dieu.","Gloire à Dieu !","Distinguez Dieu /djø/ de deux /dø/ : le premier comporte /j/.",
`Glory to God!|Honneur à Dieu !`],
["The popular uprising","After Posa’s death, the people gather to demand the prince’s release. The soprano cries include La mort, À mort and Frappons; some longer lines belong to the men’s chorus.","The alarm bell rings. The crowd threatens anyone who stands in its way and demands that they tremble and bow before the avenging people.","The t of mort is silent. Tremblez has nasal /ɑ̃/. Only the basses add et after sans pitié.",
"Le soulèvement du peuple","Après la mort de Posa, le peuple exige la libération du prince. Les sopranos crient La mort, À mort et Frappons ; certains vers plus longs sont réservés aux hommes.","Le tocsin sonne. Le peuple menace ceux qui lui barrent la route et les somme de trembler et de baisser la tête.","Le t de mort est muet. Tremblez contient /ɑ̃/. Seules les basses ajoutent et après sans pitié.",
`Death!|La mort !
Death to them!|Qu'ils soient punis de mort !
Let us strike!|Frappons-les !
Tremble before the avenging people!|Tremblez devant le peuple qui veut se venger !
Heavens! The alarm bell!|Mon Dieu ! On sonne l’alarme !
Death to whoever stands in our way!|Que celui qui nous empêche de passer soit mis à mort !
Without mercy, without fear!|Sans avoir de compassion ni de crainte !
Without mercy and without fear!|Sans compassion et sans crainte !
Tremble, tremble and bow your heads|Tremblez de peur et inclinez la tête
Before the avenging people!|Face au peuple qui vient se venger !
Yes, before the people, the avenging people!|Oui, face au peuple, au peuple qui vient se venger !
Heavens!|Mon Dieu !`],
["The Prince and the Inquisitor","The King points to Carlos and the crowd recognises the prince. The Grand Inquisitor appears, causing the crowd to recoil.","The Prince! The Grand Inquisitor!","Inquisiteur /ɛ̃kizitœʁ/ begins with a nasal vowel. The final d in Grand is generally silent outside liaison.",
"L’Infant et le Grand Inquisiteur","Le Roi montre Carlos ; le peuple reconnaît le prince, puis recule devant le Grand Inquisiteur.","Le prince ! Le Grand Inquisiteur !","Inquisiteur /ɛ̃kizitœʁ/ commence par une voyelle nasale. Le d de grand est muet hors liaison.",
`The Prince!|Le prince royal !
The Grand Inquisitor!|Le chef de l’Inquisition !`],
["Begging the Lord for forgiveness","The crowd falls to its knees before the Grand Inquisitor, begging for pardon as Act III ends.","Lord, forgive us! Forgive us!","Pardonnez-nous /paʁdɔne nu/: the final s is silent unless a specific liaison is required.",
"Demande de pardon","Le peuple se prosterne devant le Grand Inquisiteur et demande pardon, à la fin de l’acte III.","Seigneur, accordez-nous votre pardon ! Pardonnez-nous !","Pardonnez-nous /paʁdɔne nu/ : le s final est muet hors liaison.",
`Lord, forgive us!|Seigneur, accordez-nous votre pardon !
Forgive us!|Accordez-nous votre pardon !`]
];
localizedSections.forEach((d,i)=>{
 const s=sections[i];
 [s.en,s.contextEn,s.meaningEn,s.hintEn,s.frTitle,s.contextFr,s.meaningFr,s.hintFr]=d;
 const lines=d[8].split('\n');
 if(lines.length!==s.lines.length)throw new Error('Translation count mismatch: '+s.title);
 lines.forEach((l,j)=>{[s.lines[j].en,s.lines[j].frExplanation]=l.split('|')});
});
const localizedWords = `tocsin|alarm bell|cloche qui avertit d’un danger
arrête|stops, bars the way|empêche d’avancer
sans|without|marque l’absence de quelque chose
peur|fear|crainte face à un danger
courbez|bend, bow (command)|inclinez, baissez
tête|head|partie du corps au-dessus du cou
oui|yes|mot qui marque l’accord
sous|under; beneath|en dessous de
ces|these|ces choses ou personnes (démonstratif pluriel)
bois|woods; timber|forêt ; matière des arbres
au|to the; at the (à + le)|à + le (article contracté)
feuillage|foliage; leafy canopy|ensemble des feuilles
immense|vast; immense|très grand
d’un|of a; from a (de + un)|de + un
rempart|rampart; protective barrier|mur de protection
d’ombre|of shade; of shadow|fait d’ombre
et|and|marque l'addition
de|of; from|indique l'origine ou l'appartenance
silence|silence; stillness|absence de bruit
entourant|surrounding|qui entoure
la|the (feminine)|article défini féminin
maison|house; dwelling|habitation ; demeure
dieu|God|divinité ; le Dieu chrétien
pins|pine trees|arbres résineux
dont|whose; of which|pronom relatif indiquant l’appartenance
l’abri|shelter; refuge|lieu qui protège
nous|we; us|pronom de la première personne du pluriel
tente|tempts; entices|attire ; donne envie
on|one; we; people|pronom indéfini
peut|can; is able|a la possibilité
fuir|to flee; escape|s’échapper de
chaleur|heat|température élevée
ardente|burning; scorching|très chaude ; intense
l’éclat|brightness; brilliance|lumière vive
ce|this; that|déterminant démonstratif
ciel|sky; heaven|espace au-dessus de la terre
en|in; into; in a state of|indique le lieu ou l’état
feu|fire|combustion ; flamme
qu’il|how (que + il)|que + il (ici exclamation)
fait|makes; is (weather)|forme de faire
bon|good; pleasant|agréable
assis|seated; sitting|installé sur un siège
les|the (plural)|article défini pluriel
arbres|trees|grands végétaux à tronc
écoutez|listen!|prêtez l’oreille
bruire|to murmur; rustle|faire un bruit léger
sur|on; upon|au-dessus de ; en contact avec
marbres|marble surfaces|pierres de marbre
chanson|song|morceau chanté
source|spring; source|eau qui jaillit du sol
aux|at the; to the (à + les)|à + les (article contracté)
pleurs|tears; weeping|larmes ; action de pleurer
à|at; to; for|préposition de lieu ou de destination
l’heure|hour; time|moment de la journée
brûlante|burning; scorching|très chaude
charmer|to charm; make delightful|enchanter ; rendre agréable
du|of the (de + le)|de + le (article contracté)
jour|day; daylight|journée ; lumière du jour
marche|progress; passage|progression ; mouvement
lente|slow|qui avance peu vite
parmi|among; amid|au milieu de
l’ombre|shade; shadow|zone protégée de la lumière
fleurs|flowers|parties colorées des plantes
suivrons|will follow|suivre au futur
tous|all; everyone|la totalité des personnes
votre|your|déterminant possessif de vous
caprice|whim; wish|envie passagère
charmante|charming|séduisante ; agréable
princesse|princess|femme de famille royale
éboli|Éboli (name)|nom de la princesse
chantons|let us sing|chantons ensemble
ô|O! (vocative)|interjection d’appel
jeunes|young|qui ont peu d’âge
filles|girls; maidens|jeunes personnes féminines
tissez|weave!|fabriquez un tissu
des|some; of the|article indéfini ou de + les
voiles|veils|tissus légers couvrant le visage
quand|when|au moment où
le|the (masculine)|article défini masculin
brille|shines|émet de la lumière
feux|fires; brightness|flammes ; lumières vives
lueurs|glimmers; faint lights|faibles lumières
étoiles|stars|astres lumineux
sont|are|être, au pluriel
chers|dear; precious|précieux ; aimés
l’amour|love|sentiment d’affection
reine|queen|épouse du roi ou souveraine
ah|ah!|interjection d’émotion
pour|for; to|dans l’intérêt de ; envers
quelle|what (an); which|déterminant interrogatif ou exclamatif
offense|offence; insult|affront ; injure
c’est|it is; this is|ce + est
son|his; her|déterminant possessif singulier
innocence|innocence; purity|absence de faute
qui|who; which; that|pronom relatif ou interrogatif
dans|in; inside|à l’intérieur de
ses|his; her (plural)|déterminant possessif pluriel
yeux|eyes|organes de la vue
heureux|happy; fortunate|joyeux ; favorisé
est|is|être à la troisième personne du singulier
plein|full; filled|rempli
d’allégresse|of joy; rejoicing|de grande joie
honneur|honour; glory|respect ; dignité
plus|more; most (here)|davantage ; le degré supérieur
puissant|powerful; mighty|qui possède beaucoup de pouvoir
rois|kings|souverains masculins
roi|king|souverain masculin
vœu|wish; hope|souhait
monde|world; people|humanité ; ensemble des hommes
lui|him; to him|pronom personnel
s’adresse|addresses; is directed to|se tourne vers ; parle à
courbé|bent; bowed; submissive|incliné ; soumis
lois|laws|règles imposées par l’autorité
notre|our|déterminant possessif de nous
amour|love|sentiment d’affection
partout|everywhere|en tous lieux
l’accompagne|accompanies him|est avec lui
jamais|never; ever|à aucun moment
mérité|deserved|justifié ; obtenu par le mérite
nom|name|mot qui désigne une personne
l’orgueil|pride|grande fierté
l’espagne|Spain|pays d’Europe
il|he; it|pronom masculin singulier
vivra|will live; endure|vivre au futur
l’éternité|eternity|durée sans fin
ouvrez-vous|open! (plural/reflexive)|ouvrez les portes, ouvrez-vous
portes|doors; gates|ouvertures permettant d’entrer
sacrées|sacred|consacrées à Dieu
seigneur|Lord; sovereign|maître ; Dieu
ouvre-toi|open! (singular/reflexive)|deviens ouverte
voûtes|vaults; arches|plafonds en arc
vénérées|revered|respectées profondément
rendez-nous|give back to us|restituez-nous
gloire|glory|renommée ; honneur
philippe|Philip (King)|nom du roi
étendez|extend!; stretch out|déployez ; allongez
leurs|their (plural)|déterminant possessif pluriel
fronts|foreheads; brows|parties supérieures du visage
main|hand|partie du corps au bout du bras
souveraine|sovereign; royal|qui appartient au souverain
sire|Sire; Your Majesty|titre donné au roi
prenez|take!; have (pity)|saisissez ; ayez
pitié|pity; mercy|compassion
peuple|people; nation|ensemble des habitants d’un pays
infortuné|unfortunate; unhappy|malheureux
va|goes; moves|forme d’aller
traînant|dragging|qui tire derrière soi
sa|his; her (feminine)|déterminant possessif féminin
chaîne|chain|suite d’anneaux reliés
désespoir|despair|absence d’espoir
mort|death; dead|fin de la vie ; qui ne vit plus
condamné|condemned; sentenced|qui a reçu une peine
fer|iron; sword (here)|métal ; arme blanche
devant|before; in front of|en face de
l’infant|the prince (Spanish royal title)|prince de la famille royale d’Espagne
délire|delirium; madness|trouble de la raison
posa|Posa (name)|nom du marquis
un|one; a|article indéfini masculin
frappons|let us strike|donnons des coups
tremblez|tremble!|secouez-vous de peur
vengeur|avenging; avenger|qui veut se venger
grand|great; grand|de grande importance
inquisiteur|Inquisitor|juge de l’Inquisition
pardonnez-nous|forgive us|accordez-nous votre pardon`;
localizedWords.split('\n').forEach(row=>{const [k,en,fr]=row.split('|');if(!dict[k])throw new Error('Unknown term '+k);dict[k].en=en;dict[k].fr=fr});
for(const [k,v] of Object.entries(dict))if(!v.en||!v.fr)throw new Error('Missing translation: '+k);
