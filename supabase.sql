-- Run in a dedicated Supabase project. Replace the owner email if needed.
create table public.site(id int primary key check(id=1),content jsonb,version int not null default 0);
insert into public.site(id) values(1);
create table public.metrics(day date,kind text,label text,total bigint default 0,primary key(day,kind,label));
alter table public.site enable row level security;
alter table public.metrics enable row level security;
create function public.is_owner() returns boolean language sql stable security definer set search_path='' as $$
select exists(select 1 from auth.users u join auth.identities i on i.user_id=u.id where u.id=auth.uid() and i.provider='google' and lower(i.identity_data->>'email')='dhanush.cseiot@gmail.com' and i.identity_data->>'email_verified'='true' and u.email_confirmed_at is not null)
$$;
create function public.can_publish() returns boolean language sql stable set search_path='' as $$
select public.is_owner() and (auth.jwt()->>'aal')='aal2'
$$;
revoke all on function public.is_owner(),public.can_publish() from public,anon;
grant execute on function public.is_owner(),public.can_publish() to authenticated;
revoke all on public.site,public.metrics from public,anon,authenticated;
grant select on public.site to anon,authenticated;
grant update(content,version) on public.site to authenticated;
grant select on public.metrics to authenticated;
create policy public_read on public.site for select to anon,authenticated using(true);
create policy owner_edit on public.site for update to authenticated using(public.can_publish()) with check(public.can_publish());
create policy private_stats on public.metrics for select to authenticated using(public.can_publish());
create function public.count_event(kind text,label text default '') returns void language plpgsql security definer set search_path='' as $$
begin
if $1 in ('visit','daily visitor','device','country','project','download','link','contact') and length($2)<=100 then
insert into public.metrics values((now() at time zone 'UTC')::date,$1,$2,1) on conflict on constraint metrics_pkey do update set total=public.metrics.total+1;
end if;
end; $$;
revoke all on function public.count_event(text,text) from public;
grant execute on function public.count_event(text,text) to anon,authenticated;
insert into storage.buckets(id,name,public,file_size_limit,allowed_mime_types)
values('portfolio','portfolio',true,6291456,array['application/pdf','image/jpeg','image/png','image/webp']);
create policy owner_upload on storage.objects for insert to authenticated with check(bucket_id='portfolio' and public.can_publish());
