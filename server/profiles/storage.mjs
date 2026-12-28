import {DatabaseSync} from 'node:sqlite'
import {dirname,relative,resolve,isAbsolute,sep} from 'node:path'
import {mkdirSync,realpathSync,existsSync} from 'node:fs'

export function sqliteProfiles(root,local){
  const file=resolve(process.env.TYPO_DB||'.tmp/profiles.sqlite')
  if(local&&!process.env.TYPO_DB)mkdirSync(dirname(file),{recursive:true,mode:0o700})
  // Refuse to create the database under the public assets, including linked folders.
  const parent=realpathSync(dirname(file))
  for(const candidate of existsSync(file)?[parent,realpathSync(file)]:[parent]){
   const rel=relative(root,candidate)
   if(!isAbsolute(rel)&&rel!=='..'&&!rel.startsWith('..'+sep))throw Error('Keep TYPO_DB outside dist.')
  }
  const db=new DatabaseSync(file)
  db.exec(`PRAGMA journal_mode=WAL;
  CREATE TABLE IF NOT EXISTS accounts (
   name TEXT PRIMARY KEY, salt BLOB NOT NULL, verifier BLOB NOT NULL,
   revision INTEGER NOT NULL, envelope TEXT NOT NULL
  ) STRICT`)
  const lookup=db.prepare('SELECT * FROM accounts WHERE name=?')
  const insert=db.prepare('INSERT OR IGNORE INTO accounts VALUES(?,?,?,1,?)')
  const save=db.prepare('UPDATE accounts SET revision=?,envelope=? WHERE name=? AND revision=?')
  return {
    get:name=>lookup.get(name),
    create:(name,salt,verifier,text)=>insert.run(name,salt,verifier,text).changes===1,
    update:(name,revision,text)=>save.run(revision,text,name,revision-1).changes===1
  }
}

export async function postgresProfiles(connectionString){
  const {Pool}=await import('pg')
  const url=new URL(connectionString)
  if(!['postgres:','postgresql:'].includes(url.protocol))throw Error('Expected a PostgreSQL URL.')
  // Configure TLS directly, independent of driver defaults and URL options.
  url.search=''
  const pool=new Pool({connectionString:url.href,ssl:{rejectUnauthorized:true},
    max:5,connectionTimeoutMillis:15000,idleTimeoutMillis:30000,query_timeout:20000})
  pool.on('error',()=>console.error('Profile database connection dropped'))
  // Fail deployment before accepting traffic if the schema or credentials are unavailable.
  try{
    await pool.query('SELECT name,salt,verifier,revision,envelope FROM typo.accounts LIMIT 0')
  }catch{
    await pool.end()
    throw Error('Cannot open typo.accounts. Check the Neon schema, role and connection.')
  }
  return {
    async get(name){
      const result=await pool.query('SELECT salt,verifier,envelope FROM typo.accounts WHERE name=$1',[name])
      return result.rows[0]
    },
    async create(name,salt,verifier,text){
      const result=await pool.query(`INSERT INTO typo.accounts(name,salt,verifier,revision,envelope)
        VALUES ($1,$2,$3,1,$4) ON CONFLICT (name) DO NOTHING`,[name,salt,verifier,text])
      return result.rowCount===1
    },
    async update(name,revision,text){
      const result=await pool.query(`UPDATE typo.accounts SET revision=$2,envelope=$3
        WHERE name=$1 AND revision=$4`,[name,revision,text,revision-1])
      return result.rowCount===1
    }
  }
}
