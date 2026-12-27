# Transforma prototipul Prismo Match (artifact) in versiunea de aplicatie Android.
# Folosire: python3 tools/make_app.py tools/prototip.html www/index.html
import sys
src,dst=sys.argv[1],sys.argv[2]
s=open(src,encoding='utf-8').read()
def rep(a,b,cnt=1):
    global s
    assert a in s,'LIPSESTE: '+a[:90]
    s=s.replace(a,b,cnt)
# 1. antetul paginii: fara zoom, ecran complet
i=s.find('</head><body>')
if s.startswith('<!doctype html><html><head>') and 0<i<3000:
    s=s[i+len('</head><body>'):]
s=('<!doctype html>\n<html lang="en">\n<head>\n<meta charset="utf-8">\n'
   '<meta name="viewport" content="width=device-width, initial-scale=1, maximum-scale=1, user-scalable=no, viewport-fit=cover">\n'
   '<style>html,body{margin:0;padding:0;overscroll-behavior:none;-webkit-tap-highlight-color:transparent;-webkit-user-select:none;user-select:none}</style>\n')+s
# 2. fara butonul de test
rep('id="sJump" style="','id="sJump" hidden style="')
rep('id="sReset" style="','id="sReset" hidden style="')
# 3. textele pentru cumparaturi (le activam dupa perioada de test)
rep("toast('Purchases will work in the Google Play version')","toast('Purchases are coming soon!')")
rep("<small>Purchases will work in the Google Play version.</small>","<small>Purchases are coming soon!</small>")
# 4. legatura cu aplicatia nativa (reclame, butonul Inapoi, sunet in fundal)
bridge=open(__file__.rsplit('/',1)[0]+'/native.js',encoding='utf-8').read()
j=s.rfind('</body>')
s=(s[:j]+'<script>\n'+bridge+'\n</script>\n'+s[j:]) if j>0 else s+'\n<script>\n'+bridge+'\n</script>\n</body></html>\n'
open(dst,'w',encoding='utf-8').write(s)
print('ok',len(s))
