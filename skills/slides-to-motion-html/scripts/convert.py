"""Build an offline presentation from one deck. All coordinates are page percentages."""
from pathlib import Path
from tempfile import TemporaryDirectory
from io import BytesIO
from collections import Counter
from base64 import b64encode
from html import escape
import argparse, colorsys, ctypes, hashlib, json, re, unicodedata
try:
    from PIL import Image, ImageChops, ImageStat
    import pypdfium2 as f
    from ingest import ingest
except ModuleNotFoundError as exc:
    raise SystemExit(f"缺少 {exc.name}。请在技能目录运行 python -m pip install -r scripts/requirements.txt") from exc
from reflow import validate_layout

ROOT = Path(__file__).resolve().parents[1]
def digest(data):
    return hashlib.sha256(data).hexdigest()
def encode(data, kind='png'):
    return 'data:image/'+kind+';base64,'+b64encode(data).decode()
def png(im):
    b=BytesIO()
    im.save(b,format='PNG',compress_level=3)
    return encode(b.getvalue())
def normalize(t):
    return ''.join(unicodedata.normalize('NFKC',t).split()).replace('\u00ad','')
def rgb(c):
    return '#%02x%02x%02x'%tuple(round(v) for v in c[:3])
def lum(c):
    def lin(x):
        return x/3294.6 if x<=10.314 else ((x/255+.055)/1.055)**2.4
    return sum(lin(x)*w for x,w in zip(c,(.2126,.7152,.0722)))
def accent(hue,dark):
    return rgb([v*255 for v in colorsys.hls_to_rgb(hue,.72 if dark else .35,.78)])
def palette(im):
    sm=im.resize((160,90))
    bins=Counter()
    for c in (sm.get_flattened_data() if hasattr(sm,"get_flattened_data") else sm.getdata()):
        h,s,v=colorsys.rgb_to_hsv(*(u/255 for u in c))
        if s>.23 and v>.24:
            bins[round(h*36)%36]+=s*s*v
    hue=bins.most_common(1)[0][0]/36 if bins else .59
    dark=ImageStat.Stat(sm.convert('L')).mean[0]<135
    return hue,dark
def layout(im):
    # Prefer wide quiet gutters; fall back to a single soft wipe on continuous imagery.
    sm=im.resize((180,108)).convert('L')
    best=(0,'wash',[])
    for axis,img in [('rows',sm),('columns',sm.transpose(Image.Transpose.TRANSPOSE))]:
        w,h=img.size
        quiet=[]
        for i in range(h):
            line=img.crop((1,i,w-1,i+1))
            quiet.append(ImageStat.Stat(line).stddev[0]<6)
        cuts=[]
        i=0
        while i<h:
            j=i
            while j<h and quiet[j]: j+=1
            pos=round((i+j)*50/h,2)
            if j-i>=2 and 10<pos<90 and pos-(cuts or [0])[-1]>13: cuts.append(pos)
            i=j+1
        if len(cuts)>best[0]: best=(len(cuts),axis,cuts)
    return best[1:]
def check(plan,count):
    if not isinstance(plan,dict): raise ValueError('计划须为 JSON 对象')
    for key,opts in plan.items():
        if key not in map(str,range(1,count+1)): raise ValueError('页码越界 '+key)
        invalid=ValueError('第 '+key+' 页的计划无效，查看 references/motion.md')
        if not isinstance(opts,dict) or set(opts)-{'effect','cuts','regions','paths','accent','title','build','layout'}: raise invalid
        eff=opts.get('effect','auto')
        if eff not in ('auto','wash','rows','columns','still','iris'): raise invalid
        if any(type(opts.get(key,False))!=bool for key in ['title','build']): raise invalid
        if not isinstance(opts.get('accent',''),str) or not re.fullmatch('#[a-fA-F0-9]{6}',opts.get('accent','#000000')): raise invalid
        def nums(row,n):
            return isinstance(row,list) and len(row)==n and all(type(v) in (float,int) and 0<=v<=100 for v in row)
        if any(not isinstance(opts.get(k,[]),list) for k in ('cuts','regions','paths')): raise invalid
        cuts=opts.get('cuts',[])
        if not nums(cuts,len(cuts)) or len(cuts)>8 or (cuts and (eff not in ('rows','columns') or not 0<min(cuts)<=max(cuts)<100 or cuts!=sorted(set(cuts)))): raise invalid
        for row in opts.get('regions',[]):
            if not nums(row,4) or min(row[2:])<1 or row[0]+row[2]>100.001 or row[1]+row[3]>100.001: raise invalid
        for path in opts.get('paths',[]):
            if not isinstance(path,list) or not 2<=len(path)<=80 or not all(nums(pt,2) for pt in path): raise invalid
def headline(page,tp,raw,scale,hue,meta):
    if page.get_rotation() or not hasattr(f.raw,'FPDFPageObj_SetIsActive'): return
    W,H=raw.size
    words=sorted([o for o in page.get_objects(textpage=tp) if o.type==1 and o.level==0],
                 key=lambda o:-o.get_font_size())
    for obj in words[:3]:
        label=obj.extract().strip()
        x,y,r,b=obj.get_bounds()
        if not 4<=len(label)<=95 or b-y<page.get_height()*.034 or b<page.get_height()*.54: continue
        if not re.fullmatch(r"[\w .,，。:：、！？?!'’“”‘’()（）/&+\-–—·%《》]+",label): continue
        if not any(c.isalpha() for c in label) or any(unicodedata.bidirectional(c) in ('R','AL') for c in label):continue
        if meta['texts'] and not any(normalize(label)==normalize(s) for s in meta['texts']):continue
        mx=obj.get_matrix()
        if abs(mx.b)+abs(mx.c)>.001 or mx.a<=0 or mx.d<=0: continue
        vals=[ctypes.c_uint() for _ in range(4)]
        if not f.raw.FPDFPageObj_GetFillColor(obj,*[ctypes.byref(v) for v in vals]) or vals[3].value!=255:continue
        if not f.raw.FPDFPageObj_SetIsActive(obj,False):continue
        try: clean=page.render(scale=scale).to_pil().convert('RGB')
        finally: f.raw.FPDFPageObj_SetIsActive(obj,True)
        box=ImageChops.difference(raw,clean).getbbox()
        if not box: continue
        a,t,c,d=box
        if not (a>0 and t>0 and c<W and d<H and c-a>.11*W and d-t>.03*H and abs(c-a-(r-x)*scale)<.03*W and abs(d-t-(b-y)*scale)<.02*H):continue
        patch=clean.crop(box)
        stats=ImageStat.Stat(patch)
        if max(stats.stddev)>26:continue
        color=[v.value for v in vals[:3]]
        bg=lum(stats.mean)
        contrast=lambda z:(max(bg,z)+.05)/(min(bg,z)+.05)
        if contrast(lum(color))<3:continue
        end=accent(hue,bg<.28)
        if contrast(lum(bytes.fromhex(end[1:])))<3.6:end=rgb(color)
        return dict(label=label,box=[a,t,c-a,d-t],patch=png(patch),ink=rgb(color),end=end)
def pdflinks(src,warnings):
    from pypdf import PdfReader
    links={}
    try:
        for i,p in enumerate(PdfReader(src).pages,1):
            for a in p.get('/Annots',[]):
                an=a.get_object()
                uri=an.get('/A',{}).get('/URI')
                if uri: links.setdefault(i,[]).append(str(uri))
                elif an.get('/Subtype')!='/Link': warnings.append(f'P{i} 有 PDF 批注或表单，请对照源文件。')
                else: warnings.append(f'P{i} 有 PDF 内部跳转或动作，需核对。')
    except Exception: warnings.append('无法完整读取 PDF 批注和链接。')
    return links
def build(args):
    src=args.source.resolve()
    out=(args.output or src.with_suffix('.motion.html')).resolve()
    audit=(args.audit or out.with_suffix('.audit.json')).resolve()
    if out.suffix.lower()!='.html' or audit.suffix.lower()!='.json' or (args.plan and args.plan.resolve()==audit):
        raise ValueError('HTML、审计和计划路径须独立且扩展名正确')
    for p in (out,audit):
        if p.exists() and not args.force:raise FileExistsError(str(p)+' 已存在，请选新路径或确认后加 --force')
        p.parent.mkdir(parents=True,exist_ok=True)
    if args.inspect:
        args.inspect.mkdir(exist_ok=True,parents=True)
        if any(args.inspect.iterdir()): raise ValueError('--inspect 需要空目录，避免混入上次的页图')
    plan=json.loads(args.plan.read_text('utf-8')) if args.plan else {}
    slides=[]
    records=[]
    with TemporaryDirectory() as tmp:
        pdf,meta,warnings=ingest(src,Path(tmp))
        check(plan,len(meta))
        ispdf=src.suffix.lower()=='.pdf'
        links=pdflinks(src,warnings) if ispdf else {}
        if not ispdf:warnings.append('PPTX 由 LibreOffice 排版。检查替代字体、换行和复杂图形。隐藏页仍保存在文件内。')
        with f.PdfDocument(str(pdf)) as doc:
            for i,m in enumerate(meta,1):
                opts=plan.get(str(i),{})
                page=doc[i-1]
                tp=page.get_textpage()
                text=tp.get_text_range() if tp.count_chars() else ''
                texts=m['texts'] or (text.splitlines(keepends=True) if text.strip() else [])
                missing=Counter(normalize(''.join(m['texts'])))-Counter(normalize(text))
                if missing:warnings.append(f'P{i} 源文字与排版文字存在差异，核对 {sum(missing.values())} 个字符。')
                scale=args.width/max(page.get_size())
                if m['image']:
                    path=Path(m['image'])
                    with Image.open(path) as pic:
                        im=pic.convert('RGB')
                        data=encode(path.read_bytes(),pic.format.lower())
                else:
                    im=page.render(scale=scale).to_pil().convert('RGB')
                    data=png(im)
                hue,dark=palette(im)
                title=None
                if 'layout' in opts:
                    validate_layout(opts['layout'],len(texts),i)
                if 'layout' not in opts and not m['image'] and not missing and opts.get('title',True) and text.strip():
                    try: title=headline(page,tp,im,scale,hue,m)
                    except Exception as ex:warnings.append(f'P{i} 保留原字形。{type(ex).__name__}')
                eff,cuts=layout(im)
                if opts.get('effect','auto')!='auto':
                    eff=opts['effect']
                    cuts=opts.get('cuts',[33.33,66.67] if eff in ('rows','columns') else [])
                elif i==1:eff,cuts='iris',[]
                regions=opts.get('regions',[])
                if 'layout' in opts:
                    cuts=[]
                    if not regions: regions=[b['box'] for b in opts['layout']['blocks']]
                if not regions and cuts:
                    for x,y in zip([0]+cuts,cuts+[100]):
                        regions.append([x,0,y-x,100] if eff=='columns' else [0,x,100,y-x])
                slide=dict(n=i,w=im.width,h=im.height,src=data,dark=dark,accent=opts.get('accent',accent(hue,dark)),
                           title=title,build=opts.get('build',False),fx=eff,cuts=cuts,regions=regions,paths=opts.get('paths',[]),
                           layout=opts.get('layout'),line_text=not bool(m['texts']),text=texts,notes='' if args.omit_notes else m['notes'],hidden=m['hidden'],links=m['links'] or links.get(i,[]))
                slides.append(slide)
                records.append(dict(page=i,render_width=args.width,pixels=list(im.size),original_image=bool(m['image']),hidden=m['hidden'],
                    chars=len(''.join(texts)),note_chars=len(slide['notes']),reflow='layout' in opts,links=len(slide['links']),unmatched_chars=sum(missing.values()),
                    title=title['label'] if title else None,effect=eff,regions=len(regions),paths=len(slide['paths']),
                    text_sha256=digest(json.dumps(texts,ensure_ascii=False).encode()),raster_sha256=digest(im.tobytes())))
                if args.inspect:
                    im.thumbnail((960,720))
                    im.save(args.inspect/f'p{i:03}.png')
                tp.close()
                page.close()
    if args.inspect:
        paragraphs={s['n']:dict(enumerate(s['text'],1)) for s in slides}
        (args.inspect/'paragraphs.json').write_text(json.dumps(paragraphs,ensure_ascii=False,indent=2),'utf-8')
    payload=json.dumps(slides,ensure_ascii=False,separators=(',',':')).replace('<',r'\u003c').replace('>',r'\u003e').replace('&',r'\u0026')
    template=(ROOT/'assets/player.html').read_text('utf-8')
    content=template.replace('@@TITLE@@',escape(src.stem).replace('@','&#64;')).replace('@@SLIDES@@',payload,1)
    out.write_text(content,'utf-8')
    audit.write_text(json.dumps(dict(input_sha256=digest(src.read_bytes()),output_sha256=digest(out.read_bytes()),
        omit_notes=args.omit_notes,pages=len(records),warnings=warnings,slides=records),ensure_ascii=False,indent=2),'utf-8')
    print(f'{out}   {len(records)} 页，{len(warnings)} 条核对提示   {audit}')
if __name__=='__main__':
    cli=argparse.ArgumentParser(description=__doc__)
    cli.add_argument('source',type=Path)
    cli.add_argument('-o','--output',type=Path)
    cli.add_argument('--audit',type=Path)
    cli.add_argument('--inspect',type=Path)
    cli.add_argument('--plan',type=Path)
    cli.add_argument('--width',type=int,choices=range(960,4097),metavar='960..4096',default=1920)
    cli.add_argument('--force',action='store_true')
    cli.add_argument('--omit-notes',action='store_true',help='不将演讲备注放入 HTML，隐藏页仍保留')
    try:
        build(cli.parse_args())
    except (OSError,ValueError,RuntimeError) as error:
        cli.error(str(error))
