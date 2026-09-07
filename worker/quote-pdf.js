import { PDFDocument, StandardFonts, PDFName, PDFString, rgb } from 'pdf-lib';

export const money = cents => (cents / 100).toLocaleString('pt-BR', { style: 'currency', currency: 'BRL' });
export const quoteLink = token => `https://forgecon.com.br/proposta/#${token}`;

// Both downloads and Resend attachments use this renderer. Colors are embedded
// in the PDF itself, independent of browser print/background settings.
export async function quotePdf(row) {
  const document = JSON.parse(row.document);
  const pdf = await PDFDocument.create();
  const regular = await pdf.embedFont(StandardFonts.Helvetica);
  const bold = await pdf.embedFont(StandardFonts.HelveticaBold);
  const color = hex => rgb(...hex.match(/\w\w/g).map(x => parseInt(x, 16) / 255));
  const theme = { bg: color('080914'), panel: color('111326'), text: color('e9eaf4'), muted: color('b8bdd2'), purple: color('b39cff'), blue: color('7dd3fc'), button: color('1465ce'), border: color('30324a') };
  const left = 40, width = 515, bottom = 54;
  let page, y;
  const clean = value => [...String(value ?? '')].map(char => {
    if (char === '\n') return char;
    if (char === '\r') return '';
    try { regular.encodeText(char); return char; } catch { return '?'; }
  }).join('');
  function draw(value, x, baseline, size = 10, font = regular, ink = theme.text) {
    page.drawText(clean(value), { x, y: baseline, size, font, color: ink });
  }
  function rect(x, top, w, h, fill) {
    page.drawRectangle({ x, y: top - h, width: w, height: h, color: fill });
  }
  function newPage() {
    page = pdf.addPage([595, 842]);
    rect(0, 842, 595, 842, theme.bg);
    draw('FORGE', left, 797, 21, bold);
    draw('CON', left + bold.widthOfTextAtSize('FORGE', 21), 797, 21, bold, theme.purple);
    draw('IMPRESSÃO 3D PROFISSIONAL', left, 779, 8, regular, theme.muted);
    rect(left, 764, width * .7, 3, theme.purple);
    rect(left + width * .7, 764, width * .3, 3, theme.blue);
    y = 739;
    if (pdf.getPageCount() > 1) { draw(`${row.number} · Continuação`, left, y, 10, bold, theme.purple); y -= 25; }
  }
  function ensure(height) { if (y - height < bottom) newPage(); }
  function wrap(value, font, size, available) {
    const lines = [];
    for (let paragraph of clean(value).split('\n')) {
      if (!paragraph) { lines.push(''); continue; }
      while (paragraph) {
        let end = 0;
        while (end < paragraph.length && font.widthOfTextAtSize(paragraph.slice(0, end + 1), size) <= available) end++;
        end = Math.max(1, end);
        if (end < paragraph.length) {
          const space = paragraph.lastIndexOf(' ', end);
          if (space > 0) end = space;
        }
        lines.push(paragraph.slice(0, end));
        paragraph = paragraph.slice(end).replace(/^ +/, '');
      }
    }
    return lines;
  }
  function linkAnnotation(url, x, baseline, w, h) {
    const annotation = pdf.context.register(pdf.context.obj({
      Type: 'Annot', Subtype: 'Link', Rect: [x, baseline, x + w, baseline + h], Border: [0, 0, 0],
      A: { Type: 'Action', S: 'URI', URI: PDFString.of(url) },
    }));
    if (!page.node.Annots()) page.node.set(PDFName.of('Annots'), pdf.context.obj([]));
    page.node.Annots().push(annotation);
  }
  function lines(value, { size = 10, font = regular, ink = theme.text, panel = false, url } = {}) {
    const inset = panel ? 14 : 0, leading = size + 5;
    for (const text of wrap(value, font, size, width - inset * 2)) {
      ensure(leading);
      if (panel) rect(left, y + 3, width, leading, theme.panel);
      draw(text, left + inset, y - size, size, font, ink);
      if (url && text) linkAnnotation(url, left + inset, y - size - 2, font.widthOfTextAtSize(text, size), leading);
      y -= leading;
    }
  }
  function field(label, value) {
    ensure(37);
    lines(label.toUpperCase(), { size: 8, font: bold, ink: theme.purple });
    lines(value || 'A combinar');
    y -= 9;
  }
  newPage();
  lines('Orçamento', { size: 23, font: bold });
  lines(row.number, { size: 11, font: bold, ink: theme.purple });
  lines(`Emitido em ${document.date}   ·   Válido até ${document.validUntil}`, { size: 9, ink: theme.muted });
  y -= 12;
  lines(`Cliente: ${document.client}`, { font: bold, panel: true });
  if (document.phone) lines(`Contato: ${document.phone}`, { panel: true, ink: theme.muted });
  y -= 17;
  document.items.forEach((item, index) => {
    const title = `${String(index + 1).padStart(2, '0')}   ${item.name}`;
    const summary = `${item.quantity} un.   ·   Unitário: ${money(item.unitCents)}   ·   Subtotal: ${money(item.totalCents)}`;
    const height = wrap(title, bold, 11, width - 28).length * 16
      + (item.description ? wrap(item.description, regular, 10, width - 28).length * 15 : 0)
      + wrap(summary, bold, 9, width - 28).length * 14;
    // Keep ordinary items together. Only descriptions taller than a full page
    // continue on the next page, without dropping any content.
    ensure(Math.min(height, 660));
    lines(title, { font: bold, size: 11, panel: true });
    if (item.description) lines(item.description, { panel: true, ink: theme.muted });
    lines(summary, { size: 9, font: bold, panel: true });
    y -= 15;
  });
  ensure(63);
  rect(left, y + 5, width, 51, theme.panel);
  draw('VALOR TOTAL DO ORÇAMENTO', left + 14, y - 13, 8, bold, theme.muted);
  draw(money(row.total_cents), left + 14, y - 36, 21, bold, theme.purple);
  y -= 63;
  field('Recebimento', `${document.delivery === 'pickup' ? 'Retirada no local - sem frete' : 'Entrega'}${document.deliveryDetails ? '\n' + document.deliveryDetails : ''}`);
  field('Pagamento', document.payment);
  field('Observações', document.notes);

  const url = quoteLink(row.token);
  ensure(108);
  lines(row.response ? 'Consulte o documento e o comprovante pelo botão:' : 'Confira os detalhes e registre sua decisão pelo botão:', { size: 9, ink: theme.muted });
  const label = row.response ? 'VER ORÇAMENTO E COMPROVANTE' : 'APROVAR OU RECUSAR ORÇAMENTO';
  const buttonWidth = 330, buttonHeight = 38;
  rect(left, y, buttonWidth, buttonHeight, theme.button);
  draw(label, left + (buttonWidth - bold.widthOfTextAtSize(label, 10)) / 2, y - 24, 10, bold, rgb(1, 1, 1));
  linkAnnotation(url, left, y - buttonHeight, buttonWidth, buttonHeight);
  y -= buttonHeight + 10;
  lines(row.response ? 'Sua resposta já foi registrada. Link privado:' : 'Também é possível solicitar ajustes na página. Link privado:', { size: 8, ink: theme.muted });
  lines(url, { size: 8, ink: theme.blue, url });
  y -= 12;
  field('Integridade do orçamento SHA-256', row.document_hash);
  if (row.response) {
    const response = JSON.parse(row.response);
    ensure(95);
    lines(response.action === 'accepted' ? 'Aceite eletrônico' : 'Resposta do cliente', { size: 17, font: bold, ink: theme.purple });
    const state = { accepted: 'Aprovado', declined: 'Recusado', changes: 'Ajustes solicitados' }[response.action];
    lines(`Resposta: ${state}`, { font: bold });
    lines(`Por ${response.name} (${response.email})`);
    lines(`Em ${new Date(response.at * 1000).toLocaleString('pt-BR', { timeZone: 'America/Recife' })}`);
    lines(`Código: ${response.code} | IP registrado: ${response.ip || 'Indisponível'}`, { size: 9 });
    if (response.message) field('Mensagem', response.message);
    y -= 8;
    field('Hash do registro SHA-256', row.receipt_hash);
    lines('E-mail confirmado por código. O hash permite verificar a integridade do registro; não é uma assinatura digital certificada. Aprovação não confirma pagamento.', { size: 8, ink: theme.muted });
  }
  const pages = pdf.getPages();
  pages.forEach((p, index) => {
    page = p;
    rect(left, 40, width, 1, theme.border);
    draw('FORGECON · forgecon.com.br', left, 25, 8, regular, theme.muted);
    const count = `${index + 1} / ${pages.length}`;
    draw(count, left + width - regular.widthOfTextAtSize(count, 8), 25, 8, regular, theme.muted);
  });
  pdf.setTitle(`Orçamento ${row.number}`);
  pdf.setAuthor('Forgecon');
  pdf.setSubject('Orçamento e condições de produção 3D');
  return pdf.save();
}
