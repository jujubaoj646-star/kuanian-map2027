// Cloudflare Pages _worker.js (Advanced Mode)
// /api/time 返回服务器 UTC 毫秒时间，供前端校准零点倒计时；其余请求原样交给静态资产。
export default {
  async fetch(request, env) {
    const url = new URL(request.url);
    if (url.pathname === '/api/time') {
      return new Response(JSON.stringify({ now: Date.now() }), {
        headers: {
          'content-type': 'application/json; charset=utf-8',
          'cache-control': 'no-store, max-age=0',
          'access-control-allow-origin': '*'
        }
      });
    }
    return env.ASSETS.fetch(request);
  }
};
