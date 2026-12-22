// Erros do servidor (páginas e rotas de API) vão para os logs da Vercel num formato fácil de filtrar.
const cleanPath = p => String(p || '').replace(/\/r\/[^/?#]+/g, '/r/[link]').replace(/[?#].*$/, '');

export function register() {}

export async function onRequestError(error, request, context) {
  console.error('[in-auro] erro-no-servidor', JSON.stringify({
    message: String(error?.message || error).slice(0, 500),
    digest: error?.digest || '',
    method: request?.method,
    path: cleanPath(request?.path),
    route: context?.routePath,
    type: context?.routeType,
  }));
}
