#!/usr/bin/env python3
"""Builds the French, Spanish and Japanese starter decks for the Lost Sheep Language School.
Prayer texts are the standard approved versions, checked against:
  French : eglise.catholique.fr (Notre Pere, current since Dec 3 2017) and the Compendium of the CCC, French appendix (Sign of the Cross, Hail Mary, Glory Be)
  Spanish: Compendium of the CCC, Spanish appendix "Oraciones comunes" (vatican.va)
  Japanese: Archdiocese of Tokyo prayer guide (tokyo.catholic.jp/religious-life/prayer-guide/) and the CBCJ 2022 Roman Missal, Order of Mass (Sign of the Cross)
Run from the repo root: python3 language/tools/build_language_decks.py
"""
import json, os
OUT = os.path.join(os.path.dirname(os.path.abspath(__file__)), "..", "decks")

def card(cid, group, front, meaning, pron="", example="", joke="", **kw):
    c = {"id": cid, "group": group, "front": front, "meaning": meaning}
    if pron: c["pronunciation"] = pron
    if example: c["example"] = example
    if joke: c["joke"] = joke
    c.update(kw)
    return c

# ---------------- FRENCH ----------------
fr_basics = [
 ("bonjour","Bonjour","Hello / Good morning","bohn-ZHOOR","Bonjour, tout le monde ! (Hello, everyone!)",""),
 ("bonsoir","Bonsoir","Good evening","bohn-SWAHR","",""),
 ("salut","Salut","Hi / Bye (informal)","sah-LUU","",""),
 ("au-revoir","Au revoir","Goodbye","oh ruh-VWAHR","","Wilson says it with a tiny wave. Nobody knows why."),
 ("merci","Merci","Thank you","mehr-SEE","Merci beaucoup ! (Thank you very much!)",""),
 ("sil-vous-plait","S'il vous plaît","Please","seel voo PLEH","",""),
 ("oui","Oui","Yes","wee","",""),
 ("non","Non","No","nohn","","Non is also Joan's answer to 'just one more episode'."),
 ("pardon","Pardon","Sorry / Excuse me","par-DOHN","",""),
 ("comment-allez-vous","Comment allez-vous ?","How are you? (polite)","koh-mahn tah-lay VOO","",""),
 ("tres-bien","Très bien, merci","Very well, thank you","treh byan, mehr-SEE","",""),
 ("je-mappelle","Je m'appelle...","My name is...","zhuh mah-PEL","Je m'appelle Joan. (My name is Joan.)",""),
 ("bonne-nuit","Bonne nuit","Good night","bun NWEE","",""),
 ("dieu","Dieu","God","dyuh","",""),
 ("jesus","Jésus","Jesus","zhay-ZUU","",""),
 ("marie","Marie","Mary","mah-REE","",""),
 ("eglise","l'église","the church","lay-GLEEZ","",""),
 ("priere","la prière","the prayer","lah pree-YEHR","",""),
 ("messe","la messe","the Mass","lah mess","",""),
 ("croix","la croix","the cross","lah krwah","",""),
 ("paix","la paix","peace","lah peh","",""),
 ("amour","l'amour","love","lah-MOOR","",""),
 ("mouton","le mouton","the sheep","luh moo-TOHN","","Lost sheep in French: la brebis perdue. Still lost, just fancier."),
 ("ami","un ami / une amie","a friend","uhn ah-MEE","",""),
 ("un","un","one","uhn","",""),
 ("deux","deux","two","duh","",""),
 ("trois","trois","three","trwah","",""),
 ("quatre","quatre","four","katr","",""),
 ("cinq","cinq","five","sank","",""),
 ("six","six","six","seess","",""),
 ("sept","sept","seven","set","",""),
 ("huit","huit","eight","weet","",""),
 ("neuf","neuf","nine","nuhf","",""),
 ("dix","dix","ten","deess","",""),
]
fr_prayers = [
 card("fr-sign-cross","Sign of the Cross","Au nom du Père, et du Fils, et du Saint-Esprit. Amen.","In the name of the Father, and of the Son, and of the Holy Spirit. Amen.","oh NOHM duu PEHR, ay duu FEESS, ay duu san tess-PREE. ah-MEN.","Said while tracing the cross: forehead, chest, left shoulder, right shoulder.",source="Compendium of the Catechism of the Catholic Church, French edition, Appendix: Prières communes (Signe de la croix)"),
 card("fr-sign-cross-1","Sign of the Cross","Au nom du Père","In the name of the Father","oh NOHM duu PEHR"),
 card("fr-sign-cross-2","Sign of the Cross","et du Fils","and of the Son","ay duu FEESS"),
 card("fr-sign-cross-3","Sign of the Cross","et du Saint-Esprit. Amen.","and of the Holy Spirit. Amen.","ay duu san tess-PREE. ah-MEN."),
 card("fr-our-father","Our Father (Notre Père)","Notre Père, qui es aux cieux, que ton nom soit sanctifié, que ton règne vienne, que ta volonté soit faite sur la terre comme au ciel. Donne-nous aujourd'hui notre pain de ce jour. Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés. Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen","Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.","NOTR PEHR, kee eh oh SYUH, kuh tohn NOHM swah sahnk-tee-FYAY...","The whole prayer, current French translation (in use since December 3, 2017).",source="Église catholique en France, eglise.catholique.fr, 'Notre Père' (current translation, in force since Dec 3, 2017)"),
 card("fr-our-father-1","Our Father (Notre Père)","Notre Père, qui es aux cieux","Our Father, who art in heaven","NOTR PEHR, kee eh oh SYUH"),
 card("fr-our-father-2","Our Father (Notre Père)","que ton nom soit sanctifié","hallowed be thy name","kuh tohn NOHM swah sahnk-tee-FYAY"),
 card("fr-our-father-3","Our Father (Notre Père)","que ton règne vienne","thy kingdom come","kuh tohn REN-yuh VYEN"),
 card("fr-our-father-4","Our Father (Notre Père)","que ta volonté soit faite sur la terre comme au ciel","thy will be done on earth as it is in heaven","kuh tah voh-lohn-TAY swah FET suur lah TEHR kum oh SYEL"),
 card("fr-our-father-5","Our Father (Notre Père)","Donne-nous aujourd'hui notre pain de ce jour","Give us this day our daily bread","dun-NOO oh-zhoor-DWEE NOTR pan duh suh ZHOOR"),
 card("fr-our-father-6","Our Father (Notre Père)","Pardonne-nous nos offenses, comme nous pardonnons aussi à ceux qui nous ont offensés","and forgive us our trespasses, as we forgive those who trespass against us","par-DUN-noo noh zoh-FAHNSS, kum noo par-duh-NOHN oh-SEE ah suh kee noo zohn toh-fahn-SAY"),
 card("fr-our-father-7","Our Father (Notre Père)","Et ne nous laisse pas entrer en tentation, mais délivre-nous du Mal. Amen","and lead us not into temptation, but deliver us from evil. Amen.","ay nuh noo LESS pah ahn-TRAY ahn tahn-tah-SYOHN, meh day-leevr-NOO duu MAL. ah-MEN."),
 card("fr-hail-mary","Hail Mary (Je vous salue, Marie)","Je vous salue, Marie, pleine de grâce ; le Seigneur est avec vous. Vous êtes bénie entre toutes les femmes, et Jésus, le fruit de vos entrailles, est béni. Sainte Marie, Mère de Dieu, priez pour nous, pauvres pécheurs, maintenant et à l'heure de notre mort. Amen.","Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.","zhuh voo sah-LUU, mah-REE, PLEN duh GRAHSS...","The whole prayer.","Oui, French uses 'vous' with Our Lady. Very polite sheep.",source="Compendium of the Catechism of the Catholic Church, French edition, Appendix: Je vous salue, Marie"),
 card("fr-hail-mary-1","Hail Mary (Je vous salue, Marie)","Je vous salue, Marie, pleine de grâce","Hail Mary, full of grace","zhuh voo sah-LUU, mah-REE, PLEN duh GRAHSS"),
 card("fr-hail-mary-2","Hail Mary (Je vous salue, Marie)","le Seigneur est avec vous","the Lord is with thee","luh seh-NYUR eh tah-VEK VOO"),
 card("fr-hail-mary-3","Hail Mary (Je vous salue, Marie)","Vous êtes bénie entre toutes les femmes","Blessed art thou among women","voo ZET bay-NEE AHNTR TOOT lay FAM"),
 card("fr-hail-mary-4","Hail Mary (Je vous salue, Marie)","et Jésus, le fruit de vos entrailles, est béni","and blessed is the fruit of thy womb, Jesus","ay zhay-ZUU, luh FRWEE duh voh zahn-TRY, eh bay-NEE"),
 card("fr-hail-mary-5","Hail Mary (Je vous salue, Marie)","Sainte Marie, Mère de Dieu","Holy Mary, Mother of God","sant mah-REE, MEHR duh DYUH"),
 card("fr-hail-mary-6","Hail Mary (Je vous salue, Marie)","priez pour nous, pauvres pécheurs","pray for us sinners","pree-YAY poor NOO, POHVR pay-SHUR"),
 card("fr-hail-mary-7","Hail Mary (Je vous salue, Marie)","maintenant et à l'heure de notre mort. Amen.","now and at the hour of our death. Amen.","mant-NAHN ay ah LUR duh NOTR MOR. ah-MEN."),
 card("fr-glory-be","Glory Be (Gloire au Père)","Gloire au Père, au Fils, et au Saint-Esprit. Comme il était au commencement, maintenant et toujours et dans les siècles des siècles. Amen.","Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.","GLWAHR oh PEHR, oh FEESS, ay oh san tess-PREE...","The doxology said at the end of each decade of the Rosary.",source="Compendium of the Catechism of the Catholic Church, French edition, Appendix: Doxologie"),
 card("fr-glory-be-1","Glory Be (Gloire au Père)","Gloire au Père, au Fils, et au Saint-Esprit.","Glory be to the Father, and to the Son, and to the Holy Spirit.","GLWAHR oh PEHR, oh FEESS, ay oh san tess-PREE."),
 card("fr-glory-be-2","Glory Be (Gloire au Père)","Comme il était au commencement, maintenant et toujours","As it was in the beginning, is now, and ever shall be","kum eel ay-TEH oh koh-mahnss-MAHN, mant-NAHN ay too-ZHOOR"),
 card("fr-glory-be-3","Glory Be (Gloire au Père)","et dans les siècles des siècles. Amen.","world without end. Amen.","ay dahn lay SYEKL day SYEKL. ah-MEN."),
]

# ---------------- SPANISH ----------------
es_basics = [
 ("hola","Hola","Hello","OH-lah","¡Hola a todos! (Hello, everyone!)",""),
 ("buenos-dias","Buenos días","Good morning","BWEH-nohs DEE-ahs","",""),
 ("buenas-tardes","Buenas tardes","Good afternoon","BWEH-nahs TAR-dehs","",""),
 ("buenas-noches","Buenas noches","Good evening / Good night","BWEH-nahs NOH-chehs","",""),
 ("adios","Adiós","Goodbye","ah-DYOHS","",""),
 ("gracias","Gracias","Thank you","GRAH-syahs","Muchas gracias. (Thank you very much.)",""),
 ("por-favor","Por favor","Please","por fah-VOR","",""),
 ("si","Sí","Yes","see","",""),
 ("no","No","No","noh","",""),
 ("perdon","Perdón","Sorry / Excuse me","pehr-DOHN","",""),
 ("como-estas","¿Cómo estás?","How are you?","KOH-moh ehs-TAHS","",""),
 ("muy-bien","Muy bien","Very well","mwee BYEN","",""),
 ("me-llamo","Me llamo...","My name is...","meh YAH-moh","Me llamo Joan. (My name is Joan.)",""),
 ("dios","Dios","God","DYOHS","",""),
 ("jesus","Jesús","Jesus","heh-SOOS","",""),
 ("maria","María","Mary","mah-REE-ah","",""),
 ("iglesia","la iglesia","the church","lah ee-GLEH-syah","",""),
 ("oracion","la oración","the prayer","lah oh-rah-SYOHN","",""),
 ("misa","la misa","the Mass","lah MEE-sah","",""),
 ("cruz","la cruz","the cross","lah KROOS","",""),
 ("paz","la paz","peace","lah PAHS","",""),
 ("amor","el amor","love","el ah-MOR","",""),
 ("oveja","la oveja","the sheep","lah oh-VEH-hah","","Lost sheep: la oveja perdida. Wilson prefers 'la oveja encontrada'."),
 ("amigo","un amigo / una amiga","a friend","oon ah-MEE-goh","",""),
 ("uno","uno","one","OO-noh","",""),
 ("dos","dos","two","dohs","",""),
 ("tres","tres","three","trehs","",""),
 ("cuatro","cuatro","four","KWAH-troh","",""),
 ("cinco","cinco","five","SEEN-koh","",""),
 ("seis","seis","six","says","",""),
 ("siete","siete","seven","SYEH-teh","",""),
 ("ocho","ocho","eight","OH-choh","",""),
 ("nueve","nueve","nine","NWEH-veh","",""),
 ("diez","diez","ten","dyehs","",""),
]
es_prayers = [
 card("es-sign-cross","Sign of the Cross (Señal de la Cruz)","En el nombre del Padre, y del Hijo, y del Espíritu Santo. Amén.","In the name of the Father, and of the Son, and of the Holy Spirit. Amen.","en el NOHM-breh del PAH-dreh, ee del EE-hoh, ee del ehs-PEE-ree-too SAHN-toh. ah-MEN.","Said while tracing the cross.",source="Compendium of the Catechism of the Catholic Church, Spanish edition, Appendix: Señal de la Cruz"),
 card("es-sign-cross-1","Sign of the Cross (Señal de la Cruz)","En el nombre del Padre","In the name of the Father","en el NOHM-breh del PAH-dreh"),
 card("es-sign-cross-2","Sign of the Cross (Señal de la Cruz)","y del Hijo","and of the Son","ee del EE-hoh"),
 card("es-sign-cross-3","Sign of the Cross (Señal de la Cruz)","y del Espíritu Santo. Amén.","and of the Holy Spirit. Amen.","ee del ehs-PEE-ree-too SAHN-toh. ah-MEN."),
 card("es-our-father","Our Father (Padre nuestro)","Padre nuestro, que estás en el cielo, santificado sea tu Nombre; venga a nosotros tu Reino; hágase tu voluntad en la tierra como en el cielo. Danos hoy nuestro pan de cada día; perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden; no nos dejes caer en la tentación, y líbranos del mal. Amén.","Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil. Amen.","PAH-dreh NWEHS-troh, keh ehs-TAHS en el SYEH-loh...","The whole prayer.",source="Compendium of the Catechism of the Catholic Church, Spanish edition, Appendix: Padre nuestro"),
 card("es-our-father-1","Our Father (Padre nuestro)","Padre nuestro, que estás en el cielo","Our Father, who art in heaven","PAH-dreh NWEHS-troh, keh ehs-TAHS en el SYEH-loh"),
 card("es-our-father-2","Our Father (Padre nuestro)","santificado sea tu Nombre","hallowed be thy name","sahn-tee-fee-KAH-doh SEH-ah too NOHM-breh"),
 card("es-our-father-3","Our Father (Padre nuestro)","venga a nosotros tu Reino","thy kingdom come","BEHN-gah ah noh-SOH-trohs too RAY-noh"),
 card("es-our-father-4","Our Father (Padre nuestro)","hágase tu voluntad en la tierra como en el cielo","thy will be done on earth as it is in heaven","AH-gah-seh too boh-loon-TAHD en lah TYEH-rah KOH-moh en el SYEH-loh"),
 card("es-our-father-5","Our Father (Padre nuestro)","Danos hoy nuestro pan de cada día","Give us this day our daily bread","DAH-nohs oy NWEHS-troh pahn deh KAH-dah DEE-ah"),
 card("es-our-father-6","Our Father (Padre nuestro)","perdona nuestras ofensas, como también nosotros perdonamos a los que nos ofenden","and forgive us our trespasses, as we forgive those who trespass against us","pehr-DOH-nah NWEHS-trahs oh-FEHN-sahs, KOH-moh tahm-BYEN noh-SOH-trohs pehr-doh-NAH-mohs ah lohs keh nohs oh-FEHN-dehn"),
 card("es-our-father-7","Our Father (Padre nuestro)","no nos dejes caer en la tentación, y líbranos del mal. Amén.","and lead us not into temptation, but deliver us from evil. Amen.","noh nohs DEH-hehs kah-EHR en lah tehn-tah-SYOHN, ee LEE-brah-nohs del mahl. ah-MEN."),
 card("es-hail-mary","Hail Mary (Ave María)","Dios te salve, María, llena eres de gracia; el Señor es contigo. Bendita tú eres entre todas las mujeres, y bendito es el fruto de tu vientre, Jesús. Santa María, Madre de Dios, ruega por nosotros, pecadores, ahora y en la hora de nuestra muerte. Amén.","Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.","DYOHS teh SAHL-beh, mah-REE-ah, YEH-nah EH-rehs deh GRAH-syah...","The whole prayer.",source="Compendium of the Catechism of the Catholic Church, Spanish edition, Appendix: Ave María"),
 card("es-hail-mary-1","Hail Mary (Ave María)","Dios te salve, María, llena eres de gracia","Hail Mary, full of grace","DYOHS teh SAHL-beh, mah-REE-ah, YEH-nah EH-rehs deh GRAH-syah"),
 card("es-hail-mary-2","Hail Mary (Ave María)","el Señor es contigo","the Lord is with thee","el seh-NYOR ehs kohn-TEE-goh"),
 card("es-hail-mary-3","Hail Mary (Ave María)","Bendita tú eres entre todas las mujeres","Blessed art thou among women","behn-DEE-tah too EH-rehs EHN-treh TOH-dahs lahs moo-HEH-rehs"),
 card("es-hail-mary-4","Hail Mary (Ave María)","y bendito es el fruto de tu vientre, Jesús","and blessed is the fruit of thy womb, Jesus","ee behn-DEE-toh ehs el FROO-toh deh too BYEHN-treh, heh-SOOS"),
 card("es-hail-mary-5","Hail Mary (Ave María)","Santa María, Madre de Dios","Holy Mary, Mother of God","SAHN-tah mah-REE-ah, MAH-dreh deh DYOHS"),
 card("es-hail-mary-6","Hail Mary (Ave María)","ruega por nosotros, pecadores","pray for us sinners","RWEH-gah por noh-SOH-trohs, peh-kah-DOH-rehs"),
 card("es-hail-mary-7","Hail Mary (Ave María)","ahora y en la hora de nuestra muerte. Amén.","now and at the hour of our death. Amen.","ah-OH-rah ee en lah OH-rah deh NWEHS-trah MWEHR-teh. ah-MEN."),
 card("es-glory-be","Glory Be (Gloria al Padre)","Gloria al Padre, y al Hijo, y al Espíritu Santo. Como era en el principio, ahora y siempre, por los siglos de los siglos. Amén.","Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.","GLOH-ryah ahl PAH-dreh, ee ahl EE-hoh, ee ahl ehs-PEE-ree-too SAHN-toh...","The doxology said at the end of each decade of the Rosary.",source="Compendium of the Catechism of the Catholic Church, Spanish edition, Appendix: Gloria al Padre"),
 card("es-glory-be-1","Glory Be (Gloria al Padre)","Gloria al Padre, y al Hijo, y al Espíritu Santo.","Glory be to the Father, and to the Son, and to the Holy Spirit.","GLOH-ryah ahl PAH-dreh, ee ahl EE-hoh, ee ahl ehs-PEE-ree-too SAHN-toh."),
 card("es-glory-be-2","Glory Be (Gloria al Padre)","Como era en el principio, ahora y siempre","As it was in the beginning, is now, and ever shall be","KOH-moh EH-rah en el preen-SEE-pyoh, ah-OH-rah ee SYEHM-preh"),
 card("es-glory-be-3","Glory Be (Gloria al Padre)","por los siglos de los siglos. Amén.","world without end. Amen.","por lohs SEE-glohs deh lohs SEE-glohs. ah-MEN."),
]

# ---------------- JAPANESE ----------------
HIRA = [("あ","a"),("い","i"),("う","u"),("え","e"),("お","o"),("か","ka"),("き","ki"),("く","ku"),("け","ke"),("こ","ko"),
 ("さ","sa"),("し","shi"),("す","su"),("せ","se"),("そ","so"),("た","ta"),("ち","chi"),("つ","tsu"),("て","te"),("と","to"),
 ("な","na"),("に","ni"),("ぬ","nu"),("ね","ne"),("の","no"),("は","ha"),("ひ","hi"),("ふ","fu"),("へ","he"),("ほ","ho"),
 ("ま","ma"),("み","mi"),("む","mu"),("め","me"),("も","mo"),("や","ya"),("ゆ","yu"),("よ","yo"),
 ("ら","ra"),("り","ri"),("る","ru"),("れ","re"),("ろ","ro"),("わ","wa"),("を","o (wo)"),("ん","n")]
KATA = [("ア","a"),("イ","i"),("ウ","u"),("エ","e"),("オ","o"),("カ","ka"),("キ","ki"),("ク","ku"),("ケ","ke"),("コ","ko"),
 ("サ","sa"),("シ","shi"),("ス","su"),("セ","se"),("ソ","so"),("タ","ta"),("チ","chi"),("ツ","tsu"),("テ","te"),("ト","to"),
 ("ナ","na"),("ニ","ni"),("ヌ","nu"),("ネ","ne"),("ノ","no"),("ハ","ha"),("ヒ","hi"),("フ","fu"),("ヘ","he"),("ホ","ho"),
 ("マ","ma"),("ミ","mi"),("ム","mu"),("メ","me"),("モ","mo"),("ヤ","ya"),("ユ","yu"),("ヨ","yo"),
 ("ラ","ra"),("リ","ri"),("ル","ru"),("レ","re"),("ロ","ro"),("ワ","wa"),("ヲ","o (wo)"),("ン","n")]
NOTES = {"は":"Said 'wa' when it is the topic particle.","へ":"Said 'e' when it is the direction particle.","を":"Mostly used as the object particle, said 'o'.",
         "ハ":"Katakana is used for foreign words and names, like マリア (Maria)."}
def row_name(r):
    v = "aiueo".find(r[-1]) if r not in ("n",) else -1
    return r
ja_kana = []
for i,(k,r) in enumerate(HIRA):
    ja_kana.append(card("hira-%02d" % i, "Hiragana · ひらがな", k, "Romaji: " + r, r, NOTES.get(k,""), romaji=r))
for i,(k,r) in enumerate(KATA):
    ja_kana.append(card("kata-%02d" % i, "Katakana · カタカナ", k, "Romaji: " + r, r, NOTES.get(k,""), romaji=r))

ja_basics = [
 ("konnichiwa","こんにちは","Hello / Good afternoon","kohn-nee-chee-wah","Konnichiwa","The last は is read 'wa' here.",""),
 ("ohayou","おはよう","Good morning (casual)","oh-hah-yoh","Ohayō","Politely: おはようございます (ohayō gozaimasu).",""),
 ("konbanwa","こんばんは","Good evening","kohn-bahn-wah","Konbanwa","",""),
 ("arigatou","ありがとう","Thank you","ah-ree-gah-toh","Arigatō","Politely: ありがとうございます (arigatō gozaimasu).",""),
 ("sayounara","さようなら","Goodbye","sah-yoh-nah-rah","Sayōnara","",""),
 ("hai","はい","Yes","hai","Hai","",""),
 ("iie","いいえ","No","ee-eh","Iie","",""),
 ("sumimasen","すみません","Excuse me / Sorry","soo-mee-mah-sen","Sumimasen","",""),
 ("ohayou-gozaimasu","おはようございます","Good morning (polite)","oh-hah-yoh goh-zah-ee-mahs","Ohayō gozaimasu","",""),
 ("kami","神（かみ）","God","kah-mee","Kami","","Yes, it's also the word for paper, and for hair. Context is doing a lot of work."),
 ("iesu","イエス","Jesus","ee-eh-soo","Iesu","",""),
 ("kirisuto","キリスト","Christ","kee-ree-soo-toh","Kirisuto","",""),
 ("maria","マリア","Mary","mah-ree-ah","Maria","",""),
 ("kyoukai","教会（きょうかい）","church","kyoh-kai","Kyōkai","",""),
 ("inori","祈り（いのり）","prayer","ee-noh-ree","Inori","",""),
 ("misa","ミサ","the Mass","mee-sah","Misa","",""),
 ("juujika","十字架（じゅうじか）","the cross","joo-jee-kah","Jūjika","",""),
 ("heiwa","平和（へいわ）","peace","hay-wah","Heiwa","",""),
 ("ai","愛（あい）","love","ai","Ai","",""),
 ("hitsuji","羊（ひつじ）","sheep","hee-tsoo-jee","Hitsuji","","Lost sheep: 迷える羊 (mayoeru hitsuji)."),
 ("tomodachi","友達（ともだち）","friend","toh-moh-dah-chee","Tomodachi","",""),
 ("ichi","一（いち）","one","ee-chee","Ichi","",""),
 ("ni","二（に）","two","nee","Ni","",""),
 ("san","三（さん）","three","sahn","San","",""),
 ("shi","四（し・よん）","four","shee / yohn","Shi / Yon","",""),
 ("go","五（ご）","five","goh","Go","",""),
 ("roku","六（ろく）","six","roh-koo","Roku","",""),
 ("shichi","七（しち・なな）","seven","shee-chee / nah-nah","Shichi / Nana","",""),
 ("hachi","八（はち）","eight","hah-chee","Hachi","",""),
 ("kyuu","九（きゅう）","nine","kyoo","Kyū","",""),
 ("juu","十（じゅう）","ten","joo","Jū","",""),
]
ja_basic_cards = [card("ja-"+a, "Numbers" if a in ("ichi","ni","san","shi","go","roku","shichi","hachi","kyuu","juu") else "Basics", f, m, p, ex, jk, romaji=ro) for a,f,m,p,ro,ex,jk in ja_basics]

JP_SRC_GUIDE = "Archdiocese of Tokyo, 祈りのガイド (Prayer Guide): https://tokyo.catholic.jp/religious-life/prayer-guide/"
JP_SRC_MASS = "Catholic Bishops' Conference of Japan, Roman Missal 2022, Order of Mass: https://www.cbcj.catholic.jp/wp-content/uploads/2021/10/mass2022wLM3.pdf"
ja_prayers = [
 card("ja-sign-cross","Sign of the Cross (十字架のしるし)","父と子と聖霊のみ名によって。アーメン。","In the name of the Father, and of the Son, and of the Holy Spirit. Amen.","Chichi to Ko to Seirei no mi-na ni yotte. Āmen.","Said at the start of Mass while making the Sign of the Cross.",romaji="Chichi to Ko to Seirei no mi-na ni yotte. Āmen.",source=JP_SRC_MASS),
 card("ja-sign-cross-1","Sign of the Cross (十字架のしるし)","父と子と","of the Father and of the Son","Chichi to Ko to","",romaji="Chichi to Ko to"),
 card("ja-sign-cross-2","Sign of the Cross (十字架のしるし)","聖霊のみ名によって。","in the name of the Holy Spirit.","Seirei no mi-na ni yotte.","",romaji="Seirei no mi-na ni yotte."),
 card("ja-sign-cross-3","Sign of the Cross (十字架のしるし)","アーメン。","Amen.","Āmen.","",romaji="Āmen."),
 card("ja-our-father","Our Father (主の祈り)","天におられるわたしたちの父よ、み名が聖とされますように。み国が来ますように。みこころが天に行われるとおり地にも行われますように。わたしたちの日ごとの糧を今日もお与えください。わたしたちの罪をおゆるしください。わたしたちも人をゆるします。わたしたちを誘惑におちいらせず、悪からお救いください。","Our Father, who art in heaven, hallowed be thy name; thy kingdom come; thy will be done on earth as it is in heaven. Give us this day our daily bread; and forgive us our trespasses, as we forgive those who trespass against us; and lead us not into temptation, but deliver us from evil.","Ten ni orareru watashitachi no chichi yo, mi-na ga sei to saremasu yō ni...","The whole prayer.",romaji="Ten ni orareru watashitachi no chichi yo, mi-na ga sei to saremasu yō ni. Mi-kuni ga kimasu yō ni. Mi-kokoro ga ten ni okonawareru tōri chi ni mo okonawaremasu yō ni. Watashitachi no higoto no kate o kyō mo o-atae kudasai. Watashitachi no tsumi o o-yurushi kudasai. Watashitachi mo hito o yurushimasu. Watashitachi o yūwaku ni ochiirasezu, aku kara o-sukui kudasai.",source=JP_SRC_GUIDE),
 card("ja-our-father-1","Our Father (主の祈り)","天におられるわたしたちの父よ、","Our Father, who art in heaven,","Ten ni orareru watashitachi no chichi yo,","",romaji="Ten ni orareru watashitachi no chichi yo,"),
 card("ja-our-father-2","Our Father (主の祈り)","み名が聖とされますように。","hallowed be thy name.","Mi-na ga sei to saremasu yō ni.","",romaji="Mi-na ga sei to saremasu yō ni."),
 card("ja-our-father-3","Our Father (主の祈り)","み国が来ますように。","thy kingdom come.","Mi-kuni ga kimasu yō ni.","",romaji="Mi-kuni ga kimasu yō ni."),
 card("ja-our-father-4","Our Father (主の祈り)","みこころが天に行われるとおり地にも行われますように。","thy will be done on earth as it is in heaven.","Mi-kokoro ga ten ni okonawareru tōri chi ni mo okonawaremasu yō ni.","",romaji="Mi-kokoro ga ten ni okonawareru tōri chi ni mo okonawaremasu yō ni."),
 card("ja-our-father-5","Our Father (主の祈り)","わたしたちの日ごとの糧を今日もお与えください。","Give us this day our daily bread.","Watashitachi no higoto no kate o kyō mo o-atae kudasai.","",romaji="Watashitachi no higoto no kate o kyō mo o-atae kudasai."),
 card("ja-our-father-6","Our Father (主の祈り)","わたしたちの罪をおゆるしください。わたしたちも人をゆるします。","and forgive us our trespasses, as we forgive those who trespass against us.","Watashitachi no tsumi o o-yurushi kudasai. Watashitachi mo hito o yurushimasu.","",romaji="Watashitachi no tsumi o o-yurushi kudasai. Watashitachi mo hito o yurushimasu."),
 card("ja-our-father-7","Our Father (主の祈り)","わたしたちを誘惑におちいらせず、悪からお救いください。","and lead us not into temptation, but deliver us from evil.","Watashitachi o yūwaku ni ochiirasezu, aku kara o-sukui kudasai.","",romaji="Watashitachi o yūwaku ni ochiirasezu, aku kara o-sukui kudasai."),
 card("ja-hail-mary","Hail Mary (アヴェ・マリアの祈り)","アヴェ、マリア、恵みに満ちた方、主はあなたとともにおられます。あなたは女のうちで祝福され、ご胎内の御子イエスも祝福されています。神の母聖マリア、わたしたち罪びとのために、今も、死を迎える時も、お祈りください。アーメン。","Hail Mary, full of grace, the Lord is with thee. Blessed art thou among women, and blessed is the fruit of thy womb, Jesus. Holy Mary, Mother of God, pray for us sinners, now and at the hour of our death. Amen.","Ave, Maria, megumi ni michita kata, Shu wa anata to tomo ni oraremasu...","The whole prayer.",romaji="Ave, Maria, megumi ni michita kata, Shu wa anata to tomo ni oraremasu. Anata wa onna no uchi de shukufuku sare, go-tainai no on-ko Iesu mo shukufuku sarete imasu. Kami no haha Sei Maria, watashitachi tsumibito no tame ni, ima mo, shi o mukaeru toki mo, o-inori kudasai. Āmen.",source=JP_SRC_GUIDE),
 card("ja-hail-mary-1","Hail Mary (アヴェ・マリアの祈り)","アヴェ、マリア、恵みに満ちた方、","Hail Mary, full of grace,","Ave, Maria, megumi ni michita kata,","",romaji="Ave, Maria, megumi ni michita kata,"),
 card("ja-hail-mary-2","Hail Mary (アヴェ・マリアの祈り)","主はあなたとともにおられます。","the Lord is with thee.","Shu wa anata to tomo ni oraremasu.","",romaji="Shu wa anata to tomo ni oraremasu."),
 card("ja-hail-mary-3","Hail Mary (アヴェ・マリアの祈り)","あなたは女のうちで祝福され、","Blessed art thou among women,","Anata wa onna no uchi de shukufuku sare,","",romaji="Anata wa onna no uchi de shukufuku sare,"),
 card("ja-hail-mary-4","Hail Mary (アヴェ・マリアの祈り)","ご胎内の御子イエスも祝福されています。","and blessed is the fruit of thy womb, Jesus.","Go-tainai no on-ko Iesu mo shukufuku sarete imasu.","",romaji="Go-tainai no on-ko Iesu mo shukufuku sarete imasu."),
 card("ja-hail-mary-5","Hail Mary (アヴェ・マリアの祈り)","神の母聖マリア、","Holy Mary, Mother of God,","Kami no haha Sei Maria,","",romaji="Kami no haha Sei Maria,"),
 card("ja-hail-mary-6","Hail Mary (アヴェ・マリアの祈り)","わたしたち罪びとのために、","pray for us sinners,","Watashitachi tsumibito no tame ni,","",romaji="Watashitachi tsumibito no tame ni,"),
 card("ja-hail-mary-7","Hail Mary (アヴェ・マリアの祈り)","今も、死を迎える時も、お祈りください。アーメン。","now and at the hour of our death. Amen.","Ima mo, shi o mukaeru toki mo, o-inori kudasai. Āmen.","",romaji="Ima mo, shi o mukaeru toki mo, o-inori kudasai. Āmen."),
 card("ja-glory-be","Glory Be (栄唱)","栄光は父と子と聖霊に。初めのように今もいつも世々に。アーメン。","Glory be to the Father, and to the Son, and to the Holy Spirit. As it was in the beginning, is now, and ever shall be, world without end. Amen.","Eikō wa Chichi to Ko to Seirei ni. Hajime no yō ni ima mo itsu mo yoyo ni. Āmen.","The doxology said at the end of each decade of the Rosary.",romaji="Eikō wa Chichi to Ko to Seirei ni. Hajime no yō ni ima mo itsu mo yoyo ni. Āmen.",source=JP_SRC_GUIDE),
 card("ja-glory-be-1","Glory Be (栄唱)","栄光は父と子と聖霊に。","Glory be to the Father, and to the Son, and to the Holy Spirit.","Eikō wa Chichi to Ko to Seirei ni.","",romaji="Eikō wa Chichi to Ko to Seirei ni."),
 card("ja-glory-be-2","Glory Be (栄唱)","初めのように今もいつも世々に。アーメン。","As it was in the beginning, is now, and ever shall be, world without end. Amen.","Hajime no yō ni ima mo itsu mo yoyo ni. Āmen.","",romaji="Hajime no yō ni ima mo itsu mo yoyo ni. Āmen."),
]

def basics(prefix, rows, groups):
    out=[]
    for a,f,m,p,ex,jk in rows:
        out.append(card(prefix+"-"+a, groups(a), f, m, p, ex, jk))
    return out
FR_NUM={"un","deux","trois","quatre","cinq","six","sept","huit","neuf","dix"}
ES_NUM={"uno","dos","tres","cuatro","cinco","seis","siete","ocho","nueve","diez"}

decks = {
 "french-basics.json": {"id":"french-basics","title":"French Basics · Français","language":"French",
   "description":"Greetings, thank-yous, church words and numbers 1–10. Bonjour, flock! Joan's home turf.",
   "cards": basics("fr", fr_basics, lambda a: "Numbers" if a in FR_NUM else "Basics")},
 "french-prayers.json": {"id":"french-prayers","title":"French Catholic Prayers · Prières","language":"French",
   "description":"The Sign of the Cross, Our Father, Hail Mary and Glory Be in French, whole and line by line.",
   "sources":["Église catholique en France, Notre Père (current translation, in force since Dec 3, 2017): https://eglise.catholique.fr/approfondir-sa-foi/prier/prieres/372214-notre-pere/",
              "Compendium of the Catechism of the Catholic Church, French edition, Appendix (Prières communes): https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_fr.html"],
   "cards": fr_prayers},
 "spanish-basics.json": {"id":"spanish-basics","title":"Spanish Basics · Español","language":"Spanish",
   "description":"Greetings, thank-yous, church words and numbers 1–10. ¡Hola, flock!",
   "cards": basics("es", es_basics, lambda a: "Numbers" if a in ES_NUM else "Basics")},
 "spanish-prayers.json": {"id":"spanish-prayers","title":"Spanish Catholic Prayers · Oraciones","language":"Spanish",
   "description":"The Sign of the Cross, Our Father, Hail Mary and Glory Be in Spanish, whole and line by line.",
   "sources":["Compendium of the Catechism of the Catholic Church, Spanish edition, Appendix (Oraciones comunes): https://www.vatican.va/archive/compendium_ccc/documents/archive_2005_compendium-ccc_sp.html"],
   "cards": es_prayers},
 "japanese-kana.json": {"id":"japanese-kana","title":"Japanese Kana · かな","language":"Japanese",
   "description":"All 46 basic hiragana and 46 basic katakana, each with romaji help under the character. Start here.",
   "cards": ja_kana},
 "japanese-basics.json": {"id":"japanese-basics","title":"Japanese Basics · 日本語","language":"Japanese",
   "description":"Greetings, thank-yous, church words and numbers 1–10, with kana and romaji. Konnichiwa, flock!",
   "cards": ja_basic_cards},
 "japanese-prayers.json": {"id":"japanese-prayers","title":"Japanese Catholic Prayers · 祈り","language":"Japanese",
   "description":"The Sign of the Cross, Our Father, Hail Mary and Glory Be in Japanese, whole and line by line, with romaji help.",
   "sources":[JP_SRC_GUIDE, JP_SRC_MASS],
   "cards": ja_prayers},
}
for fn, d in decks.items():
    ids=[c["id"] for c in d["cards"]]
    assert len(ids)==len(set(ids)), fn
    with open(os.path.join(OUT, fn), "w", encoding="utf-8") as f:
        json.dump(d, f, ensure_ascii=False, indent=1); f.write("\n")
    print(fn, len(d["cards"]), "cards")
