export async function getOAuthToken(): Promise<string> {
  return new Promise((resolve, reject) => {
    const timeout = setTimeout(() => {
      window.removeEventListener('message', handleMessage);
      reject(new Error('OAuth token request timed out'));
    }, 10000);

    const handleMessage = (event: MessageEvent) => {
      if (event.data?.type === 'OAUTH_TOKEN_RESPONSE') {
        window.removeEventListener('message', handleMessage);
        clearTimeout(timeout);
        if (event.data.error) {
          reject(new Error(event.data.error));
        } else {
          resolve(event.data.token);
        }
      }
    };

    window.addEventListener('message', handleMessage);
    window.parent.postMessage({ type: 'GET_OAUTH_TOKEN' }, '*');
  });
}
