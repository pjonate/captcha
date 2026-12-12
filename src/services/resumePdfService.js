export async function loadResumePdfGenerator() {
  const { jsPDF } = await import('jspdf')
  return jsPDF
}

export function createCandidateResumePdf(candidate, processTitle, PdfGenerator) {
  const pdf = new PdfGenerator({ format: 'a4', unit: 'mm' })
  const margin = 18
  const contentWidth = 174
  let y = 19

  const ensureSpace = (height) => {
    if (y + height > 278) {
      pdf.addPage()
      y = 19
    }
  }

  const writeLines = (text, { size = 9, bold = false, indent = 0, color = [77, 89, 80] } = {}) => {
    pdf.setFont('helvetica', bold ? 'bold' : 'normal')
    pdf.setFontSize(size)
    pdf.setTextColor(...color)
    const lines = pdf.splitTextToSize(text, contentWidth - indent)
    lines.forEach((line) => {
      ensureSpace(5)
      pdf.text(line, margin + indent, y)
      y += 4.5
    })
  }

  const writeSectionTitle = (title) => {
    ensureSpace(13)
    y += 3
    pdf.setFont('helvetica', 'bold')
    pdf.setFontSize(11)
    pdf.setTextColor(48, 82, 59)
    pdf.text(title, margin, y)
    y += 2
    pdf.setDrawColor(220, 232, 221)
    pdf.line(margin, y, margin + contentWidth, y)
    y += 6
  }

  pdf.setFillColor(53, 118, 86)
  pdf.rect(0, 0, 210, 7, 'F')
  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(8)
  pdf.setTextColor(86, 126, 96)
  pdf.text('ESCUDO LABORAL  |  CURRÍCULUM DE DEMOSTRACIÓN', margin, y)
  y += 12

  pdf.setFont('helvetica', 'bold')
  pdf.setFontSize(23)
  pdf.setTextColor(38, 49, 41)
  pdf.text(candidate.name, margin, y)
  y += 7
  writeLines(processTitle, { size: 12, bold: true, color: [56, 103, 70] })
  writeLines(`${candidate.location}  |  ${candidate.experience}`, { size: 9, color: [119, 130, 121] })
  y += 3

  writeSectionTitle('PERFIL PROFESIONAL')
  writeLines(candidate.cvSummary)

  writeSectionTitle('EXPERIENCIA PROFESIONAL')
  candidate.professionalHistory.forEach((item) => {
    ensureSpace(15)
    writeLines(item.title, { size: 10, bold: true, color: [51, 63, 54] })
    writeLines(`${item.company}  |  ${item.period}`, { size: 8, color: [117, 129, 119] })
    item.details.forEach((detail) => writeLines(`- ${detail}`, { size: 8.5, indent: 3 }))
    y += 2
  })

  writeSectionTitle('FORMACIÓN ACADÉMICA')
  candidate.educationHistory.forEach((item) => {
    ensureSpace(14)
    writeLines(item.title, { size: 9.5, bold: true, color: [51, 63, 54] })
    writeLines(`${item.institution}  |  ${item.period}`, { size: 8, color: [117, 129, 119] })
    if (item.detail) writeLines(item.detail, { size: 8 })
    y += 2
  })

  writeSectionTitle('COMPETENCIAS')
  writeLines(candidate.technicalSkills.join('  ·  '), { size: 8.5 })

  const pageCount = pdf.getNumberOfPages()
  for (let page = 1; page <= pageCount; page += 1) {
    pdf.setPage(page)
    pdf.setFont('helvetica', 'normal')
    pdf.setFontSize(7)
    pdf.setTextColor(145, 153, 146)
    pdf.text('Perfil sintético para demostración; no corresponde a una postulación real.', margin, 288)
    pdf.text(`${page} / ${pageCount}`, 192, 288, { align: 'right' })
  }

  return pdf
}

export function downloadCandidateResume(candidate, processTitle, PdfGenerator) {
  const pdf = createCandidateResumePdf(candidate, processTitle, PdfGenerator)
  const fileName = candidate.name
    .normalize('NFD')
    .replace(/[\u0300-\u036f]/g, '')
    .replace(/[^a-zA-Z0-9]+/g, '_')
    .replace(/^_|_$/g, '')
  const downloadLink = document.createElement('a')
  const pdfUrl = URL.createObjectURL(pdf.output('blob'))
  downloadLink.href = pdfUrl
  downloadLink.download = `CV_${fileName}.pdf`
  document.body.appendChild(downloadLink)
  downloadLink.click()
  downloadLink.remove()
  window.setTimeout(() => URL.revokeObjectURL(pdfUrl), 1000)
}
