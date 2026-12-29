/** Parte da API que o claude.ai oferece quando o jogo roda publicado lá dentro. */
interface Host {
  use(name: 'downloads'): Promise<{ save(file: { filename: string; data: Blob }): Promise<unknown> } | null>
}

/**
 * Salva um arquivo gerado pelo jogo. Dentro do claude.ai o link de download comum é
 * bloqueado, então o pedido vai pela API da plataforma. Devolve false se a pessoa desistir.
 */
export async function saveFile(filename: string, data: Blob): Promise<boolean> {
  const host = (window as { claude?: Host }).claude
  if (host?.use) {
    const downloads = await host.use('downloads')
    if (!downloads) throw new Error('Download indisponível')
    try {
      await downloads.save({ filename, data })
      return true
    } catch (e) {
      if ((e as { code?: string }).code === 'declined') return false
      throw e
    }
  }
  const url = URL.createObjectURL(data)
  const link = document.createElement('a')
  link.href = url
  link.download = filename
  link.click()
  setTimeout(() => URL.revokeObjectURL(url), 10_000)
  return true
}
