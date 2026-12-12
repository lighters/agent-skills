"""Independently reread source, HTML and audit. Does not replace visual QA."""
from pathlib import Path
from tempfile import TemporaryDirectory
from base64 import b64decode
from io import BytesIO
from PIL import Image
import argparse,json
from reflow import validate_layout
from convert import ingest,digest,normalize,pdflinks,f

def require(test,msg):
    if not test:raise ValueError(msg)
def verify(src,out,audit):
    report=json.loads(audit.read_text('utf-8'))
    require(digest(src.read_bytes())==report['input_sha256'],'源稿哈希不匹配')
    require(digest(out.read_bytes())==report['output_sha256'],'HTML 哈希不匹配')
    html=out.read_text('utf-8')
    pages=json.loads(html.split('<script id="slides" type="application/json">',1)[1].split('</script>',1)[0])
    del html
    with TemporaryDirectory() as tmp:
        pdf,meta,_=ingest(src,Path(tmp))
        require(len(meta)==len(pages)==len(report['slides'])==report['pages'],'页数有差异')
        links=pdflinks(src,[]) if src.suffix.lower()=='.pdf' else {}
        with f.PdfDocument(str(pdf)) as doc:
            for i,(m,p,r) in enumerate(zip(meta,pages,report['slides']),1):
                def check(ok,subject):require(ok,f'P{i} {subject}不匹配')
                check(i==r['page']==p['n'],'顺序')
                check(p['hidden']==m['hidden'],'隐藏状态')
                check(p['notes']==('' if report.get('omit_notes') else m['notes']),'备注')
                if p.get('layout') is not None: validate_layout(p['layout'],len(p['text']),i)
                check(p['links']==(m['links'] or links.get(i,[])),'链接')
                page=doc[i-1]
                tp=page.get_textpage()
                text=tp.get_text_range() if tp.count_chars() else ''
                check((m['texts'] or (text.splitlines(keepends=True) if text.strip() else []))==p['text'],'文字清单')
                if p['title']:check(normalize(p['title']['label']) in normalize(''.join(p['text'])),'标题')
                buf=b64decode(p['src'].split(',',1)[1],validate=True)
                if m['image']:check(buf==Path(m['image']).read_bytes(),'原始图像字节')
                with Image.open(BytesIO(buf)) as im:
                    check(list(im.size)==r['pixels']==[p['w'],p['h']],'画幅')
                    check(digest(im.convert('RGB').tobytes())==r['raster_sha256'],'底图哈希')
                    if not m['image']:
                        scale=r.get('render_width',max(im.size))/max(page.get_size())
                        check(digest(page.render(scale=scale).to_pil().convert('RGB').tobytes())==r['raster_sha256'],'源稿渲染图')
                tp.close()
                page.close()
    print(f'{len(pages)} 页校验通过，{sum(bool(m["image"]) for m in meta)} 页原图字节一致，{sum(bool(p["notes"]) for p in pages)} 页含备注。')
    for w in report['warnings']:print(w)
if __name__=='__main__':
    a=argparse.ArgumentParser()
    a.add_argument('source',type=Path)
    a.add_argument('html',type=Path)
    a.add_argument('--audit',type=Path)
    x=a.parse_args()
    verify(x.source,x.html,x.audit or x.html.with_suffix('.audit.json'))
