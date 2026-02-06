import {sql} from '../database/db.js'

sql`
  SELECT table_schema, column_name, data_type 
  FROM information_schema.columns 
  WHERE table_name = 'videos';
`.then((result) => {
    console.log(result)
    return sql.end()
}).catch(err => {
    console.error(err)
    return sql.end()
})
