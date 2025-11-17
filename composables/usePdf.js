// Fichier: usePdf.js — fonction generateAttestationPdf
import dayjs from 'dayjs'
import 'dayjs/locale/fr'

// generateAttestationPdf()
export async function generateAttestationPdf(template, data) {
  // Empêche l’exécution en SSR
  if (typeof window === 'undefined') return

  // Import dynamique jsPDF côté client
  const { jsPDF } = await import('jspdf')
  dayjs.locale('fr')
  const opts = (data && data._pdfOptions) || {}

  const doc = new jsPDF({ unit: 'pt', format: opts.format || 'a4' })
  const pageW = doc.internal.pageSize.getWidth()
  const pageH = doc.internal.pageSize.getHeight()
  const FONT_FAMILY = opts.fontFamily || 'Times'
  const FONT_COLOR = 20
  const SIZE_TITLE = 22
  const SIZE_BODY = 12
  const SIZE_SMALL = 10
  const SIG_W_PT = 240
  const marginX = typeof opts.marginX === 'number' ? opts.marginX : 56
  const marginY = typeof opts.marginY === 'number' ? opts.marginY : 64
  const contentW = pageW - marginX * 2
  const lineH = typeof opts.lineHeight === 'number' ? opts.lineHeight : 18
  let y = marginY

  // Charge le logo depuis /public/logo.png
  async function loadLogo(path) {
    try {
      const res = await fetch(path)
      if (!res.ok) return ''
      const blob = await res.blob()
      return await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.readAsDataURL(blob)
      })
    } catch {
      return ''
    }
  }
  const logoImage = await loadLogo('/logo.png')

  // Header + footer helpers
  function drawHeader() {
    // En-tête sans logo (le logo sera ajouté en bas)
    doc.setFont(FONT_FAMILY, 'Bold')
    doc.setFontSize(SIZE_BODY)
    doc.setTextColor(FONT_COLOR)
    doc.setFont(FONT_FAMILY, 'Normal')
  }
  function drawFooter(pageNo, total) {
    const footerBottomY = pageH - 24

    // Logo centré en bas du PDF
    if (logoImage && opts.showLogo !== false) {
      const logoW = typeof opts.logoWidth === 'number' ? opts.logoWidth : 130
      const logoH = Math.round(logoW * (36 / 130))
      const logoX = (pageW - logoW) / 2
      const logoY = footerBottomY - logoH - 6
      doc.addImage(logoImage, 'PNG', logoX, logoY, logoW, logoH)
    }

    // Disclaimer au-dessus du logo
    if (opts.footerDisclaimer !== false) {
      doc.setFont(FONT_FAMILY, 'Italic')
      doc.setFontSize(SIZE_SMALL)
      doc.setTextColor(120)
      const disclaimer = 'Document généré électroniquement par ATTESTATION FACILE. L’original imprimé vaut attestation sur l’honneur.'
      const maxW = contentW
      const wrapped = doc.splitTextToSize(disclaimer, maxW)
      const disclaimerY = (logoImage ? (footerBottomY - 48 - 16) : footerBottomY - 18)
      doc.text(wrapped, marginX, disclaimerY)
    }

    // Numéro de page tout en bas à droite
    doc.text(`Page ${pageNo} / ${total}`, pageW - marginX, footerBottomY, { align: 'right' })

    // Reset
    doc.setTextColor(FONT_COLOR)
    doc.setFont(FONT_FAMILY, 'Normal')
    doc.setFontSize(SIZE_BODY)
  }
  function ensureSpace(nextBlockHeight) {
    if (y + nextBlockHeight > pageH - marginY) {
      doc.addPage()
      y = marginY
      drawHeader()
    }
  }

  // En-tête + titre centré
  drawHeader()
  doc.setFont(FONT_FAMILY, 'Bold')
  doc.setFontSize(typeof opts.titleSize === 'number' ? opts.titleSize : SIZE_TITLE)
  doc.setTextColor(FONT_COLOR)
  const titleAlign = opts.titleAlign === 'left' ? 'left' : 'center'
  const titleX = titleAlign === 'left' ? marginX : pageW / 2
  doc.text(template.title, titleX, y, { align: titleAlign })
  // Soulignement du titre
  const titleWidth = doc.getTextWidth(template.title)
  const titleStartX = titleAlign === 'left' ? marginX : (pageW - titleWidth) / 2
  if (opts.underlineTitle !== false) {
    doc.setDrawColor(FONT_COLOR)
    doc.setLineWidth(0.8)
    doc.line(titleStartX, y + 6, titleStartX + titleWidth, y + 6)
  }
  y += (typeof opts.titleGapAfter === 'number' ? opts.titleGapAfter : 68)
  doc.setFont(FONT_FAMILY, 'Normal')
  doc.setFontSize(typeof opts.bodySize === 'number' ? opts.bodySize : SIZE_BODY)
  y += (typeof opts.bodyGapTop === 'number' ? opts.bodyGapTop : 60)

  // Normalisation des dates et rendu du corps
  const norm = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '')
  const normalizedData = {
    ...data,
    signDate: norm(data.signDate),
    effectiveDate: norm(data.effectiveDate),
    hebergementSince: norm(data.hebergementSince),
    sinceDate: norm(data.sinceDate),
    destructionDate: norm(data.destructionDate),
    transferDate: norm(data.transferDate),
    paymentDate: norm(data.paymentDate),
    loanDate: norm(data.loanDate),
    lossDate: norm(data.lossDate),
    meetingDate: norm(data.meetingDate),
  }
  const lines = typeof template.compose === 'function' ? template.compose(normalizedData) : []
  const hasSignatureLine = lines.some(l => l && l.trim().startsWith('Fait à'))

  doc.setFont(FONT_FAMILY, 'Normal')
  doc.setFontSize(typeof opts.bodySize === 'number' ? opts.bodySize : SIZE_BODY)
  for (const line of lines) {
    if (line === '') { y += lineH; continue }
    const wrapped = doc.splitTextToSize(line, contentW)
    const blockHeight = wrapped.length * lineH
    ensureSpace(blockHeight)
    wrapped.forEach((l) => { doc.text(l, marginX, y); y += lineH })
  }

  // Bloc signature
  y += lineH
  const signLine = `Fait à ${normalizedData.signPlace || ''}, le ${normalizedData.signDate || ''}.`
  const canRenderSignLine = !hasSignatureLine && (normalizedData.signPlace || normalizedData.signDate)
  if (canRenderSignLine) {
    const wrappedSign = doc.splitTextToSize(signLine, contentW)
    ensureSpace(wrappedSign.length * lineH + lineH * 2 + 24)
    wrappedSign.forEach((l) => { doc.text(l, marginX, y); y += lineH })
  } else {
    ensureSpace(lineH * 2 + 24)
  }

  doc.text('Signature :', marginX, y)
  y += lineH

  // Image de signature
  if (normalizedData.signatureImage) {
    const dataUrl = normalizedData.signatureImage
    let imgType = 'PNG'
    if (dataUrl.startsWith('data:image/jpeg')) imgType = 'JPEG'
    else if (dataUrl.startsWith('data:image/webp')) imgType = 'WEBP'

    const props = doc.getImageProperties(dataUrl)
    const sigBoxW = typeof opts.sigWidthPt === 'number' ? opts.sigWidthPt : SIG_W_PT
    const sigBoxH = Math.round(sigBoxW * (props.height / props.width))
    ensureSpace(sigBoxH + lineH)

    doc.addImage(dataUrl, imgType, marginX, y, sigBoxW, sigBoxH)
    y += sigBoxH
  }

  y += lineH
  if (normalizedData.fullName) {
    doc.setFont(FONT_FAMILY, 'Italic')
    doc.setFontSize(SIZE_SMALL)
    doc.text(normalizedData.fullName, marginX, y)
    doc.setFont(FONT_FAMILY, 'Normal')
    doc.setFontSize(SIZE_BODY)
  }

  // Footer + sauvegarde
  const totalPages = doc.getNumberOfPages()
  for (let i = 1; i <= totalPages; i++) {
    doc.setPage(i)
    drawFooter(i, totalPages)
  }
  doc.save(`${template.id}-${dayjs().format('YYYYMMDD')}.pdf`)
}


export async function generateAttestationWord(template, data) {
  if (typeof window === 'undefined') return
  dayjs.locale('fr')
  async function loadLogo(path) {
    try {
      const res = await fetch(path)
      if (!res.ok) return ''
      const blob = await res.blob()
      return await new Promise((resolve) => {
        const reader = new FileReader()
        reader.onload = () => resolve(reader.result)
        reader.readAsDataURL(blob)
      })
    } catch {
      return ''
    }
  }
  const norm = (d) => (d ? dayjs(d).format('DD/MM/YYYY') : '')
  const normalizedData = {
    ...data,
    signDate: norm(data.signDate),
    effectiveDate: norm(data.effectiveDate),
    hebergementSince: norm(data.hebergementSince),
    sinceDate: norm(data.sinceDate),
    destructionDate: norm(data.destructionDate),
    transferDate: norm(data.transferDate),
    paymentDate: norm(data.paymentDate),
    loanDate: norm(data.loanDate),
    lossDate: norm(data.lossDate),
    meetingDate: norm(data.meetingDate),
  }
  const lines = typeof template.compose === 'function' ? template.compose(normalizedData) : []
  const hasSignatureLine = lines.some(l => l && l.trim().startsWith('Fait à'))
  const signLine = `Fait à ${normalizedData.signPlace || ''}, le ${normalizedData.signDate || ''}.`
  const body = lines
    .filter(l => l !== '')
    .map(l => `<p>${escapeHtml(l)}</p>`) 
    .join('')
  const signBlock = hasSignatureLine ? '' : `<p>${escapeHtml(signLine)}</p>`
  const sigImg = normalizedData.signatureImage ? `<div class="sig"><div>Signature :</div><img src="${normalizedData.signatureImage}" alt="Signature" /></div>` : ''
  const logoImage = await loadLogo('/logo.png')
  const disclaimer = 'Document généré électroniquement par ATTESTATION FACILE. L’original imprimé vaut attestation sur l\'honneur.'
  const html = `<!doctype html><html><head><meta charset="utf-8"><title>${escapeHtml(template.title)}</title><meta http-equiv="X-UA-Compatible" content="IE=edge"><style>
  body{font-family:'Times New Roman', Times, serif;font-size:12pt;color:#141414;}
  .page{margin:25mm 20mm;}
  .header{position:fixed;top:0;left:0;right:0;height:90pt;border-bottom:1px solid #141414;padding:16pt 20mm;}
  .header .title{font-size:26pt;text-align:center;font-weight:900;text-decoration:underline;}
  .content{padding-top:120pt;}
  p{line-height:1.5;margin:0 0 12pt;}
  .sig{margin-top:12pt}
  .sig img{max-width:340px;height:auto}
  .footer{position:fixed;bottom:0;left:0;right:0;height:90pt;border-top:1px solid #141414;padding:10pt 20mm;text-align:center;color:#787878;font-size:10pt;}
  .footer .logo{margin-top:6pt}
  .footer img{width:90px;height:auto}
  </style></head><body>
  <div class="header"><div class="title">${escapeHtml(template.title)}</div></div>
  <div class="page content">${body}${signBlock}${sigImg}</div>
  <div class="footer">${escapeHtml(disclaimer)}${logoImage ? `<div class=\"logo\"><img src=\"${logoImage}\" alt=\"Logo\"/></div>` : ''}</div>
  </body></html>`
  const blob = new Blob([html], { type: 'application/msword' })
  const url = URL.createObjectURL(blob)
  const a = document.createElement('a')
  a.href = url
  a.download = `${template.id}-${dayjs().format('YYYYMMDD')}.doc`
  document.body.appendChild(a)
  a.click()
  document.body.removeChild(a)
  URL.revokeObjectURL(url)
}


function escapeHtml(str) {
  return String(str)
    .replace(/&/g, '&amp;')
    .replace(/</g, '&lt;')
    .replace(/>/g, '&gt;')
    .replace(/"/g, '&quot;')
    .replace(/'/g, '&#39;')
}