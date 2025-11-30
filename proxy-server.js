const http = require('http');
const https = require('https');
const { URL } = require('url');

const PORT = 8888;

const server = http.createServer((req, res) => {
  res.writeHead(200);
  res.end('Proxy server running');
});

server.on('connect', (req, clientSocket, head) => {
  const { hostname, port } = new URL(`http://${req.url}`);

  const serverSocket = require('net').connect(port || 443, hostname, () => {
    clientSocket.write('HTTP/1.1 200 Connection Established\r\n\r\n');
    serverSocket.write(head);
    serverSocket.pipe(clientSocket);
    clientSocket.pipe(serverSocket);
  });

  serverSocket.on('error', (err) => {
    console.error('Server socket error:', err.message);
    clientSocket.end();
  });

  clientSocket.on('error', (err) => {
    console.error('Client socket error:', err.message);
    serverSocket.end();
  });
});

server.listen(PORT, '0.0.0.0', () => {
  console.log(`Proxy server running on port ${PORT}`);
});
