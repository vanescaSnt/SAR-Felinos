import { randomUUID } from 'node:crypto'
import { mkdir, unlink, writeFile } from 'node:fs/promises'
import { extname, join, resolve } from 'node:path'

export const LIMITE_UPLOAD_BYTES = 2 * 1024 * 1024

const formatos = {
  jpg: { mime: 'image/jpeg', extensao: 'jpg' },
  png: { mime: 'image/png', extensao: 'png' },
  webp: { mime: 'image/webp', extensao: 'webp' }
} as const

export type FormatoImagem = keyof typeof formatos

const nomeArquivoRegex =
  /^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}\.(jpg|png|webp)$/

const assinaturaPng = Buffer.from([0x89, 0x50, 0x4e, 0x47, 0x0d, 0x0a, 0x1a, 0x0a])

export function diretorioUploads() {
  return resolve(process.cwd(), process.env.UPLOAD_DIR?.trim() || '.data/uploads')
}

export function detectarFormatoImagem(buffer: Buffer): FormatoImagem | null {
  if (
    buffer.length >= 3 &&
    buffer[0] === 0xff &&
    buffer[1] === 0xd8 &&
    buffer[2] === 0xff
  ) {
    return 'jpg'
  }

  if (buffer.length >= 8 && buffer.subarray(0, 8).equals(assinaturaPng)) {
    return 'png'
  }

  if (
    buffer.length >= 12 &&
    buffer.toString('ascii', 0, 4) === 'RIFF' &&
    buffer.toString('ascii', 8, 12) === 'WEBP'
  ) {
    return 'webp'
  }

  return null
}

export async function salvarFoto(buffer: Buffer, formato: FormatoImagem) {
  const diretorio = diretorioUploads()
  await mkdir(diretorio, { recursive: true })

  const nome = `${randomUUID()}.${formatos[formato].extensao}`
  await writeFile(join(diretorio, nome), buffer)

  return { caminho: `/uploads/${nome}` }
}

export function caminhoArquivoUpload(nome: string | undefined) {
  if (!nome || !nomeArquivoRegex.test(nome)) {
    return null
  }

  return join(diretorioUploads(), nome)
}

export function mimePorNomeArquivo(nome: string) {
  const extensao = extname(nome).slice(1).toLowerCase() as FormatoImagem

  return formatos[extensao]?.mime ?? 'application/octet-stream'
}

export async function removerArquivoUpload(foto: string | null | undefined) {
  if (!foto?.startsWith('/uploads/')) {
    return
  }

  const caminho = caminhoArquivoUpload(foto.slice('/uploads/'.length))

  if (!caminho) {
    return
  }

  try {
    await unlink(caminho)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code !== 'ENOENT') {
      console.warn(`[uploads] Não foi possível remover ${caminho}`, error)
    }
  }
}
