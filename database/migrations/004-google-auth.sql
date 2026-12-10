USE mam_tri_thuc;

ALTER TABLE parents
  ADD COLUMN google_sub VARCHAR(255) CHARACTER SET ascii COLLATE ascii_bin NULL,
  ADD UNIQUE KEY parents_google_sub_unique (google_sub);
