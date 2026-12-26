-- Validate the complete public snapshot, including imports and historical restores.
-- Keep existing private drafts editable and historical snapshots immutable.
create function public.check_phone_display() returns trigger
language plpgsql set search_path = '' as $$
begin
  if exists (
    select 1 from jsonb_array_elements(new.snapshot->'contacts') contact
    cross join lateral jsonb_array_elements(contact->'numbers') line
    cross join lateral (select
      regexp_replace(line->>'display', '[ ().-]', '', 'g') as shown,
      line->>'dial' as dial) phone
    where shown !~ '^\+?[0-9]{3,15}$'
       or dial ~ '^\+?0+$'
       or regexp_replace(shown, '^\+63([1-9][0-9]{8,9})$', '0\1')
          <> regexp_replace(dial, '^\+63([1-9][0-9]{8,9})$', '0\1')
  ) then
    raise exception 'Display number must match the phone number to dial' using errcode='22023';
  end if;
  return new;
end;
$$;
revoke execute on function public.check_phone_display() from public, anon, authenticated;
create trigger check_phone_display before insert or update on public.publications
for each row when (new.current) execute function public.check_phone_display();
