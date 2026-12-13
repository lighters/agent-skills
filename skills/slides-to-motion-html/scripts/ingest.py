"""Read source-order slide metadata and render a private, all-pages PDF."""
from pathlib import Path
from tempfile import mkdtemp
from urllib.parse import unquote
from xml.etree import ElementTree as ET
from xml.sax.saxutils import escape
from zipfile import ZipFile
import os
import posixpath
import shutil
import subprocess

from PIL import Image
import pypdfium2 as pdfium


def _name(node):
    return node.tag.rsplit('}', 1)[-1]


def _rid(node, key='id'):
    return next((v for k, v in node.attrib.items() if k.endswith('}' + key)), '')


def _rels(z, part):
    folder, filename = posixpath.split(part)
    path = posixpath.join(folder, '_rels', filename + '.rels')
    if path not in z.NameToInfo:
        return {}
    result = {}
    for rel in ET.fromstring(z.read(path)):
        target = rel.get('Target')
        if rel.get('TargetMode') != 'External':
            target = posixpath.normpath(posixpath.join('/', folder, unquote(target))).lstrip('/')
        result[rel.get('Id')] = rel.get('Type').split('/')[-1], target
    return result


def _paragraphs(node):
    result = []
    for p in node.iterfind('.//{*}p'):
        s = ''.join((e.text or '') if _name(e) == 't' else '\n' if _name(e) == 'br' else ''
                    for e in p.iter())
        if s.strip():
            result.append(s)
    return result


def _notes(z, path):
    body = []
    for shape in ET.fromstring(z.read(path)).iterfind('.//{*}sp'):
        ph = shape.find('./{*}nvSpPr/{*}nvPr/{*}ph')
        if ph is None or ph.get('type') in ('body', 'obj', None):
            body.extend(_paragraphs(shape))
    return '\n'.join(body)


def _original(z, slide, rels, size, dest):
    """Only use the original bytes of a single opaque, full-bleed rectangle."""
    tree = slide.find('./{*}cSld/{*}spTree')
    if tree is None or size is None:
        return
    shapes = [s for s in tree if _name(s) not in ('nvGrpSpPr', 'grpSpPr')]
    if len(shapes) != 1 or _name(shapes[0]) != 'pic':
        return
    pic = shapes[0]
    if any(_name(n) in ('style', 'ph', 'videoFile', 'audioFile', 'media', 'extLst')
           or n.get('hidden') in ('true', '1') for n in pic.iter()):
        return
    props = pic.find('./{*}spPr')
    fill = pic.find('./{*}blipFill')
    if props is None or fill is None or any(_name(n) not in ('xfrm','prstGeom') for n in props):
        return
    if any(_name(n) not in ('blip','stretch','fillRect','blipFill') for n in fill.iter()):
        return
    rect = fill.find('./{*}stretch/{*}fillRect')
    geom = props.find('./{*}prstGeom')
    blip = fill.find('./{*}blip')
    if (rect is None or rect.attrib or geom is None or geom.get('prst') != 'rect'
            or blip is None or len(blip) or _rid(blip, 'link')):
        return
    kind, path = rels.get(_rid(blip, 'embed'), ('',''))
    xf = props.find('./{*}xfrm')
    if kind != 'image' or path not in z.NameToInfo or xf is None or xf.attrib:
        return
    group = tree.find('./{*}grpSpPr/{*}xfrm')
    if group is not None and (group.attrib or any(v != '0' for n in group for v in n.attrib.values())):
        return
    off, ext = xf.find('./{*}off'), xf.find('./{*}ext')
    if off is None or ext is None:
        return
    data = z.read(path)
    from io import BytesIO
    try:
        with Image.open(BytesIO(data)) as im:
            if (im.format not in ('JPEG','PNG') or im.mode not in ('L','RGB')
                    or 'transparency' in im.info or im.getexif().get(274,1) != 1
                    or getattr(im, 'is_animated', False)):
                return
            # PowerPoint may round a fitted image by up to one source pixel.
            for axis, pixels in zip('xy', im.size):
                pos = int(off.get(axis))
                length = int(size.get('c' + axis))
                span = int(ext.get('c' + axis))
                if length <= 0 or span <= 0 or max(abs(pos), abs(pos+span-length))*pixels > length:
                    return
            path = dest.with_suffix('.jpg' if im.format == 'JPEG' else '.png')
            im.load()
    except (OSError, ValueError, TypeError, Image.DecompressionBombError):
        return
    path.write_bytes(data)
    return str(path)


def _metadata(src, root, warnings):
    with ZipFile(src) as z:
        if any(n.lower().endswith('vbaproject.bin') for n in z.namelist()) or b'macroenabled' in z.read('[Content_Types].xml').lower():
            raise ValueError('检测到宏，请先导出不含宏的 PPTX 或 PDF。')
        for n in z.namelist():
            if n.endswith('.rels'):
                for r in ET.fromstring(z.read(n)):
                    if r.get('TargetMode') == 'External' and not r.get('Type').endswith('/hyperlink'):
                        raise ValueError('含外部引用资源，请先嵌入资源或导出完整 PDF。')
        part = 'ppt/presentation.xml'
        doc = ET.fromstring(z.read(part))
        rels = _rels(z, part)
        paths = [rels[_rid(e)][1] for e in doc.findall('./{*}sldIdLst/{*}sldId')]
        numbers = {p:i for i,p in enumerate(paths, 1)}
        size = doc.find('./{*}sldSz')
        meta = []
        for i, path in enumerate(paths, 1):
            slide = ET.fromstring(z.read(path))
            links = []
            notes = ''
            targets = _rels(z, path)
            for kind, target in targets.values():
                if kind == 'notesSlide':
                    notes = _notes(z, target)
                elif kind == 'hyperlink':
                    links.append(target)
                elif kind == 'slide' and target in numbers:
                    links.append('#page=' + str(numbers[target]))
            tags = {_name(n) for n in slide.iter()}
            labels = [label for label, names in (
                ('图表', {'chart', 'chartEx'}), ('SmartArt', {'relIds'}),
                ('音视频', {'snd','audio','video','audioFile','videoFile','media'}),
                ('嵌入对象', {'oleObj','control'}), ('原动画或转场', {'timing','transition'}),
                ('交互动作', {'hlinkClick','hlinkHover','hlinkMouseOver'})
            ) if tags & names]
            if links:
                labels.append(f'{len(links)} 个链接')
            if labels:
                warnings.append(f'P{i} 含{"、".join(labels)}，仅保证静态呈现，请核对原有交互。')
            hidden = slide.get('show', '1').lower() in ('false','0','off')
            meta.append(dict(texts=_paragraphs(slide), notes=notes, hidden=hidden, links=links,
                             image=_original(z, slide, targets, size, root / f'page-{i}')))
        return meta


def _render(src, root):
    bundled = Path.home() / '.cache/codex-runtimes/codex-primary-runtime/dependencies/bin/override/soffice'
    windows = Path(os.environ.get('ProgramFiles', 'C:/Program Files')) / 'LibreOffice/program/soffice.exe'
    office = next((str(f) for f in (os.environ.get('SOFFICE'), shutil.which('soffice'),
                   shutil.which('libreoffice'), windows, bundled,
                   '/Applications/LibreOffice.app/Contents/MacOS/soffice') if f and Path(f).is_file()), None)
    if not office:
        raise RuntimeError('转换 PPTX 需要 LibreOffice，请将 soffice 加入 PATH 或提供 PDF。')
    env = os.environ.copy()
    font = Path('/System/Library/Fonts/Hiragino Sans GB.ttc')
    if font.is_file() and Path(office).resolve() == bundled.resolve():
        fonts = root / 'fonts'
        fonts.mkdir()
        (fonts / 'GB.ttc').symlink_to(font)
        config = root / 'fonts.conf'
        config.write_text(f"""<?xml version="1.0"?>
<!DOCTYPE fontconfig SYSTEM "urn:fontconfig:fonts.dtd">
<fontconfig>
  <dir>{escape(str(fonts))}</dir><cachedir>{escape(str(root / 'cache'))}</cachedir>
  <match target="pattern">
    <test name="family" compare="eq"><string>Microsoft YaHei UI</string></test>
    <edit name="family" binding="strong" mode="assign"><string>Hiragino Sans GB</string></edit>
  </match>
  <alias><family>sans-serif</family><prefer><family>Hiragino Sans GB</family></prefer></alias>
</fontconfig>""", encoding='utf-8')
        env.update(FONTCONFIG_FILE=str(config), FONTCONFIG_PATH=str(root))
    profile = root / 'profile'
    (profile / 'user').mkdir(parents=True)
    (profile / 'user/registrymodifications.xcu').write_text("""<?xml version="1.0"?>
<oor:items xmlns:oor="http://openoffice.org/2001/registry">
<item oor:path="/org.openoffice.Office.Common/Security/Scripting">
<prop oor:name="MacroSecurityLevel" oor:op="fuse"><value>3</value></prop>
<prop oor:name="DisableMacrosExecution" oor:op="fuse"><value>true</value></prop>
</item></oor:items>""", encoding='utf-8')
    export = ('pdf:impress_pdf_Export:{"ExportHiddenSlides":{"type":"boolean","value":"true"},'
              '"UseLosslessCompression":{"type":"boolean","value":"true"},'
              '"ReduceImageResolution":{"type":"boolean","value":"false"}}')
    result = subprocess.run([office, '-env:UserInstallation=' + profile.as_uri(), '--headless',
                             '--norestore', '--convert-to', export, '--outdir', str(root), str(src.resolve())],
                            env=env, timeout=240, capture_output=True)
    path = root / (src.stem + '.pdf')
    if result.returncode or not path.is_file() or not path.stat().st_size:
        raise RuntimeError('LibreOffice 导出 PDF 失败。' + (result.stdout + result.stderr).decode(errors='replace')[-1000:])
    return path


def ingest(src: Path, tmp: Path):
    """Keep tmp alive until the consumer finishes reading the PDF and images."""
    src, tmp = Path(src), Path(tmp)
    if not src.is_file():
        raise FileNotFoundError(src)
    warnings = []
    if src.suffix.lower() == '.pptx':
        tmp.mkdir(exist_ok=True, parents=True)
        root = Path(mkdtemp(prefix='ingest-', dir=tmp)).resolve()
        meta = _metadata(src, root, warnings)
        pdf = _render(src, root)
    elif src.suffix.lower() == '.pdf':
        pdf = src
        meta = None
    else:
        raise ValueError('请使用 PPTX 或 PDF。')
    doc = pdfium.PdfDocument(str(pdf))
    try:
        count = len(doc)
    finally:
        doc.close()
    if meta is None:
        meta = [dict(texts=[], notes='', hidden=False, image=None, links=[]) for _ in range(count)]
    if count != len(meta) or not count:
        raise ValueError(f'原稿 {len(meta)} 页，转换后 {count} 页，已停止以免遗漏。请核对隐藏页和导出设置。')
    return pdf, meta, warnings
