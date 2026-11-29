-- Cover device-link foreign keys used by ownership checks and cascading cleanup.
create index if not exists child_device_links_child_profile_idx
  on learning.child_device_links (child_profile_id);

create index if not exists child_device_sessions_device_idx
  on learning.child_device_sessions (device_id);

create index if not exists device_link_requests_parent_idx
  on learning.device_link_requests (parent_id);

create index if not exists device_link_requests_device_idx
  on learning.device_link_requests (device_id);

create index if not exists device_link_requests_child_profile_idx
  on learning.device_link_requests (child_profile_id);
