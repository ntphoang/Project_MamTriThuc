import { createServer } from 'node:http';
import { environment } from './config/environment.ts';
import { closeDatabasePool } from './database/database-pool.ts';
import { handleRequest } from './http/request-handler.ts';

const server = createServer((request, response) => {
  void handleRequest(request, response);
});
server.listen(environment.port, environment.host, () => {
  console.info(
    `API listening at http://${environment.host}:${environment.port}`,
  );
});
for (const signal of ['SIGINT', 'SIGTERM'] as const) {
  process.once(signal, () => {
    const timeout = setTimeout(() => process.exit(1), 10000);
    timeout.unref();
    server.close(() => {
      void closeDatabasePool()
        .then(() => process.exit(0))
        .catch(() => process.exit(1));
    });
  });
}
