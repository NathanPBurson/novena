import sys,json,urllib.request,urllib.parse
def api(**p):
    p['format']='json';u='https://commons.wikimedia.org/w/api.php?'+urllib.parse.urlencode(p)
    return json.load(urllib.request.urlopen(urllib.request.Request(u,headers={'User-Agent':'PioNovenaArt/1.0 (nathan site)'})))
if __name__=="__main__":
    for q in sys.argv[1:]:
        r=api(action='query',list='search',srsearch=q,srnamespace=6,srlimit=6)
        print('##',q)
        for s in r['query']['search']:print('  ',s['title'])
