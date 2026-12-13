export default defineAuthorizedHandler(
  ['CLIENTE', 'FUNCIONARIO'],
  (_event, user) => ({ user })
)
