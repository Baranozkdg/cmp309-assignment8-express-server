const output = document.getElementById('responseOutput');
const buttons = document.querySelectorAll('button[data-endpoint]');

async function tryRoute(button) {
  const endpoint = button.dataset.endpoint;
  const method = button.dataset.method || 'GET';

  output.textContent = `Sending ${method} ${endpoint}...`;
  buttons.forEach((item) => {
    item.disabled = true;
  });

  try {
    const response = await fetch(endpoint, { method });
    const contentType = response.headers.get('content-type') || '(none)';
    const rawBody = await response.text();

    let displayBody = rawBody;
    if (contentType.includes('application/json')) {
      try {
        displayBody = JSON.stringify(JSON.parse(rawBody), null, 2);
      } catch (parseError) {
        displayBody = rawBody;
      }
    }

    output.textContent = [
      `${method} ${endpoint}`,
      `Status: ${response.status} ${response.statusText}`,
      `Content-Type: ${contentType}`,
      '',
      displayBody,
    ].join('\n');
  } catch (error) {
    output.textContent = [
      `${method} ${endpoint}`,
      'The request could not be completed.',
      `Error: ${error.message}`,
    ].join('\n');
  } finally {
    buttons.forEach((item) => {
      item.disabled = false;
    });
  }
}

buttons.forEach((button) => {
  button.addEventListener('click', () => {
    tryRoute(button);
  });
});
