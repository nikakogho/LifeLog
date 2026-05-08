import { createLifeLogApp } from './app';

const port = Number(process.env.LIFELOG_API_PORT ?? 4174);
const host = '127.0.0.1';

createLifeLogApp().listen(port, host, () => {
  console.log(`LifeLog API listening at http://${host}:${port}`);
});
