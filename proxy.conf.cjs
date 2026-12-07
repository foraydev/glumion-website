module.exports = {
  '/api/exports': {
    target: 'https://glumion-archipelago.foraygamedev.workers.dev',
    secure: true,
    changeOrigin: true,
    onProxyReq: proxyRequest => {
      proxyRequest.removeHeader('origin');
    }
  }
};
