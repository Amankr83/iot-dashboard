window.onerror = function (message, source, lineno, colno, error) {
    const div = document.createElement('div');
    div.style.color = 'red';
    div.style.padding = '20px';
    div.style.background = 'white';
    div.style.position = 'fixed';
    div.style.top = '0';
    div.style.left = '0';
    div.style.zIndex = '9999';
    div.innerHTML = `<h1>Error</h1><pre>${message}\n${source}:${lineno}:${colno}\n${error?.stack}</pre>`;
    document.body.appendChild(div);
};

window.addEventListener('unhandledrejection', function (event) {
    const div = document.createElement('div');
    div.style.color = 'red';
    div.style.padding = '20px';
    div.style.background = 'white';
    div.style.position = 'fixed';
    div.style.top = '50%';
    div.style.left = '0';
    div.style.zIndex = '9999';
    div.innerHTML = `<h1>Unhandled Rejection</h1><pre>${event.reason}</pre>`;
    document.body.appendChild(div);
});

console.log('Error handler registered');
