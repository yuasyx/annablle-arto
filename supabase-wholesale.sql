-- POD PLATIEM: переход на оптовый магазин «Трусики» и «Тапки».
-- Выполнить один раз в Supabase: SQL Editor -> New query -> вставить -> Run.
-- Ничего не удаляет: старые товары белья просто не показываются на сайте,
-- потому что сайт выводит только категории разделов 'trusiki' и 'tapki'.

-- 1. Раздел у категории (если колонки ещё нет)
alter table categories add column if not exists section text;

-- 2. Оптовые цены и минимальный заказ у товара
--    price     — розничная цена (как и раньше)
--    price_10  — цена за штуку от 10 шт одной модели
--    price_20  — цена за штуку от 20 шт одной модели
--    min_qty   — свой минимальный заказ модели (пусто = 10 шт)
alter table products add column if not exists price_10 integer;
alter table products add column if not exists price_20 integer;
alter table products add column if not exists min_qty integer;

-- 3. Категории новых разделов (подкатегории можно добавить так же, указав section)
insert into categories (name, slug, section) values
  ('Трусики', 'opt-trusiki', 'trusiki'),
  ('Тапки', 'opt-tapki', 'tapki')
on conflict (slug) do update set section = excluded.section;

-- 4. Размер в позиции заказа: длинные размеры вида «36-37» / «170-176»
alter table order_items alter column size type text;
