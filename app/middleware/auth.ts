export default defineNuxtRouteMiddleware((to) => {
  const { loggedIn, user } = useUserSession()

  if (!loggedIn.value) {
    return navigateTo(`/login?redirect=${encodeURIComponent(to.fullPath)}`)
  }

  const role = to.meta.role
  const current = user.value

  if (role === 'CLIENTE' && current?.tipo !== 'CLIENTE') {
    return navigateTo('/')
  }

  if (role === 'FUNCIONARIO' && current?.tipo !== 'FUNCIONARIO') {
    return navigateTo('/')
  }

  if (
    role === 'ADMIN' &&
    !(current?.tipo === 'FUNCIONARIO' && current.admin)
  ) {
    return navigateTo('/admin')
  }
})
