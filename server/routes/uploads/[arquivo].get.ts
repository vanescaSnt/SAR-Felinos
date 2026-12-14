import { readFile } from 'node:fs/promises'
import {
  caminhoArquivoUpload,
  mimePorNomeArquivo
} from '~~/server/utils/uploads'

export default defineEventHandler(async (event) => {
  const nome = getRouterParam(event, 'arquivo')
  const caminho = caminhoArquivoUpload(nome)

  if (!caminho || !nome) {
    throw createError({ statusCode: 400, statusMessage: 'Arquivo inválido' })
  }

  try {
    const conteudo = await readFile(caminho)

    setResponseHeaders(event, {
      'Content-Type': mimePorNomeArquivo(nome),
      'Cache-Control': 'public, max-age=31536000, immutable',
      'X-Content-Type-Options': 'nosniff'
    })

    return send(event, conteudo)
  } catch (error) {
    if ((error as NodeJS.ErrnoException).code === 'ENOENT') {
      throw createError({
        statusCode: 404,
        statusMessage: 'Arquivo não encontrado'
      })
    }

    throw error
  }
})
