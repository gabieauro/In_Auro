// Deixa o Node achar os módulos do jeito que o Next acha: sem ".js" no fim e com "@/" = src/.
import { register } from 'node:module';
register('./resolve.mjs', import.meta.url);
