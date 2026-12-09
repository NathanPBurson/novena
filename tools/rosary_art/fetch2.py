import json,re,sys,os,urllib.request,time
from cs import api
T={
'veronese_cana':"File:Les Noces de Cana - Paolo Veronese - Musée du Louvre Peintures INV 142 ; MR 384.jpg",
'verrocchio_baptism':"File:The Baptism of Christ (Verrocchio & Leonardo).jpg",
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
