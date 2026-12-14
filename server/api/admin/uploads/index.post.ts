import {
  LIMITE_UPLOAD_BYTES,
  detectarFormatoImagem,
  salvarFoto
} from '~~/server/utils/uploads'

export default defineAuthorizedHandler(['FUNCIONARIO'], async (event) => {
  const partes = await readMultipartFormData(event)
  const arquivo = partes?.find((parte) => parte.name === 'file')

  if (!arquivo?.data?.length) {
    throw createError({
      statusCode: 422,
      statusMessage: 'Envie uma imagem no campo file'
    })
  }

  if (arquivo.data.length > LIMITE_UPLOAD_BYTES) {
    throw createError({
      statusCode: 413,
      statusMessage: 'A imagem deve ter no máximo 2 MB'
    })
  }

  const formato = detectarFormatoImagem(arquivo.data)

  if (!formato) {
    throw createError({
      statusCode: 415,
      statusMessage: 'Formato inválido. Use JPG, PNG ou WebP.'
    })
  }

  return salvarFoto(arquivo.data, formato)
})
