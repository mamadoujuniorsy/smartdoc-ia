// Extraction texte dans le navigateur
// PDF → pdfjs-dist | DOCX → mammoth | Images → tesseract.js | TXT → FileReader

export async function extractText(file, onProgress) {
  const ext = file.name.split('.').pop().toLowerCase()
  onProgress?.({ step: 'read', status: 'run', label: 'Lecture du fichier...' })

  if (['txt', 'csv', 'md'].includes(ext)) {
    const text = await readAsText(file)
    onProgress?.({ step: 'extract', status: 'done', label: `Texte lu — ${text.length} caractères` })
    return text
  }

  if (ext === 'pdf') {
    onProgress?.({ step: 'extract', status: 'run', label: 'PDF.js — extraction en cours...' })
    const text = await extractPDF(file, p =>
      onProgress?.({ step: 'extract', status: 'run', label: `PDF: page ${p.page}/${p.total}` })
    )
    onProgress?.({ step: 'extract', status: 'done', label: `PDF extrait — ${text.length} caractères` })
    return text
  }

  if (['docx', 'doc'].includes(ext)) {
    onProgress?.({ step: 'extract', status: 'run', label: 'Mammoth.js — extraction Word...' })
    const text = await extractDOCX(file)
    onProgress?.({ step: 'extract', status: 'done', label: `Word extrait — ${text.length} caractères` })
    return text
  }

  if (['png', 'jpg', 'jpeg', 'gif', 'bmp', 'webp', 'tiff'].includes(ext)) {
    onProgress?.({ step: 'extract', status: 'run', label: 'OCR Tesseract.js — environ 30 secondes...' })
    const text = await extractOCR(file, p =>
      onProgress?.({ step: 'extract', status: 'run', label: `OCR: ${Math.round(p * 100)}%` })
    )
    onProgress?.({ step: 'extract', status: 'done', label: `OCR terminé — ${text.length} caractères reconnus` })
    return text
  }

  throw new Error(`Format .${ext} non supporté. Utilisez PDF, Word, TXT ou une image.`)
}

function readAsText(file) {
  return new Promise((res, rej) => {
    const r = new FileReader()
    r.onload = e => res(e.target.result || '')
    r.onerror = () => rej(new Error('Erreur lecture fichier'))
    r.readAsText(file, 'utf-8')
  })
}

async function extractPDF(file, onPage) {
  const pdfjsLib = await import('pdfjs-dist')

  // Worker depuis unpkg — fonctionne dans tous les navigateurs
  pdfjsLib.GlobalWorkerOptions.workerSrc =
    `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/build/pdf.worker.min.mjs`

  const buf = await file.arrayBuffer()
  const pdf = await pdfjsLib.getDocument({
    data: buf,
    // CORRECTION: ces 3 paramètres évitent les warnings/erreurs PDF.js
    standardFontDataUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/standard_fonts/`,
    cMapUrl: `https://unpkg.com/pdfjs-dist@${pdfjsLib.version}/cmaps/`,
    cMapPacked: true,
    verbosity: 0, // silence les warnings dans la console
  }).promise

  let fullText = ''
  for (let i = 1; i <= pdf.numPages; i++) {
    onPage?.({ page: i, total: pdf.numPages })
    const page = await pdf.getPage(i)
    const content = await page.getTextContent()
    const pageText = content.items.map(item => item.str).join(' ')
    fullText += pageText + '\n\n'
  }

  return fullText.trim()
}

async function extractDOCX(file) {
  const mammoth = await import('mammoth')
  const buf = await file.arrayBuffer()
  const result = await mammoth.extractRawText({ arrayBuffer: buf })
  return result.value || ''
}

async function extractOCR(file, onProgress) {
  const { createWorker } = await import('tesseract.js')
  const worker = await createWorker('fra+eng', 1, {
    logger: m => {
      if (m.status === 'recognizing text') onProgress?.(m.progress)
    }
  })
  const url = URL.createObjectURL(file)
  try {
    const { data: { text } } = await worker.recognize(url)
    return text
  } finally {
    await worker.terminate()
    URL.revokeObjectURL(url)
  }
}
