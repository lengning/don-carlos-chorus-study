const scorePages = [31,32,34,35,36,37,38,39,40,44,45,48,49,50,78,83,84,131,132,133,134,135,137,138,139,140,143,144,145,146,147,148,149,150,151,152,157,158,159,160,161,162,163,164,165,166,167,168,170,171,172,173,174,175,179,181,182,183,187,251,252,253,255,256,257,259,260,261];
const sections = [
[1,"Sous ces bois","林荫下的祈静",31,32,"王后的侍女在修道院附近的林荫中休憩。树木形成了幽静屏障，让人逃离炎热的日光。","在这浓密的树林里，树荫与寂静筑起围墙，环绕着上帝的居所。在这些松树下，庇荫令人向往，我们可以躲开灼热与烈日的光芒。","feuillage 中的 /j/ 像轻轻滑过的 y；immense 的 /ɑ̃/ 是鼻化元音。乐谱中的连音与延音按指挥处理。",`Sous ces bois, au feuillage immense,|su se bwa o fœjaʒ imɑ̃s|在这枝叶繁茂的树林下，
D’un rempart d’ombre et de silence,|dœ̃ ʁɑ̃paʁ dɔ̃bʁ e də silɑ̃s|以一道由树荫和寂静构成的屏障，
Entourant la maison de Dieu,|ɑ̃tuʁɑ̃ la mɛzɔ̃ də djø|环绕着上帝的居所，
Sous ces pins, dont l’abri nous tente,|su se pɛ̃ dɔ̃ labʁi nu tɑ̃t|在这些松树下，令人向往的荫庇，
On peut fuir la chaleur ardente|ɔ̃ pø fɥiʁ la ʃalœʁ aʁdɑ̃t|我们可以避开炽热，
Et l’éclat de ce ciel en feu !|e lekla də sə sjɛl ɑ̃ fø|以及那如火天空的耀眼光芒！`],
[1,"Qu’il fait bon","泉水与花间",34,38,"侍女们赞美花园里的宁静，泉水在石上流淌，炎热的午后仿佛慢了下来。","坐在树下真舒服！听泉水在大理石上轻轻流淌，唱出如泣的歌。炎热之时，在凉荫与花丛中，让漫长的一天变得愉快。","bon /bɔ̃/、chanson /ʃɑ̃sɔ̃/ 有鼻化元音。谱上的 bruir 分成 bru-ir 来唱，词典写作 bruire /bʁɥiʁ/。",`Qu’il fait bon, assis sous les arbres,|kil fɛ bɔ̃ asi su le zaʁbʁ|坐在树下多么舒适，
Écoutez bruir sur les marbres|ekute bʁɥiʁ syʁ le maʁbʁ|听那泉水在大理石上潺潺作响，
La chanson de la source aux pleurs,|la ʃɑ̃sɔ̃ də la suʁs o plœʁ|那仿佛含泪的泉水之歌，
Qu’il fait bon, à l’heure brûlante,|kil fɛ bɔ̃ a lœʁ bʁylɑ̃t|在炎热难耐之时，多么惬意，
Charmer du jour la marche lente|ʃaʁme dy ʒuʁ la maʁʃ lɑ̃t|让缓缓流逝的日子变得愉快，
Parmi l’ombre et parmi les fleurs !|paʁmi lɔ̃bʁ e paʁmi le flœʁ|在树荫中，在花丛间！`],
[1,"Nous suivrons","接受埃博丽的邀请",39,40,"埃博丽公主建议唱歌，侍女们愉快地回应她。","迷人的埃博丽公主，我们都愿意顺从您的心意。让我们唱起来吧！","tous 在此修饰主语（我们大家），常读 /tus/；suivrons 的 /ɥ/ 注意圆唇。",`Nous suivrons tous votre caprice,|nu sɥivʁɔ̃ tus vɔtʁ kapʁis|我们大家都愿意顺从您的心意，
Charmante princesse Éboli !|ʃaʁmɑ̃t pʁɛ̃sɛs eboli|迷人的埃博丽公主！
Chantons !|ʃɑ̃tɔ̃|让我们唱吧！`],
[1,"Ô jeunes filles","面纱之歌",44,49,"侍女合唱回应埃博丽的摩尔风格歌曲；同样的副歌出现多次。","年轻的姑娘们，织起面纱吧！在日光照耀的白昼，在星光闪烁的夜晚，面纱一直是爱情所珍爱的。","filles /fij/ 中的 ll 发 /j/，不是 /l/。voiles /vwal/，oi 读 /wa/。",`Ô jeunes filles, tissez des voiles !|o ʒœn fij tise de vwal|年轻的姑娘们，织起面纱吧！
Quand le ciel brille des feux du jour,|kɑ̃ lə sjɛl bʁij de fø dy ʒuʁ|当天空闪耀着白昼的光，
Aux lueurs des étoiles,|o lɥœʁ de zetwal|在星星的微光中，
Les voiles sont chers à l’amour, à l’amour !|le vwal sɔ̃ ʃɛʁ a lamuʁ a lamuʁ|面纱为爱情所珍爱，为爱情所珍爱！`],
[1,"La Reine !","王后到来",50,50,"侍女们看到王后伊丽莎白到来。","王后来了！","reine /ʁɛn/ 的 ei 读开口 /ɛ/。",`La Reine !|la ʁɛn|王后！`],
[1,"Quelle offense !","王后受到冒犯",78,78,"宫廷合唱对王后被冒犯表示惊讶和同情。","啊！这对王后是何等的冒犯！","quelle offense 两词之间自然衔接；offense 的 en 是 /ɑ̃/。",`Ah ! Pour la Reine quelle offense !|a puʁ la ʁɛn kɛl ɔfɑ̃s|啊！这是对王后何等的冒犯！`],
[1,"C’est son innocence","无辜的王后",83,84,"侍女们同情王后，歌唱她眼中显露的无辜。","啊！她的无辜，她的清白，在她的眼睛里闪耀。","ses yeux 有 /z/ 联诵；yeux 的 /jø/ 从 /j/ 滑入圆唇 /ø/。",`Ah ! C’est son innocence, son innocence|a sɛ sɔ̃ ninɔsɑ̃s sɔ̃ ninɔsɑ̃s|啊！正是她的无辜，她的无辜，
Qui brille dans ses yeux, qui brille dans ses yeux.|ki bʁij dɑ̃ se zjø ki bʁij dɑ̃ se zjø|在她眼中闪耀，在她眼中闪耀。`],
[2,"Ce jour heureux","为国王欢呼",131,149,"宗教裁判仪式前，民众歌颂西班牙国王及其权威；不同女高音声部的歌词有所重叠。","这幸福的日子充满欢乐！荣耀归于最强大的国王。全世界向他表达心愿，屈服于他的律法。我们的爱处处追随他，从没有比这更值得的爱。他的名字是西班牙的骄傲，将永远流传。国王万岁！","heureux 的 h 不发音，jour heureux 可以自然连贯；plus puissant 中 plus 末尾 s 不发音。",`Ce jour heureux est plein d’allégresse !|sə ʒuʁ øʁø ɛ plɛ̃ daleɡʁɛs|这个幸福的日子充满欢乐！
Honneur au plus puissant des Rois !|ɔnœʁ o ply pɥisɑ̃ de ʁwa|荣耀归于最强大的国王！
Le vœu du monde à lui s’adresse,|lə vø dy mɔ̃d a lɥi sadʁɛs|世人的心愿都向他诉说，
Le monde est courbé sous ses lois !|lə mɔ̃d ɛ kuʁbe su se lwa|世界屈服于他的法律之下！
Notre amour partout l’accompagne,|nɔtʁ amuʁ paʁtu lakɔ̃paɲ|我们的爱无处不伴随他，
Jamais amour plus mérité ;|ʒamɛ amuʁ ply meʁite|从没有更值得的爱；
Son nom est l’orgueil de l’Espagne,|sɔ̃ nɔ̃ ɛ lɔʁɡœj də lɛspaɲ|他的名字是西班牙的骄傲，
Son nom vivra dans l’éternité !|sɔ̃ nɔ̃ vivʁa dɑ̃ leteʁnite|他的名字将永远流传！
Il vivra dans l’éternité !|il vivʁa dɑ̃ leteʁnite|他将永存！
Honneur au Roi !|ɔnœʁ o ʁwa|荣耀归于国王！`],
[2,"Ouvrez-vous","打开神圣之门",150,151,"传令官先唱，随后民众合唱回应，呼唤国王从教堂中出现。","神圣的门啊，打开吧！主的居所啊，打开吧！受人尊崇的穹顶啊，把我们的国王还给我们！","ouvrez-vous 的 /vʁ/ 与 voûtes 的 /vu/ 不同；Seigneur /sɛɲœʁ/ 的 gn 是 /ɲ/。",`Ouvrez-vous, ô portes sacrées,|uvʁe vu o pɔʁt sakʁe|打开吧，神圣的大门！
Maison du Seigneur, ouvre-toi !|mɛzɔ̃ dy sɛɲœʁ uvʁ twa|主的居所啊，打开吧！
Ô voûtes vénérées,|o vut veneʁe|啊，受人敬仰的穹顶，
Rendez-nous notre Roi !|ʁɑ̃de nu nɔtʁ ʁwa|把我们的国王还给我们！`],
[2,"Gloire à Philippe","荣耀归于国王与上帝",152,152,"国王现身，民众齐声颂扬。","荣耀归于菲利普！荣耀归于上帝！","gloire /ɡlwaʁ/，oi 发 /wa/；Dieu /djø/ 中 /ø/ 圆唇。",`Gloire à Philippe !|ɡlwaʁ a filip|荣耀归于菲利普！
Gloire à Dieu !|ɡlwaʁ a djø|荣耀归于上帝！`],
[2,"Étendez sur leurs fronts","为佛兰德斯人民求情",157,168,"佛兰德斯使节请求国王宽恕。王后、宫廷与民众加入恳求，修士和国王却拒绝。","请将您君王的手伸到他们头顶，陛下，请怜悯这不幸的人民吧！他们拖着锁链，陷入绝望，被判处死刑。","fronts /fʁɔ̃/ 末尾 ts 不发音；souveraine /suvʁɛn/；pitié /pitje/。",`Étendez sur leurs fronts votre main souveraine,|etɑ̃de syʁ lœʁ fʁɔ̃ vɔtʁ mɛ̃ suvʁɛn|请把您君王的手伸向他们的额头，
Sire, prenez pitié d’un peuple infortuné,|siʁ pʁəne pitje dœ̃ pœpl ɛ̃fɔʁtyne|陛下，请怜悯这个不幸的民族，
Qui va, traînant sa chaîne,|ki va tʁɛnɑ̃ sa ʃɛn|他们一路拖着锁链，
Au désespoir, à la mort condamné !|o dezɛspwaʁ a la mɔʁ kɔ̃dane|他们身陷绝望，已被判处死刑！`],
[2,"Prenez pitié","反复请求怜悯",170,175,"民众继续恳求宽恕，最后只剩声声哀求。","请怜悯那些绝望中被判处死刑的人吧！陛下，请开恩！陛下，请开恩！开恩啊！","désespoir /dezɛspwaʁ/ 中间 s 发 /z/；pitié 中 ti 与 é 之间有 /j/。",`Prenez pitié d’un peuple au désespoir,|pʁəne pitje dœ̃ pœpl o dezɛspwaʁ|请怜悯这绝望的人民，
À la mort condamné !|a la mɔʁ kɔ̃dane|他们被判处死亡！
Sire, pitié !|siʁ pitje|陛下，请开恩！
Pitié !|pitje|怜悯！`],
[2,"Le fer devant le Roi","王子拔剑",179,179,"卡洛斯拔剑抗命，引起众人惊呼。","竟在国王面前拔剑！王子发狂了！","Infant 在此是西班牙王子的称谓，不是普通的 enfant（孩子）。",`Le fer devant le Roi !|lə fɛʁ dəvɑ̃ lə ʁwa|竟在国王面前拔剑！
L’Infant est en délire !|lɛ̃fɑ̃ ɛ ɑ̃ deliʁ|王子发狂了！`],
[2,"Lui ! Posa !","波萨出面",181,181,"波萨侯爵接过卡洛斯的剑，众人惊讶地辨认出他。","他！是波萨！","lui /lɥi/ 的 /ɥ/ 用圆唇快速过渡。",`Lui ! Posa !|lɥi poza|他！波萨！`],
[2,"Ce jour est un jour","欢呼再现",182,183,"仪式继续，民众再度颂扬国王；第一女高音有延音 Ah，其他声部有完整句。","这一天是充满欢乐的一天！荣耀归于最强大的国王！世人的心愿都向他诉说，世界屈服于他的法律。","注意第一、第二女高音在此的文字与拖腔不同，以谱面为准。",`Ce jour est un jour d’allégresse !|sə ʒuʁ ɛ tœ̃ ʒuʁ daleɡʁɛs|这是一个欢乐的日子！
Honneur au plus puissant des Rois !|ɔnœʁ o ply pɥisɑ̃ de ʁwa|荣耀归于最强大的国王！
Le vœu du monde à lui s’adresse,|lə vø dy mɔ̃d a lɥi sadʁɛs|世人的心愿都向他诉说，
Le monde est courbé sous ses lois !|lə mɔ̃d ɛ kuʁbe su se lwa|世界屈服于他的法律！`],
[2,"Gloire à Dieu","第二幕终曲",187,187,"宗教裁判场景终结，民众合唱高喊荣耀归于上帝。","荣耀归于上帝！","Dieu /djø/ 与 deux /dø/ 不同，前者有 /j/。",`Gloire à Dieu !|ɡlwaʁ a djø|荣耀归于上帝！`],
[3,"La mort !","民众起义",251,256,"波萨死后，民众聚集要求释放王子；女高音高呼 La mort、À mort、Frappons，部分较长句由男声合唱演唱。","处死！打倒！在愤怒的复仇民众面前颤抖吧！","mort 末尾 t 不发音；tremblez 的 /ɑ̃/ 是鼻化音。这里只列女高音歌词，男声独有的长句不混入。",`La mort !|la mɔʁ|处死！
À mort !|a mɔʁ|处死！
Frappons !|fʁapɔ̃|打倒！
Tremblez devant le peuple vengeur !|tʁɑ̃ble dəvɑ̃ lə pœpl vɑ̃ʒœʁ|在复仇的民众面前颤抖吧！`],
[3,"L’Infant !","王子与宗教裁判官",257,257,"国王指向卡洛斯，民众认出王子；大宗教裁判官出现，民众惊恐后退。","王子！大宗教裁判官！","inquisiteur /ɛ̃kizitœʁ/；Grand 在此末尾 d 通常不读。",`L’Infant !|lɛ̃fɑ̃|王子！
Le Grand Inquisiteur !|lə ɡʁɑ̃ ɛ̃kizitœʁ|大宗教裁判官！`],
[3,"Seigneur, pardonnez-nous","向主乞求宽恕",259,261,"民众在大宗教裁判官的威势下跪倒求饶，结束第三幕。","主啊，请宽恕我们！请宽恕我们！请宽恕我们！","pardonnez-nous /paʁdɔne nu/，不要把最后的 s 唱成 /s/（除非有特定连诵）。",`Seigneur, pardonnez-nous !|sɛɲœʁ paʁdɔne nu|主啊，请宽恕我们！
Pardonnez-nous !|paʁdɔne nu|请宽恕我们！`]
].map(([act,title,zh,first,last,context,meaning,hint,raw],i)=>({id:i,act,title,zh,first,last,context,meaning,hint,lines:raw.split('\n').map(s=>{const [fr,ipa,zh]=s.split('|');return {fr,ipa,zh}})}));
const dict = Object.create(null);
`sous|su|在……之下
ces|se|这些
bois|bwa|树林；木头
au|o|在；向（à + le）
feuillage|fœjaʒ|枝叶；树冠
immense|imɑ̃s|广阔的；巨大的
d’un|dœ̃|一个……的（de + un）
rempart|ʁɑ̃paʁ|屏障；城墙
d’ombre|dɔ̃bʁ|阴影的
et|e|和；也
de|də|……的；从
silence|silɑ̃s|寂静
entourant|ɑ̃tuʁɑ̃|环绕着
la|la|定冠词（阴性）
maison|mɛzɔ̃|房屋；居所
dieu|djø|上帝
pins|pɛ̃|松树（复数）
dont|dɔ̃|其……；关系代词
l’abri|labʁi|庇护；遮蔽处
nous|nu|我们
tente|tɑ̃t|吸引；诱惑
on|ɔ̃|人们；我们
peut|pø|可以；能够
fuir|fɥiʁ|逃离；躲避
chaleur|ʃalœʁ|热；炎热
ardente|aʁdɑ̃t|炽热的
l’éclat|lekla|光辉；耀眼光芒
ce|sə|这个
ciel|sjɛl|天空
en|ɑ̃|在……中；处于
feu|fø|火
qu’il|kil|多么（que + il）
fait|fɛ|使；（天气）是
bon|bɔ̃|好；舒服
assis|asi|坐着的
les|le|定冠词（复数）
arbres|aʁbʁ|树木
écoutez|ekute|请听；聆听
bruire|bʁɥiʁ|潺潺作响；沙沙响
sur|syʁ|在……上
marbres|maʁbʁ|大理石（复数）
chanson|ʃɑ̃sɔ̃|歌曲
source|suʁs|泉水；源头
aux|o|在；向（à + les）
pleurs|plœʁ|眼泪；哭泣
à|a|在；向；给
l’heure|lœʁ|时刻；小时
brûlante|bʁylɑ̃t|灼热的
charmer|ʃaʁme|使愉快；迷住
du|dy|……的（de + le）
jour|ʒuʁ|白天；日子
marche|maʁʃ|行进；进程
lente|lɑ̃t|缓慢的
parmi|paʁmi|在……之间
l’ombre|lɔ̃bʁ|阴影；树荫
fleurs|flœʁ|花朵
suivrons|sɥivʁɔ̃|将跟随；将顺从
tous|tus|所有人；大家
votre|vɔtʁ|您的；你们的
caprice|kapʁis|心意；一时兴致
charmante|ʃaʁmɑ̃t|迷人的
princesse|pʁɛ̃sɛs|公主
éboli|eboli|埃博丽（人名）
chantons|ʃɑ̃tɔ̃|让我们唱
ô|o|啊（呼语）
jeunes|ʒœn|年轻的（复数）
filles|fij|女孩；姑娘（复数）
tissez|tise|请织；编织
des|de|一些；……的（de + les）
voiles|vwal|面纱
quand|kɑ̃|当……时
le|lə|定冠词（阳性）
brille|bʁij|闪耀
feux|fø|火光；光辉
lueurs|lɥœʁ|微光
étoiles|etwal|星星
sont|sɔ̃|是（复数）
chers|ʃɛʁ|珍爱的；宝贵的
l’amour|lamuʁ|爱情
reine|ʁɛn|王后；女王
ah|a|啊
pour|puʁ|为了；对于
quelle|kɛl|怎样的；何等的
offense|ɔfɑ̃s|冒犯；侮辱
c’est|sɛ|这是；正是
son|sɔ̃|他/她的
innocence|inɔsɑ̃s|无辜；清白
qui|ki|谁；……的（关系代词）
dans|dɑ̃|在……里面
ses|se|他/她的（复数）
yeux|jø|眼睛（复数）
heureux|øʁø|幸福的；快乐的
est|ɛ|是
plein|plɛ̃|充满
d’allégresse|daleɡʁɛs|欢乐的；欣喜的
honneur|ɔnœʁ|荣耀；荣誉
plus|ply|更；最（此处）
puissant|pɥisɑ̃|强大的
rois|ʁwa|国王（复数）
roi|ʁwa|国王
vœu|vø|心愿；祝愿
monde|mɔ̃d|世界；世人
lui|lɥi|他；向他
s’adresse|sadʁɛs|向……表达；致意
courbé|kuʁbe|弯腰的；屈服的
lois|lwa|法律（复数）
notre|nɔtʁ|我们的
amour|amuʁ|爱；爱情
partout|paʁtu|到处
l’accompagne|lakɔ̃paɲ|陪伴他；追随他
non|nɔ̃|不，绝不
jamais|ʒamɛ|从不；曾经（语境）
mérité|meʁite|应得的；值得的
nom|nɔ̃|名字
l’orgueil|lɔʁɡœj|骄傲；自豪
l’espagne|lɛspaɲ|西班牙
il|il|他；它
vivra|vivʁa|将活着；将存续
l’éternité|leteʁnite|永恒
ouvrez-vous|uvʁe vu|你们打开吧
portes|pɔʁt|门（复数）
sacrées|sakʁe|神圣的（阴性复数）
seigneur|sɛɲœʁ|主；君主
ouvre-toi|uvʁ twa|你打开吧
voûtes|vut|拱顶；穹顶
vénérées|veneʁe|受尊敬的
rendez-nous|ʁɑ̃de nu|还给我们
gloire|ɡlwaʁ|荣耀
philippe|filip|菲利普（国王）
étendez|etɑ̃de|请伸出；伸展
leurs|lœʁ|他们的（复数）
fronts|fʁɔ̃|额头；前额
main|mɛ̃|手
souveraine|suvʁɛn|君主的；至高的
sire|siʁ|陛下
prenez|pʁəne|请取；采取
pitié|pitje|怜悯；同情
peuple|pœpl|人民；民族
infortuné|ɛ̃fɔʁtyne|不幸的
va|va|走；前行
traînant|tʁɛnɑ̃|拖着
sa|sa|他/她的（阴性）
chaîne|ʃɛn|锁链
désespoir|dezɛspwaʁ|绝望
mort|mɔʁ|死亡
condamné|kɔ̃dane|被判处；被谴责
fer|fɛʁ|铁；剑（此处）
devant|dəvɑ̃|在……面前
l’infant|lɛ̃fɑ̃|王子（西班牙王室称谓）
délire|deliʁ|疯狂；神志错乱
posa|poza|波萨（人名）
un|œ̃|一个；不定冠词
frappons|fʁapɔ̃|让我们打击；打倒
tremblez|tʁɑ̃ble|颤抖吧
vengeur|vɑ̃ʒœʁ|复仇的；复仇者
grand|ɡʁɑ̃|大的；伟大的
inquisiteur|ɛ̃kizitœʁ|宗教裁判官
pardonnez-nous|paʁdɔne nu|请宽恕我们`.split('\n').forEach(s=>{let [word,ipa,zh]=s.split('|');dict[word]={ipa,zh}});
// Match the Latin letters used here without requiring Unicode property escapes.
const wordPattern = () => /[A-Za-zÀ-ÖØ-öø-ÿŒœŸ]+(?:[’'-][A-Za-zÀ-ÖØ-öø-ÿŒœŸ]+)*/g;
const words = s => s.match(wordPattern())||[];
// Ricordi prints “bru-ir” on p. 34. Keep the standard dictionary and audio key.
const key = s => s.toLowerCase().replace(/'/g,'’').replace(/^bruir$/,'bruire');
// Keep printed line numbers as stable IDs across part changes. Only explicitly
// marked rests suppress a line. A transcription gap is not evidence of a rest.
const partLyrics={
 7:{1:{
  5:{fr:'Jamais amour plus mérité, jamais, jamais, non !',ipa:'ʒamɛ amuʁ ply meʁite ʒamɛ ʒamɛ nɔ̃',zh:'从没有人如此值得爱戴，从没有，从没有，绝没有！',en:'Never was love more deserved, never, never, no!',frExplanation:'Jamais un amour ne fut plus mérité, jamais, jamais, non !'}
 }},
 10:{
  2:{2:null,3:null},
  4:{
   2:{fr:'Traînant sa chaîne,',ipa:'tʁɛnɑ̃ sa ʃɛn',zh:'拖着锁链，',en:'Dragging their chains,',frExplanation:'Traînant ses chaînes,'},
   3:{fr:'À la mort condamné !',ipa:'a la mɔʁ kɔ̃dane',zh:'被判处死刑！',en:'Condemned to death!',frExplanation:'Condamné à mourir !'}
  }
 },
 14:{0:{
  0:{fr:'Ce jour, ah !',ipa:'sə ʒuʁ a',zh:'这一天，啊！',en:'This day, ah!',frExplanation:'Ce jour, ah !'},
  2:{fr:'Le vœu, ah !',ipa:'lə vø a',zh:'这心愿，啊！',en:'The wish, ah!',frExplanation:'Le souhait, ah !'}
 }}
};
