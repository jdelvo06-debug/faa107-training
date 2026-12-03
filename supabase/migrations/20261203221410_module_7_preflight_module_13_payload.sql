-- Allow new preflight quiz and payload exam questions alongside existing progress.

create or replace function private.faa107_quiz_question_count(module_id text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case module_id
    when '1' then 10 when '2' then 12 when '3' then 5 when '4' then 10
    when '5' then 5 when '6' then 5 when '7' then 10 when '8' then 5
    when '9' then 5 when '10' then 5 when '11' then 4 else null end
$$;

create or replace function private.faa107_valid_question_id(candidate text)
returns boolean
language plpgsql
immutable
set search_path = ''
as $$
declare
  prefix text;
  item_number integer;
  maximum integer;
begin
  if candidate ~ '^m([1-9]|10|11)-q[1-9][0-9]*$' then
    prefix := pg_catalog.split_part(candidate, '-', 1);
    item_number := pg_catalog.substr(pg_catalog.split_part(candidate, '-', 2), 2)::integer;
    maximum := private.faa107_quiz_question_count(pg_catalog.substr(prefix, 2));
    return maximum is not null and item_number between 1 and maximum;
  end if;
  if candidate !~ '^exam-(adm|airspace|chart|maint|ops|performance|phys|reg|strat|weather)-[1-9][0-9]*$' then
    return false;
  end if;
  prefix := pg_catalog.split_part(candidate, '-', 2);
  item_number := pg_catalog.split_part(candidate, '-', 3)::integer;
  maximum := case prefix
    when 'adm' then 7 when 'airspace' then 15 when 'chart' then 5
    when 'maint' then 5 when 'ops' then 15 when 'performance' then 16
    when 'phys' then 6 when 'reg' then 23 when 'strat' then 2
    when 'weather' then 15 end;
  return item_number between 1 and maximum;
exception when others then
  return false;
end;
$$;

create or replace function private.faa107_normalize_exam_attempt(candidate jsonb)
returns jsonb
language plpgsql
volatile
set search_path = ''
as $$
declare
  score_value numeric;
  total_value numeric;
  flagged_value numeric;
  topic_scores jsonb;
  review_value jsonb := null;
  result jsonb;
begin
  if pg_catalog.jsonb_typeof(candidate) <> 'object'
    or pg_catalog.jsonb_typeof(candidate -> 'id') <> 'string'
    or (candidate ->> 'id') !~ '^[0-9a-f]{8}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{4}-[0-9a-f]{12}$'
    or not private.faa107_valid_timestamp(candidate ->> 'completedAt')
    or pg_catalog.jsonb_typeof(candidate -> 'score') <> 'number'
    or pg_catalog.jsonb_typeof(candidate -> 'total') <> 'number'
    or pg_catalog.jsonb_typeof(candidate -> 'passed') <> 'boolean'
    or pg_catalog.jsonb_typeof(candidate -> 'flaggedCount') <> 'number' then return null; end if;
  score_value := (candidate ->> 'score')::numeric;
  total_value := (candidate ->> 'total')::numeric;
  flagged_value := (candidate ->> 'flaggedCount')::numeric;
  if score_value <> pg_catalog.trunc(score_value) or total_value <> pg_catalog.trunc(total_value)
    or flagged_value <> pg_catalog.trunc(flagged_value) or total_value < 1 or total_value > 185
    or score_value < 0 or score_value > total_value or flagged_value < 0 or flagged_value > total_value then return null; end if;
  topic_scores := private.faa107_normalize_topic_scores(candidate -> 'topicScores');
  if topic_scores is null then return null; end if;
  if candidate ? 'review' then
    if pg_catalog.jsonb_typeof(candidate -> 'review') <> 'array'
      or pg_catalog.jsonb_array_length(candidate -> 'review') > total_value then return null; end if;
    select coalesce(pg_catalog.jsonb_agg(normalized order by (normalized ->> 'questionNumber')::integer, normalized ->> 'sourceQuestionId'), '[]'::jsonb)
    into review_value
    from (
      select private.faa107_normalize_review_item(item, total_value::integer) as normalized
      from pg_catalog.jsonb_array_elements(candidate -> 'review') item
    ) items;
    if exists (
      select 1 from pg_catalog.jsonb_array_elements(candidate -> 'review') item
      where private.faa107_normalize_review_item(item, total_value::integer) is null
    ) then return null; end if;
  end if;
  result := pg_catalog.jsonb_build_object(
    'id', candidate ->> 'id', 'score', score_value::bigint, 'total', total_value::bigint,
    'passed', (candidate ->> 'passed')::boolean, 'topicScores', topic_scores,
    'completedAt', candidate ->> 'completedAt', 'flaggedCount', flagged_value::bigint
  );
  if candidate ->> 'variant' in ('faa_timed','practice_drill','legacy_timed') then
    result := result || pg_catalog.jsonb_build_object('variant', candidate ->> 'variant');
  end if;
  if review_value is not null then result := result || pg_catalog.jsonb_build_object('review', review_value); end if;
  return result;
exception when others then
  return null;
end;
$$;
