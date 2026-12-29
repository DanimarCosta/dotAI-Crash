import { NEWSPAPER, type EndingText } from '../data/endings'

export interface CoverData {
  text: Omit<EndingText, 'briefs'>
  stats: [string, string][]
  date: string
  /** Ilustração em SVG ou foto da cidade em data URL. */
  art: SVGSVGElement | string
}

const W = 1080
const H = 1350
const M = 56
const INK = '#211d1a'
const PAPER = '#ece6d8'

function wrap(g: CanvasRenderingContext2D, text: string, width: number): string[] {
  const lines: string[] = []
  let line = ''
  for (const word of text.split(' ')) {
    const next = line ? `${line} ${word}` : word
    if (line && g.measureText(next).width > width) {
      lines.push(line)
      line = word
    } else line = next
  }
  return line ? [...lines, line] : lines
}

async function rasterize(art: SVGSVGElement | string): Promise<HTMLImageElement> {
  const image = new Image()
  image.src = typeof art === 'string' ? art : svgUrl(art)
  await image.decode()
  return image
}

function svgUrl(svg: SVGSVGElement) {
  const clone = svg.cloneNode(true) as SVGSVGElement
  clone.removeAttribute('class')
  return `data:image/svg+xml;charset=utf-8,${encodeURIComponent(new XMLSerializer().serializeToString(clone))}`
}

/** Desenha a capa em 1080×1350 (formato retrato de rede social). */
export async function renderCover({ text, stats, date, art }: CoverData): Promise<Blob> {
  const PRINT = '"Old Standard TT", serif'
  await Promise.all(
    [`700 92px UnifrakturCook`, `400 30px ${PRINT}`, `italic 400 30px ${PRINT}`, `700 30px ${PRINT}`].map((f) => document.fonts.load(f, 'áçãéô')),
  )
  const image = await rasterize(art)

  const canvas = document.createElement('canvas')
  canvas.width = W
  canvas.height = H
  const g = canvas.getContext('2d')
  if (!g) throw new Error('Canvas 2D indisponível')

  const center = W / 2
  const inner = W - M * 2
  const rule = (y: number, weight: number) => g.fillRect(M, y, inner, weight)
  const write = (value: string, x: number, y: number, font: string, align: CanvasTextAlign = 'left') => {
    g.font = font
    g.textAlign = align
    g.fillText(value, x, y)
  }

  g.fillStyle = PAPER
  g.fillRect(0, 0, W, H)
  g.fillStyle = INK

  let size = 92
  g.font = `700 ${size}px UnifrakturCook`
  size = Math.min(size, (size * inner) / g.measureText(NEWSPAPER.name).width)
  write(NEWSPAPER.name, center, 122, `700 ${size}px UnifrakturCook`, 'center')
  rule(150, 5)
  write(date, M, 184, `400 23px ${PRINT}`)
  write(NEWSPAPER.price, W - M, 184, `400 23px ${PRINT}`, 'right')
  rule(200, 2)

  // Manchete: encolhe até caber em três linhas.
  let headSize = 74
  let head: string[]
  do {
    headSize -= 2
    g.font = `700 ${headSize}px ${PRINT}`
    head = wrap(g, text.headline, inner)
  } while (head.length > 3 && headSize > 40)
  let y = 212 + headSize
  for (const line of head) {
    write(line, center, y, `700 ${headSize}px ${PRINT}`, 'center')
    y += headSize * 1.02
  }

  g.font = `italic 400 31px ${PRINT}`
  y -= headSize * 1.02 - 46
  for (const line of wrap(g, text.subhead, inner - 60)) {
    write(line, center, y, `italic 400 31px ${PRINT}`, 'center')
    y += 38
  }

  // Foto, estatísticas e texto dividem o espaço que sobrou.
  const statsTop = H - 408
  const artHeight = Math.min(statsTop - y - 36, (inner * image.height) / image.width)
  // Ocupa a largura toda e corta o excesso de céu e chão.
  const cropHeight = (artHeight * image.width) / inner
  const cropTop = (image.height - cropHeight) * 0.55
  y -= 10
  g.drawImage(image, 0, cropTop, image.width, cropHeight, M, y, inner, artHeight)
  g.strokeStyle = INK
  g.lineWidth = 3
  g.strokeRect(M, y, inner, artHeight)
  write(text.caption, center, y + artHeight + 29, `italic 400 23px ${PRINT}`, 'center')

  rule(statsTop, 5)
  write(`Final: ${text.title}`, center, statsTop + 46, `700 35px ${PRINT}`, 'center')
  const cell = inner / 3
  stats.forEach(([label, value], i) => {
    const x = M + cell * (i % 3) + cell / 2
    const top = statsTop + 82 + Math.floor(i / 3) * 74
    write(label, x, top, `400 23px ${PRINT}`, 'center')
    write(value, x, top + 36, `700 37px ${PRINT}`, 'center')
  })
  const bodyTop = statsTop + 212
  rule(bodyTop, 2)

  const column = (inner - 40) / 2
  text.body.forEach((paragraph, i) => {
    const x = M + i * (column + 40)
    g.font = `400 25px ${PRINT}`
    wrap(g, paragraph, column).forEach((line, n) => write(line, x, bodyTop + 38 + n * 30, `400 25px ${PRINT}`))
  })

  g.fillRect(0, H - 40, W, 40)
  g.fillStyle = PAPER
  write('DOT.AI: O Esquema do Trilhão', center, H - 12, `700 24px ${PRINT}`, 'center')

  return new Promise((resolve, reject) =>
    canvas.toBlob((blob) => (blob ? resolve(blob) : reject(new Error('Falha ao gerar o PNG'))), 'image/png'),
  )
}
