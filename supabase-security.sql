-- POD PLATIEM: закрываем запись в базу и хранилище для посторонних.
-- Товары, цвета, размеры, настройки и заявки пишет только сервер сайта (service_role),
-- ему политики не нужны. Чтение витрины остаётся открытым. Данные не меняются.

-- Товары
drop policy if exists "Allow insert products" on public.products;
drop policy if exists "Allow update products" on public.products;
drop policy if exists "Allow delete products" on public.products;

-- Размеры
drop policy if exists "Public write product_variants" on public.product_variants;
drop policy if exists "Allow insert variants" on public.product_variants;
drop policy if exists "Allow update variants" on public.product_variants;
drop policy if exists "Allow delete variants" on public.product_variants;

-- Цвета и настройки сайта
drop policy if exists "Public write product_colors" on public.product_colors;
drop policy if exists "Public write site_settings" on public.site_settings;

-- Заявки создаёт сервер (/api/orders)
drop policy if exists "Anyone can create orders" on public.orders;
drop policy if exists "Anyone can create order items" on public.order_items;

-- Хранилище фото: загрузка, замена, удаление и просмотр списка файлов.
-- Сами фото открываются по ссылкам, потому что бакет публичный.
drop policy if exists "Public upload product-images" on storage.objects;
drop policy if exists "Allow public uploads 16wiy3a_0" on storage.objects;
drop policy if exists "Public update product-images" on storage.objects;
drop policy if exists "Public delete product-images" on storage.objects;
drop policy if exists "Public read product-images" on storage.objects;
