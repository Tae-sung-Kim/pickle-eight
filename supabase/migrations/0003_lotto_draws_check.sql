-- 당첨번호는 1~45, null 없음. 기존 행은 검사하지 않고(not valid) 새로 쓰는 행만 검사한다.
-- 기존 행까지 확인하려면: alter table public.lotto_draws validate constraint lotto_draws_numbers_range;
alter table public.lotto_draws
  add constraint lotto_draws_numbers_range
  check (
    array_position(numbers, null) is null
    and 1 <= all (numbers)
    and 45 >= all (numbers)
    and bonus_number between 1 and 45
  ) not valid;
