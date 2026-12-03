-- Apply before deploying the API that writes these fields. Existing media remain unchanged.
begin;

alter table public.media
  add column social_views bigint,
  add column social_likes bigint,
  add column social_comments bigint,
  add column social_saves bigint;

alter table public.media
  add constraint media_social_views_valid check (social_views between 0 and 9007199254740991),
  add constraint media_social_likes_valid check (social_likes between 0 and 9007199254740991),
  add constraint media_social_comments_valid check (social_comments between 0 and 9007199254740991),
  add constraint media_social_saves_valid check (social_saves between 0 and 9007199254740991),
  add constraint media_social_metrics_video_only check (
    type = 'video' or
    (social_views is null and social_likes is null and social_comments is null and social_saves is null)
  );

comment on column public.media.social_views is 'Owner-reported social post views; NULL means not provided.';
comment on column public.media.social_likes is 'Owner-reported social post likes; NULL means not provided.';
comment on column public.media.social_comments is 'Owner-reported social post comments; NULL means not provided.';
comment on column public.media.social_saves is 'Owner-reported social post saves; NULL means not provided.';

commit;
