import { test } from 'node:test';
import assert from 'node:assert/strict';
import { PDFDocument, PDFName, PDFString, decodePDFRawStream } from 'pdf-lib';
import { quotePdf, quoteLink } from '../worker/quote-pdf.js';

const row = (items = [{ name: 'Produção 3D', description: 'Estátua 12 cm Deusa Athena', quantity: 1, unitCents: 2000, totalCents: 2000 }]) => ({
  number: 'ORC-2026-12345678', token: 'a'.repeat(64), total_cents: 2000, document_hash: 'b'.repeat(64),
  document: JSON.stringify({ client: 'Cliente de demonstração', date: '07/09/2026', validUntil: '14/09/2026', items, delivery: 'pickup', deliveryDetails: 'Retirada agendada', payment: 'A combinar', notes: 'Peça personalizada.' }),
});
function streams(pdf) {
  return pdf.getPages().map(page => Array.from({ length: page.node.Contents().size() }, (_, i) => {
    const stream = pdf.context.lookup(page.node.Contents().get(i));
    return new TextDecoder().decode(decodePDFRawStream(stream).decode());
  }).join('\n'));
}
function assertLinks(pdf, source) {
  const links = pdf.getPages().flatMap(page => {
    const annots = page.node.Annots();
    return annots ? Array.from({ length: annots.size() }, (_, i) => pdf.context.lookup(annots.get(i))) : [];
  });
  assert.ok(links.length >= 2, 'button and blue fallback URL are clickable');
  for (const link of links) {
    assert.equal(link.lookup(PDFName.of('A')).lookup(PDFName.of('URI'), PDFString).decodeText(), quoteLink(source.token));
    const rect = link.lookup(PDFName.of('Rect')).asArray().map(n => n.asNumber());
    assert.ok(rect[0] >= 40 && rect[2] <= 555 && rect[1] >= 54 && rect[3] <= 764, rect.join(','));
  }
  assert.ok(links.some(link => {
    const rect=link.lookup(PDFName.of('Rect')).asArray().map(n=>n.asNumber());
    return rect[2]-rect[0]===330 && rect[3]-rect[1]===38;
  }), 'the whole button is a link');
}
test('a short quote retains embedded brand colors and a full clickable decision button',async()=>{
  const source=row(),pdf=await PDFDocument.load(await quotePdf(source));
  assert.equal(pdf.getPageCount(),1);
  assert.equal(pdf.getTitle(),'Orçamento '+source.number);
  const content=streams(pdf).join('');
  assert.ok(content.includes('0 842 l\n595 842 l\n595 0 l'), 'full dark page background is painted');
  assert.ok(content.includes('0 38 l\n330 38 l'), 'button background is painted');
  assertLinks(pdf,source);
});
test('multi-page PDFs retain all item numbers, page backgrounds and receipt data',async()=>{
  const items=Array.from({length:50},(_,i)=>({name:'Item '+String(i+1).padStart(2,'0'),description:('Material e acabamento personalizados. ').repeat(10),quantity:1,unitCents:2000,totalCents:2000}));
  const source=row(items);
  source.response=JSON.stringify({action:'accepted',name:'Cliente',email:'cliente@example.com',at:1788700000,code:'ACE-TESTE',ip:'192.0.2.1',message:'Aprovado'});
  source.receipt_hash='c'.repeat(64);
  const original=JSON.stringify(source),pdf=await PDFDocument.load(await quotePdf(source));
  assert.equal(JSON.stringify(source),original,'rendering never changes immutable data');
  const content=streams(pdf);
  assert.ok(content.length>1 && content.length<30);
  for(const page of content)assert.ok(page.includes('0 842 l\n595 842 l\n595 0 l'));
  const all=content.join('');
  for(let i=1;i<=50;i++)assert.ok(all.includes(Buffer.from('Item '+String(i).padStart(2,'0'),'latin1').toString('hex').toUpperCase()));
  assert.ok(all.includes(Buffer.from('ACE-TESTE','latin1').toString('hex').toUpperCase()));
  assertLinks(pdf,source);
});
test('maximum length text, long unbroken words and unsupported characters still produce a PDF',async()=>{
  const source=row([{name:'N'.repeat(160),description:'X'.repeat(2000)+'\n💜',quantity:100000,unitCents:10000,totalCents:1000000000}]);
  source.total_cents=1000000000;
  const doc=JSON.parse(source.document);doc.client='C'.repeat(160);doc.notes='Observações\n'.repeat(300);source.document=JSON.stringify(doc);
  const pdf=await PDFDocument.load(await quotePdf(source));
  assert.ok(pdf.getPageCount()>1);assertLinks(pdf,source);
});
