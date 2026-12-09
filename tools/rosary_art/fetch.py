import json,re,sys,os,urllib.request,time
from cs import api
T={
'bloch_geth':"File:'Christ in Gethsemane' by Carl Heinrich Bloch, 1880.jpg",
'tissot_agony':"File:Brooklyn Museum - The Grotto of the Agony (La Grotte de l'agonie) - James Tissot.jpg",
'gossaert':"File:Jan Gossaert - Christ on the Mount of Olives (Gemäldegalerie, Berlin).jpg",
'bloch_resur':"File:Carl Heinrich Bloch - The Resurrection.jpg",
'icon_resur':"File:Icon of Resurrection (19th c., Russia, private coll.).jpg",
'rubens_resur':"File:Peter Paul Rubens - The Resurrection of Christ - WGA20209.jpg",
'raphael_transf':"File:Transfiguration Raphael.jpg",
'theophanes_transf':"File:1400-10 Theophanes the Greek Transfiguration anagoria.JPG",
'dore_transf':"File:Gustave Dore - The Transfiguration.jpg",
'veronese_cana':"File:Paolo Veronese - Wedding Feast at Cana - Google Art Project.jpg",
'velazquez_cross':"File:Diego Velázquez - Christ on the Cross - WGA24389.jpg",
'dore_cross':"File:Gustave Doré - Crucifixion of Jesus.jpg",
'grunewald_cross':"File:Matthias Grünewald - The Crucifixion - WGA10723.jpg",
'giotto_cross':"File:Giotto di Bondone - Crucifixion - WGA09337.jpg",
'angelico_annun':"File:Fra Angelico - The Annunciation - WGA0455.jpg",
'ohrid_annun':"File:Annunciation, Late XIV Century, St Constantine and Helena Church, Ohrid Icon Gallery.jpg",
'dore_annun':"File:Gustave Dore - The Annunciation.jpg",
'leonardo_annun':"File:Leonardo da Vinci - Annunciazione - Google Art Project.jpg",
'titian_annun':"File:Titian - Annunciation - San Rocco.jpg",
'titian_pent':"File:Tiziano Pentecostés.jpg",
'icon_pent':"File:Icon of Pentecost (18th c., Russia. Priv.coll.).jpg",
'dore_ascen':"File:Gusta Dore - The Ascension.jpg",
'rembrandt_ascen':"File:Rembrandt The Ascension 1636 Oil on canvas Alte Pinakothek Munich Germany.jpg",
'honthorst':"File:Gerard van Honthorst - Adoration of the Child - WGA11655.jpg",
'byz_nativity':"File:Byzantine School - The Nativity - RCIN 403381 - Royal Collection.jpg",
'cretan_nativity':"File:Nativity (Cretan school, 15th c.).jpg",
'tissot_nativity':"File:Brooklyn Museum - The Birth of Our Lord Jesus Christ (La nativité de Notre-Seigneur Jésus-Christ) - James Tissot - overall.jpg",
'bloch_crown':"File:Crown of Thorns, Carl Bloch.jpg",
'dore_crown':"File:TheCrownofThornsDore.jpg",
'durer_sorrows':"File:Albrecht Dürer - Christ as the Man of Sorrows - WGA06911.jpg",
'meckenem':"File:Imago pietatis meckenem.jpg",
}
strip=lambda s:re.sub(r'\s+',' ',re.sub('<[^>]+>','',s or '')).strip()
meta=json.load(open('credits.json')) if os.path.exists('credits.json') else {}
for k,t in T.items():
    if k in meta and os.path.exists('src/%s.jpg'%k):continue
    r=api(action='query',titles=t,prop='imageinfo',iiprop='url|extmetadata|size',iiurlwidth=1800)
    p=list(r['query']['pages'].values())[0]
    if 'imageinfo' not in p:print('MISSING',k,t);continue
    ii=p['imageinfo'][0];em=ii['extmetadata'];lic=strip(em.get('LicenseShortName',{}).get('value',''))
    ok=bool(re.search(r'public domain|pd|cc0|cc ?zero',lic,re.I))
    meta[k]=dict(title=t,page='https://commons.wikimedia.org/wiki/'+t.replace(' ','_'),license=lic,pd=ok,artist=strip(em.get('Artist',{}).get('value',''))[:120],name=strip(em.get('ObjectName',{}).get('value',''))[:120],date=strip(em.get('DateTimeOriginal',{}).get('value',''))[:40])
    if not ok:print('NOT PD',k,lic);continue
    u=ii.get('thumburl') or ii['url']
    for a in range(3):
        try:
            d=urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'PioNovenaArt/1.0 (nathan site)'}),timeout=60).read();break
        except Exception as e:print('retry',k,e);time.sleep(4)
    open('src/%s.jpg'%k,'wb').write(d);print('ok',k,lic,len(d)//1024,'KB');time.sleep(1.2)
json.dump(meta,open('credits.json','w'),indent=1,ensure_ascii=False)
