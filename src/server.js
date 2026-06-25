import 'dotenv/config';
import { createApp } from './app.js';
import { connectDatabase } from './config/database.js';
import { createMemoryStore } from './repositories/memoryStore.js';

const PORT = process.env.PORT || 3000;
const useMemoryStore = process.env.USE_MEMORY_STORE === 'true';

try {
  if (useMemoryStore) {
    const app = createApp({
      store: createMemoryStore({ seed: true }),
      databaseLabel: 'memory-test-mode-with-seed'
    });
    app.listen(PORT, () => {
      console.log(`Proyecto 5 noSQL Movies API arrancado en http://localhost:${PORT} con almacenamiento temporal de pruebas`);
    });
  } else {
    await connectDatabase();
    const app = createApp();
    app.listen(PORT, () => {
      console.log(`Proyecto 5 noSQL Movies API arrancado en http://localhost:${PORT} con MongoDB`);
    });
  }
} catch (error) {
  console.error('No se pudo arrancar el proyecto:', error.message);
  process.exit(1);
}
