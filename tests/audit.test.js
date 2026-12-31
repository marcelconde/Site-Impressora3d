import { test } from 'node:test';
import assert from 'node:assert/strict';
import { DatabaseSync } from 'node:sqlite';
import { readFileSync, readdirSync } from 'node:fs';
import worker from '../worker/index.js';

const read = path => readFileSync(new URL(`../worker/${path}`,import.meta.url),'utf8');
const migrations = () => readdirSync(new URL('../worker/migrations/',import.meta.url)).filter(f=>f.endsWith('.sql')).sort();
// A consulta é restrita à conta principal, definida no Worker.
const owner = read('index.js').match(/me\.email !== '([^']+)'/)[1];

function database() {
  const sqlite = new DatabaseSync(':memory:');
  sqlite.exec(read('schema.sql'));
  for (const file of migrations()) sqlite.exec(read(`migrations/${file}`));
  return sqlite;
}
function client(sqlite,email) {
  sqlite.prepare("INSERT INTO users(id,email,name,password_hash,password_salt,role) VALUES(1,?,'Admin','x','x','admin')").run(email);
  sqlite.exec("INSERT INTO sessions(token,user_id,expires_at) VALUES('admin',1,9999999999)");
  const DB = { prepare(sql) {
    let args=[];
    return {
      bind(...values){args=values;return this;},
      async first(){return sqlite.prepare(sql).get(...args)||null;},
      async all(){return {results:sqlite.prepare(sql).all(...args)};},
      async run(){const r=sqlite.prepare(sql).run(...args);return {meta:{changes:Number(r.changes),last_row_id:Number(r.lastInsertRowid)}};},
    };
  }};
  return (path,method='GET',body) => worker.fetch(new Request(`https://api.forgecon.com.br${path}`,{
    method,headers:{'Content-Type':'application/json',Authorization:'Bearer admin','CF-Connecting-IP':'192.0.2.1','User-Agent':'teste'},
    body:body?JSON.stringify(body):undefined,
  }),{DB});
}

test('a new database records audit entries and lists them newest first',async()=>{
  const sqlite=database(),api=client(sqlite,owner);
  assert.equal((await api('/auth/audit-logs','POST',{action:'primeira',entity:'products',entityId:'7',details:{nome:'Vaso'}})).status,201);
  assert.equal((await api('/auth/logout','POST')).status,200);
  sqlite.exec("INSERT INTO sessions(token,user_id,expires_at) VALUES('admin',1,9999999999)");
  const res=await api('/auth/audit-logs');
  assert.equal(res.status,200);
  const {logs}=await res.json();
  assert.deepEqual(logs.map(l=>l.action),['logout','primeira']);
  assert.equal(logs[1].user_id,1);assert.equal(logs[1].user_name,'Admin');
  assert.equal(logs[1].entity,'products');assert.equal(logs[1].entity_id,'7');
  assert.deepEqual(JSON.parse(logs[1].details),{nome:'Vaso'});
  assert.equal(logs[1].ip_address,'192.0.2.1');assert.equal(logs[1].user_agent,'teste');
  assert.match(logs[1].created_at,/^\d{4}-\d{2}-\d{2} \d{2}:\d{2}:\d{2}$/);
});

test('audit entries remain restricted to the main account',async()=>{
  assert.equal((await client(database(),'outro@example.com')('/auth/audit-logs')).status,403);
});

test('the audit migration preserves the table created by hand in production',()=>{
  const sqlite=new DatabaseSync(':memory:');
  // Estrutura de produção, conferida em 2026-12-31.
  sqlite.exec(`CREATE TABLE audit_logs (   id INTEGER PRIMARY KEY AUTOINCREMENT,   user_id INTEGER,   user_email TEXT,   user_name TEXT,   action TEXT NOT NULL,   entity TEXT NOT NULL,   entity_id TEXT,   details TEXT,   ip_address TEXT,   user_agent TEXT,   created_at DATETIME DEFAULT CURRENT_TIMESTAMP );
    CREATE INDEX idx_audit_logs_action ON audit_logs(action);
    CREATE INDEX idx_audit_logs_created_at ON audit_logs(created_at DESC);
    CREATE INDEX idx_audit_logs_user_email ON audit_logs(user_email);
    INSERT INTO audit_logs(id,action,entity,created_at) VALUES(359,'login','auth','2026-06-01 10:00:00'),(360,'logout','auth','2026-06-01 11:00:00');`);
  const objects=db=>db.prepare("SELECT type,name,sql FROM sqlite_master WHERE tbl_name='audit_logs' ORDER BY name").all();
  const rows=()=>sqlite.prepare('SELECT * FROM audit_logs ORDER BY id').all();
  const before={objects:objects(sqlite),rows:rows()};
  sqlite.exec(read('migrations/0004_audit_logs.sql'));
  assert.deepEqual({objects:objects(sqlite),rows:rows()},before);
  // Um banco novo recebe as mesmas colunas e índices.
  const columns=db=>db.prepare('PRAGMA table_info(audit_logs)').all();
  const fresh=database();
  assert.deepEqual(columns(fresh),columns(sqlite));
  assert.deepEqual(objects(fresh).map(o=>o.name),before.objects.map(o=>o.name));
});
