-- Allow the additional Module 4 questions while retaining all earlier progress IDs and limits.

create or replace function private.faa107_quiz_question_count(module_id text)
returns integer
language sql
immutable
set search_path = ''
as $$
  select case module_id
    when '1' then 10 when '2' then 12 when '3' then 5 when '4' then 10
    when '5' then 5 when '6' then 5 when '7' then 7 when '8' then 5
    when '9' then 5 when '10' then 5 when '11' then 4 else null end
$$;

create or replace function private.faa107_flashcard_ids(module_id text)
returns text[]
language sql
immutable
set search_path = ''
as $$
  select case module_id
    when '1' then array['fc-1-ftn','fc-1-uag','fc-1-pass','fc-1-iacra','fc-1-laanc','fc-1-vlos','fc-1-certificate-age','fc-1-recency','fc-1-retest']
    when '2' then array['fc-2-400','fc-2-speed','fc-2-night','fc-2-waiver','fc-2-remote-id','fc-2-remote-id-vlos','fc-2-moving-vehicles']
    when '3' then array['fc-3-classb','fc-3-classc','fc-3-surface-e','fc-3-classg','fc-3-mtr','fc-3-tfr']
    when '4' then array['fc-4-dashed-magenta','fc-4-dashed-blue','fc-4-shelf-label','fc-4-mef','fc-4-obstacle-label','fc-4-airport-color']
    when '5' then array['fc-5-ctaf','fc-5-unicom','fc-5-traffic-pattern','fc-5-beacon-civilian','fc-5-multicom','fc-5-papi']
    when '6' then array['fc-6-metar','fc-6-taf','fc-6-density-altitude','fc-6-visibility-min','fc-6-thunderstorm-stages','fc-6-fog-types']
    when '7' then array['fc-7-rth','fc-7-battery-storage','fc-7-lost-link','fc-7-emergency-priority','fc-7-flight-modes','fc-7-tailwind-risk','fc-7-weight-balance','fc-7-emergency-deviation']
    when '8' then array['fc-8-decide','fc-8-pave','fc-8-hazardous-5','fc-8-imsafe','fc-8-anti-authority','fc-8-invulnerability']
    when '9' then array['fc-9-alcohol-8hr','fc-9-empty-myopia','fc-9-hypoxia-types','fc-9-autokinesis','fc-9-fatigue-cure']
    when '10' then array['fc-10-condition-safe','fc-10-prop-replace','fc-10-firmware-test','fc-10-postflight','fc-10-wear-items']
    when '11' then array['fc-11-passing-score','fc-11-three-pass','fc-11-topic-weight','fc-11-exam-traps']
    else array[]::text[] end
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
    when 'phys' then 6 when 'reg' then 21 when 'strat' then 2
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
    or flagged_value <> pg_catalog.trunc(flagged_value) or total_value < 1 or total_value > 180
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
