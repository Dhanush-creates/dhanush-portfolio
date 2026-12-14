import { PGlite } from "@electric-sql/pglite";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
const db = new PGlite();
await db.exec(`create role anon;create role authenticated;
create schema auth;create schema storage;
create table auth.users(id int,email_confirmed_at timestamptz);
create table auth.identities(user_id int,provider text,identity_data jsonb);
create table storage.objects(bucket_id text);
alter table storage.objects enable row level security;
create table storage.buckets(id text,name text,public boolean,file_size_limit int,allowed_mime_types text[]);
grant usage on schema auth,storage to authenticated,anon;
grant insert on storage.objects to authenticated;
create function auth.uid() returns int language sql as $$select current_setting('test.uid')::int$$;
create function auth.jwt() returns jsonb language sql as $$select jsonb_build_object('aal',current_setting('test.aal'))$$;
insert into auth.users values(1,now()),(2,now());
insert into auth.identities values(1,'google','{"email":"dhanush.cseiot@gmail.com","email_verified":true}'),(2,'google','{"email":"other@example.com","email_verified":true}');`);
await db.exec(readFileSync("supabase.sql", "utf8"));
await db.exec(
  "set role anon;select * from site;select count_event('visit');select count_event('visit')",
);
const edit = "update site set version=1 returning version";
const read = "select total from metrics";
const upload = "insert into storage.objects values('portfolio')";
for (const q of [edit, read, upload]) await assert.rejects(db.query(q));
for (const [id, aal, allowed] of [
  [1, 1, false],
  [2, 2, false],
  [1, 2, true],
]) {
  await db.exec(
    "set role authenticated;set test.uid='" +
      id +
      "';set test.aal='aal" +
      aal +
      "'",
  );
  assert.equal((await db.query(edit)).rows.length, Number(allowed));
  assert.equal((await db.query(read)).rows.length, Number(allowed));
  if (allowed) {
    await db.query(upload);
    assert.equal(Number((await db.query(read)).rows[0].total), 2);
  } else await assert.rejects(db.query(upload));
}
console.log(
  "SQL passed with simulated Supabase identities and assurance levels",
);
await db.close();
