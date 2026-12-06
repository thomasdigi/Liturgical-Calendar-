// "Save as a Word document" (Settings → Print): the Mass or Hour on screen as a .docx file,
// to edit or print in Word, Pages, LibreOffice or Google Docs. Headings, the Latin, then the
// translation (in grey), rubrics in red. Built here, without a server (the ZIP from epub.js).
import { zipDeflated } from './epub.js';

const x = (s) => s.replace(/&/g, '&amp;').replace(/</g, '&lt;').replace(/>/g, '&gt;');
const RED = '8B1A14';
const GREY = '555555';

/** The runs of one line: text, with rubrics (red) and italics kept. */
function runs(node, style = {}) {
  let out = '';
  for (const n of node.childNodes) {
    if (n.nodeType === 3) {
      const text = n.data.replace(/\s+/g, ' ');
      if (!text) continue;
      const rpr = `${style.red ? `<w:color w:val="${RED}"/>` : style.grey ? `<w:color w:val="${GREY}"/>` : ''}${style.i ? '<w:i/>' : ''}${style.b ? '<w:b/>' : ''}`;
      out += `<w:r>${rpr ? `<w:rPr>${rpr}</w:rPr>` : ''}<w:t xml:space="preserve">${x(text)}</w:t></w:r>`;
    } else if (n.nodeType === 1) {
      if (n.hidden || n.matches('svg, .GABC, .GCHANT, button, .sr, script, style')) continue;
      if (n.tagName === 'BR') { out += '<w:r><w:br/></w:r>'; continue; }
      // Each line (div) or paragraph starts on a new line.
      if (/^(DIV|P)$/.test(n.tagName) && out && !out.endsWith('<w:br/></w:r>')) out += '<w:r><w:br/></w:r>';
      out += runs(n, {
        ...style,
        red: style.red || n.matches('.rubric, .initial'),
        i: style.i || n.matches('i, em, .note, .small'),
        b: style.b || n.matches('b, strong'),
      });
    }
  }
  return out;
}

const para = (inner, { heading, center, after = 120 } = {}) =>
  `<w:p><w:pPr>${heading ? `<w:pStyle w:val="${heading}"/>` : ''}${center ? '<w:jc w:val="center"/>' : ''}<w:spacing w:after="${after}"/></w:pPr>${inner}</w:p>`;

/** The document's body from what is on screen. */
function bodyXml() {
  const parts = [];
  const plain = (s, opts) => para(`<w:r><w:t xml:space="preserve">${x(s)}</w:t></w:r>`, opts);
  parts.push(plain(document.getElementById('weekday').textContent, { center: true, after: 40 }));
  parts.push(plain(document.getElementById('title').textContent, { heading: 'Title', center: true }));
  const meta = document.getElementById('rank').textContent;
  if (meta) parts.push(plain(meta, { center: true }));
  const text = document.getElementById('text');
  const col = text.querySelector('.cmp-col') || text;
  const shown = document.body.dataset.display || 'both';
  for (const el of col.children) {
    if (el.matches('.part-title')) parts.push(plain([...el.children].map((c) => c.textContent.trim()).filter(Boolean).join(' · '), { heading: 'Heading1', center: true }));
    if (!el.matches('section')) continue;
    const h = el.querySelector('h3');
    if (h) parts.push(plain(h.textContent.replace(/\s+/g, ' ').trim(), { heading: 'Heading2' }));
    for (const [sel, grey] of [['.col.la', false], ['.col.vn', true]]) {
      if ((shown === 'latin' && grey) || (shown === 'vernacular' && !grey)) continue;
      const c = el.querySelector(sel);
      if (c && c.textContent.trim()) parts.push(para(runs(c, { grey })));
    }
  }
  return parts.join('');
}

const STYLES = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:styles xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main">
<w:docDefaults><w:rPrDefault><w:rPr><w:rFonts w:ascii="Palatino Linotype" w:hAnsi="Palatino Linotype" w:cs="Palatino Linotype"/><w:sz w:val="23"/></w:rPr></w:rPrDefault></w:docDefaults>
<w:style w:type="paragraph" w:default="1" w:styleId="Normal"><w:name w:val="Normal"/></w:style>
<w:style w:type="paragraph" w:styleId="Title"><w:name w:val="Title"/><w:rPr><w:color w:val="${RED}"/><w:sz w:val="36"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading1"><w:name w:val="heading 1"/><w:pPr><w:keepNext/><w:spacing w:before="240"/></w:pPr><w:rPr><w:b/><w:sz w:val="28"/></w:rPr></w:style>
<w:style w:type="paragraph" w:styleId="Heading2"><w:name w:val="heading 2"/><w:pPr><w:keepNext/><w:spacing w:before="200" w:after="60"/></w:pPr><w:rPr><w:caps/><w:color w:val="${RED}"/><w:sz w:val="19"/></w:rPr></w:style>
</w:styles>`;

export async function saveDocx() {
  const doc = `<?xml version="1.0" encoding="UTF-8" standalone="yes"?>
<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body>${bodyXml()}<w:sectPr><w:pgMar w:top="1134" w:right="1134" w:bottom="1134" w:left="1134"/></w:sectPr></w:body></w:document>`;
  const files = [
    { name: '[Content_Types].xml', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Types xmlns="http://schemas.openxmlformats.org/package/2006/content-types"><Default Extension="rels" ContentType="application/vnd.openxmlformats-package.relationships+xml"/><Default Extension="xml" ContentType="application/xml"/><Override PartName="/word/document.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.document.main+xml"/><Override PartName="/word/styles.xml" ContentType="application/vnd.openxmlformats-officedocument.wordprocessingml.styles+xml"/></Types>' },
    { name: '_rels/.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/officeDocument" Target="word/document.xml"/></Relationships>' },
    { name: 'word/_rels/document.xml.rels', data: '<?xml version="1.0" encoding="UTF-8" standalone="yes"?><Relationships xmlns="http://schemas.openxmlformats.org/package/2006/relationships"><Relationship Id="rId1" Type="http://schemas.openxmlformats.org/officeDocument/2006/relationships/styles" Target="styles.xml"/></Relationships>' },
    { name: 'word/document.xml', data: doc },
    { name: 'word/styles.xml', data: STYLES },
  ];
  const blob = new Blob([await zipDeflated(files)], { type: 'application/vnd.openxmlformats-officedocument.wordprocessingml.document' });
  const name = `${document.getElementById('title').textContent.replace(/[^\p{L}\p{N} ]+/gu, '').trim().slice(0, 60) || 'text'}.docx`;
  const a = Object.assign(document.createElement('a'), { href: URL.createObjectURL(blob), download: name });
  document.body.append(a);
  a.click();
  setTimeout(() => { URL.revokeObjectURL(a.href); a.remove(); }, 1000);
}
