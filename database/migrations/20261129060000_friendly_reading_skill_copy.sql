do $$
begin
  if (select count(*) from learning.skills where code in ('TV-RC-01', 'TV-RC-02', 'TV-RC-03')) <> 3 then
    raise exception 'reading_skill_copy_requires_three_skills';
  end if;
end;
$$;

update learning.skills
set name = case code
    when 'TV-RC-01' then 'Tìm chi tiết trong bài đọc'
    when 'TV-RC-02' then 'Hiểu nghĩa của từ'
    when 'TV-RC-03' then 'Tìm ý chính của đoạn'
  end,
  description = case code
    when 'TV-RC-01' then 'Đọc và tìm người, vật, việc hoặc nơi chốn được nhắc đến.'
    when 'TV-RC-02' then 'Dựa vào câu xung quanh để hiểu một từ có nghĩa gì.'
    when 'TV-RC-03' then 'Tìm điều quan trọng nhất mà đoạn văn muốn kể.'
  end
where code in ('TV-RC-01', 'TV-RC-02', 'TV-RC-03');
