"""Convierte articulos/*.md y los textos actuales de Auren en bloques de WordPress -> auren-blog/contenido/datos.json
Uso: python3 build.py [carpeta con u1528.html … u1535.html]"""
import json,re,html,sys,glob,os
from existentes import *
B=os.path.dirname(os.path.abspath(__file__));SRC=sys.argv[1] if len(sys.argv)>1 else B+'/originales'
M=json.load(open(B+'/media.json')) if os.path.exists(B+'/media.json') else {}
esc=lambda s:html.escape(s,quote=False)
def inl(s):
    s=esc(s)
    def a(m):
        t,u=m[1],m[2]
        if u.startswith('/'): return f'<a href="https://www.aurenfx.com{u}">{t}</a>'
        return f'<a href="{u}" target="_blank" rel="noopener">{t}</a>'
    s=re.sub(r'\[([^\]]+)\]\(([^)]+)\)',a,s);s=re.sub(r'\*\*(.+?)\*\*',r'<strong>\1</strong>',s);return re.sub(r'(?<![\w*])\*([^*]+)\*(?!\w)',r'<em>\1</em>',s)
def blk(n,h,a=None): return f'<!-- wp:{n}{" "+json.dumps(a,ensure_ascii=False,separators=(",",":")) if a else ""} -->\n{h}\n<!-- /wp:{n} -->'
P=lambda s:blk('paragraph',f'<p>{inl(s)}</p>')
H=lambda s,l=2:blk('heading',f'<h{l} class="wp-block-heading">{inl(s)}</h{l}>',{'level':3} if l==3 else None)
def L(items,num=False):
    t='ol' if num else 'ul';li='\n\n'.join(blk('list-item',f'<li>{inl(i)}</li>') for i in items)
    return blk('list',f'<{t} class="wp-block-list">{li}</{t}>',{'ordered':True} if num else None)
def clave(items): return blk('group','<div class="wp-block-group ab-clave">'+blk('paragraph','<p class="ab-clave__titulo">En corto</p>',{'className':'ab-clave__titulo'})+'\n\n'+L(items)+'</div>',{'className':'ab-clave','layout':{'type':'default'}})
nota=lambda s:blk('group','<div class="wp-block-group ab-nota">'+P(s)+'</div>',{'className':'ab-nota','layout':{'type':'default'}})
def tabla(rows):
    c=lambda r,t:'<tr>'+''.join(f'<{t}>{inl(x)}</{t}>' for x in r)+'</tr>'
    return blk('table','<figure class="wp-block-table ab-tabla"><table class="has-fixed-layout"><thead>'+c(rows[0],'th')+'</thead><tbody>'+''.join(c(r,'td') for r in rows[1:])+'</tbody></table></figure>',{'className':'ab-tabla'})
def img(n,alt,cap):
    m=M.get(n+'.webp',{'id':0,'url':n+'.webp'})
    return blk('image',f'<figure class="wp-block-image size-full"><img src="{m["url"]}" alt="{html.escape(alt)}" class="wp-image-{m["id"]}" width="1440" height="810"/><figcaption class="wp-element-caption">{inl(cap)}</figcaption></figure>',{'id':m['id'],'width':'1440px','height':'810px','sizeSlug':'full','linkDestination':'none'} if 0 else {'id':m['id'],'sizeSlug':'full','linkDestination':'none'}).replace(' width="1440" height="810"','')
def faq(qs,slug):
    q=[{'id':f'faq-{i+1}','title':a,'content':b,'visible':True} for i,(a,b) in enumerate(qs)]
    j=json.dumps({'questions':q},ensure_ascii=False).replace('--','\\u002d\\u002d').replace('<','\\u003c').replace('>','\\u003e')
    it=''.join(f'<div class="rank-math-faq-item"><h3 class="rank-math-question">{esc(x["title"])}</h3><div class="rank-math-answer">{esc(x["content"])}</div></div>' for x in q)
    return f'<!-- wp:rank-math/faq-block {j} -->\n<div class="wp-block-rank-math-faq-block">{it}</div>\n<!-- /wp:rank-math/faq-block -->'
def md(t,slug):
    head,body=t.split('\n---\n',1) if '\n---\n' in t else t.split('---\n',1)
    d=dict(l.split(': ',1) for l in head.strip().split('\n'));out=[];qs=[];ls=body.strip().split('\n');i=0
    while i<len(ls):
        l=ls[i].strip();i+=1
        if not l: continue
        if l=='!clave':
            it=[]
            while ls[i].strip()!='!fin': it.append(ls[i].strip()[2:]);i+=1
            i+=1;out.append(clave(it))
        elif l.startswith('!img '): n,a,c=[x.strip() for x in l[5:].split('|')];out.append(img(n,a,c))
        elif l=='!calc': out.append('<!-- wp:shortcode -->\n[auren_interes_compuesto]\n<!-- /wp:shortcode -->')
        elif l.startswith('!nota '): out.append(nota(l[6:]))
        elif l.startswith('### '): out.append(H(l[4:],3))
        elif l.startswith('## '): out.append(H(l[3:]))
        elif l.startswith('?? '): qs.append((l[3:],ls[i].strip()));i+=1
        elif l.startswith('|'):
            r=[l]
            while i<len(ls) and ls[i].startswith('|'): r.append(ls[i]);i+=1
            out.append(tabla([[c.strip() for c in x.strip().strip('|').split('|')] for x in r]))
        elif re.match(r'- |\d+\. ',l):
            num=not l.startswith('- ');it=[re.sub(r'^(- |\d+\. )','',l)]
            while i<len(ls) and re.match(r'- |\d+\. ',ls[i]): it.append(re.sub(r'^(- |\d+\. )','',ls[i]));i+=1
            out.append(L(it,num))
        else: out.append(P(l))
    out.append(faq(qs,slug));return d,'\n\n'.join(out)
NUEVO={'blog/trading-manual-vs-copy-trading':'trading-manual-vs-copy-trading','blog/que-es-el-copy-trading':'que-es-el-copy-trading','blog-que-es-el-copy-trading':'que-es-el-copy-trading','blog/cuanto-dinero-necesito-para-copy-trading':'cuanto-dinero-necesito-para-copy-trading','blog/cuanto-se-puede-ganar-con-copy-trading':'cuanto-se-puede-ganar-con-copy-trading','blog/que-es-auren-fx':'que-es-auren-fx','blog/vantage-es-seguro-en-mexico':'vantage-es-seguro-en-mexico','blog/retirar-dinero-de-vantage':'retirar-dinero-de-vantage'}
def viejo(i,e):
    t=open(f'{SRC}/u{i}.html').read().strip()
    for a,b in MODELO.get(i,[]):
        assert a in t,(i,a); t=t.replace(a,b)
    t=re.sub(r'<!-- wp:spacer.*?<!-- /wp:spacer -->\s*','',t,flags=re.S)
    t=re.sub(r'(<h[23][^>]*>)<strong>(.*?)</strong>(</h[23]>)',r'\1\2\3',t,flags=re.S)
    def sub(m):  # párrafo en negritas usado como subtítulo -> subtítulo real
        x=re.sub('<[^>]+>','',m[1]).strip();return m[0] if x.endswith('.') else H(html.unescape(x))
    t=re.sub(r'<!-- wp:paragraph -->\s*<p><strong>([^<]*)</strong></p>\s*<!-- /wp:paragraph -->',sub,t)
    for a,b in NUEVO.items(): t=re.sub(r'https://(www\.)?aurenfx\.com/'+re.escape(a)+'/',f'https://www.aurenfx.com/{b}/',t)
    t=re.sub(r'https://(www\.)?aurenfx\.com/registro-vantage/','https://www.aurenfx.com/register/',t).replace('>Registrarme en Vantage con Auren<','>Crear mi cuenta en Auren<')
    t=re.sub(r'(<a href="https://www\.aurenfx\.com/[^"]*")[^>]*>',r'\1>',t)
    it=iter(e['alt']);t=re.sub(r'(<img[^>]*?alt=")[^"]*(")',lambda m:m[1]+html.escape(next(it))+m[2],t)
    bl=re.findall(r'<!-- wp:([\w/-]+)[^\n]*-->.*?<!-- /wp:\1 -->',t,re.S)
    k=[m.end() for m in re.finditer(r'<!-- /wp:paragraph -->',t)][1 if i!=1535 else 1]
    t=t[:k]+'\n\n'+clave(e['clave'])+t[k:]
    cta=t.rfind('<!-- wp:paragraph -->')
    medio=(P(e['extra'])+'\n\n' if e.get('extra') else '')
    t=t[:cta]+medio+t[cta:]
    return t+'\n\n'+H('Preguntas frecuentes')+'\n\n'+faq(e['faq'],e['slug'])
arts=[]
for f in sorted(glob.glob(B+'/articulos/*.md')):
    slug=os.path.basename(f)[:-3];d,c=md(open(f).read(),slug)
    arts.append(dict(id=int(d.get('id',0)),slug=d.get('slug',slug),titulo=d['titulo'],contenido=c,extracto=d['extracto'],cat=d['cat'],tags=d['tags'].split(','),seo=d['seo'],desc=d['desc'],clave=d['clave'],img=M.get('portada-'+slug+'.webp',{}).get('id',0),alt=d['alt']))
for i,e in EXISTENTES.items():
    arts.append(dict(id=i,slug=e['slug'],contenido=viejo(i,e),extracto=e['extracto'],cat=e['cat'],tags=e['tags'].split(','),seo=e['seo'],desc=e['desc']))
cats=[dict(slug=a,id=b,nombre=c,desc=d,seo=e,seodesc=f) for a,b,c,d,e,f in CATEGORIAS]
S={a['slug'] for a in arts};bad=[]
for a in arts:
    for u in re.findall(r'href="https://www\.aurenfx\.com/([^"]*?)/?"',a['contenido']):
        if u not in S|{'register'}: bad.append((a['slug'],u))
    n=a.get('seo','');k=len(re.sub('<[^>]+>',' ',re.sub('<!--.*?-->','',a['contenido'],flags=re.S)).split())
    ln=len(re.findall(r'href="https://www\.aurenfx\.com/(?!register)',a['contenido']))
    print(f"{a['slug'][:46]:47}{k:5} pal  seo {len(n)} desc {len(a['desc'])} enlaces {ln}",'<<' if len(n)>60 or len(a['desc'])>160 else '')
print('ENLACES ROTOS',bad)
os.makedirs(B+'/../../wordpress/auren-blog/contenido',exist_ok=True)
json.dump(dict(categorias=cats,articulos=arts,ruta=RUTA),open(B+'/../../wordpress/auren-blog/contenido/datos.json','w'),ensure_ascii=False,indent=1)
