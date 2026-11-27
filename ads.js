/**
 * ads.js — загрузка рекламных блоков РСЯ на страницах сайта.
 *
 * Работает на всех страницах (главная + приложения), подключается один раз:
 *     <script src="{{ '/ads.js' | relative_url }}"></script>
 *
 * ─── КАК ДОБАВИТЬ БЛОК ───────────────────────────────────────────
 *  1. Зайдите в РСЯ: https://advertising.yandex.ru/
 *  2. Создайте рекламный блок для сайта, выберите формат.
 *  3. Скопируйте из выданного кода параметр blockId (вида R-A-1234567-1).
 *  4. Впишите его ниже в объект BLOCKS напротив нужного контейнера.
 *  5. Пока значение пустое ('') — контейнер на странице автоматически
 *     скрывается, чтобы не оставалось пустого места.
 * ─────────────────────────────────────────────────────────────────
 */
(function () {
    'use strict';

    // ── КОНФИГ: id контейнера  →  blockId РСЯ ─────────────────────
    var BLOCKS = {
        // Главная страница
        'yandex_rtb_home':        '',   // верхний блок
        'yandex_rtb_home_bottom': '',   // нижний блок

        // Страницы приложений
        'yandex_rtb_top':         '',   // верхний блок
        'yandex_rtb_bottom':      ''    // нижний блок
    };
    // ──────────────────────────────────────────────────────────────

    var slots = [];  // контейнеры, для которых задан blockId

    Object.keys(BLOCKS).forEach(function (id) {
        var el = document.getElementById(id);
        if (!el) return;

        var blockId = String(BLOCKS[id] || '').trim();
        if (blockId) {
            slots.push({ el: el, id: id, blockId: blockId });
        } else {
            // Код РСЯ ещё не добавлен — скрываем контейнер
            el.style.display = 'none';
        }
    });

    // Ничего не настроено — не грузим context.js вообще
    if (slots.length === 0) return;

    // Ставим задачи на рендер в очередь РСЯ
    window.yaContextCb = window.yaContextCb || [];
    slots.forEach(function (slot) {
        window.yaContextCb.push(function () {
            try {
                window.Ya.Context.AdvManager.render({
                    blockId:  slot.blockId,
                    renderTo: slot.id
                });
            } catch (e) {
                // Если рендер упал — скрываем контейнер, чтобы не было пустоты
                slot.el.style.display = 'none';
            }
        });
    });

    // Подключаем context.js один раз на страницу
    if (!document.querySelector('script[src*="yandex.ru/ads/system/context.js"]')) {
        var s = document.createElement('script');
        s.src   = 'https://yandex.ru/ads/system/context.js';
        s.async = true;
        document.head.appendChild(s);
    }

    // Страховка: если context.js не загрузился (AdBlock, сеть, сбой CDN),
    // через 4 секунды скрываем слоты — пустые блоки не останутся висеть
    setTimeout(function () {
        if (!window.Ya || !window.Ya.Context || !window.Ya.Context.AdvManager) {
            slots.forEach(function (slot) {
                slot.el.style.display = 'none';
            });
        }
    }, 4000);
})();
