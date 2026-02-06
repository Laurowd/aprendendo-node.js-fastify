import {sql} from '../database/db.js'

sql`DROP TABLE IF EXISTS videos`.then(() => {
  console.log('Tabela apagada')
  return sql`
    CREATE TABLE videos (
        id TEXT PRIMARY KEY,
        title VARCHAR(255) NOT NULL,
        description TEXT,
        duration INTEGER
    );
  `
}).then(async () => {
    console.log('tabela criada')
    await sql.end()
})
