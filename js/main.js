/* =====================================================================
   Lumen — каталог настольных ламп
   Контрольная работа №3: адаптивность и доступность.
   Файл: js/main.js
   Назначение: мобильное меню, фильтр цены и модальное окно.
   ===================================================================== */
(() => {
  "use strict";

  /* -------------------------------------------------------------------
     1. Мобильное меню: кнопка «бургер»
     ------------------------------------------------------------------- */
  const navToggle = document.querySelector(".nav-toggle");
  const nav = document.getElementById("site-nav");

  const closeNav = () => {
    if (!navToggle || !nav) {
      return;
    }

    navToggle.setAttribute("aria-expanded", "false");
    navToggle.setAttribute("aria-label", "Открыть меню");
    nav.classList.remove("is-open");
  };

  if (navToggle && nav) {
    navToggle.addEventListener("click", () => {
      const isOpen = navToggle.getAttribute("aria-expanded") === "true";

      navToggle.setAttribute("aria-expanded", String(!isOpen));
      navToggle.setAttribute("aria-label", isOpen ? "Открыть меню" : "Закрыть меню");
      nav.classList.toggle("is-open", !isOpen);
    });

    // Закрываем меню после перехода по ссылке
    nav.addEventListener("click", (event) => {
      if (event.target.closest("a")) {
        closeNav();
      }
    });

    // Esc закрывает меню
    document.addEventListener("keydown", (event) => {
      if (event.key === "Escape") {
        closeNav();
      }
    });

    // При переходе на десктопную ширину меню не должно оставаться «открытым»
    const desktopQuery = window.matchMedia("(min-width: 900px)");
    desktopQuery.addEventListener("change", (event) => {
      if (event.matches) {
        closeNav();
      }
    });
  }

  /* -------------------------------------------------------------------
     2. Фильтры каталога: на desktop блок всегда раскрыт
     ------------------------------------------------------------------- */
  const filterPanel = document.querySelector(".filter-panel");

  if (filterPanel) {
    const filterQuery = window.matchMedia("(min-width: 900px)");

    const syncFilterPanel = () => {
      if (filterQuery.matches) {
        filterPanel.open = true;
      }
    };

    syncFilterPanel();
    filterQuery.addEventListener("change", syncFilterPanel);
  }

  /* -------------------------------------------------------------------
     3. Ползунок цены: показываем выбранное значение
     ------------------------------------------------------------------- */
  const priceRange = document.getElementById("price-max");
  const priceValue = document.getElementById("price-value");

  if (priceRange && priceValue) {
    const updatePrice = () => {
      const formatted = new Intl.NumberFormat("ru-RU").format(Number(priceRange.value));
      priceValue.textContent = `${formatted} ₽`;
    };

    priceRange.addEventListener("input", updatePrice);
    updatePrice();
  }

  /* -------------------------------------------------------------------
     4. Модальное окно: открытие, закрытие, фокус и прокрутка
     ------------------------------------------------------------------- */
  let lastFocusedElement = null;

  document.querySelectorAll("[data-open-order]").forEach((button) => {
    button.addEventListener("click", () => {
      const dialog = document.getElementById(button.dataset.openOrder);

      if (!dialog) {
        return;
      }

      const message = dialog.querySelector(".form-message");
      if (message) {
        message.hidden = true;
      }

      lastFocusedElement = button;

      if (typeof dialog.showModal === "function") {
        dialog.showModal();
      } else {
        dialog.setAttribute("open", "");
      }

      document.body.classList.add("dialog-open");

      // Переводим фокус в первое поле — удобно и для клавиатуры
      const firstField = dialog.querySelector("input, select, textarea");
      if (firstField) {
        firstField.focus();
      }
    });
  });

  const closeOrderDialog = (dialog) => {
    if (!dialog) {
      return;
    }

    if (typeof dialog.close === "function") {
      dialog.close();
    } else {
      dialog.removeAttribute("open");
    }
  };

  document.querySelectorAll("[data-close-order]").forEach((button) => {
    button.addEventListener("click", () => {
      closeOrderDialog(button.closest("dialog"));
    });
  });

  document.querySelectorAll(".order-dialog").forEach((dialog) => {
    // Закрытие по клику на затемнённый фон
    dialog.addEventListener("click", (event) => {
      if (event.target !== dialog) {
        return;
      }

      const rect = dialog.getBoundingClientRect();
      const isInside =
        event.clientX >= rect.left &&
        event.clientX <= rect.right &&
        event.clientY >= rect.top &&
        event.clientY <= rect.bottom;

      if (!isInside) {
        closeOrderDialog(dialog);
      }
    });

    // Возвращаем прокрутку и фокус после закрытия (в том числе по Esc)
    dialog.addEventListener("close", () => {
      document.body.classList.remove("dialog-open");

      if (lastFocusedElement) {
        lastFocusedElement.focus();
        lastFocusedElement = null;
      }
    });
  });

  /* -------------------------------------------------------------------
     5. Формы: сообщение об успешной отправке
     ------------------------------------------------------------------- */
  document.querySelectorAll(".order-form").forEach((form) => {
    const message = form.querySelector(".form-message");

    form.addEventListener("submit", (event) => {
      event.preventDefault();

      if (!form.checkValidity()) {
        form.reportValidity();
        return;
      }

      form.reset();

      if (message) {
        message.hidden = false;
        message.scrollIntoView({ block: "nearest" });
      }
    });

    form.addEventListener("input", () => {
      if (message) {
        message.hidden = true;
      }
    });

    form.addEventListener("reset", () => {
      if (message) {
        message.hidden = true;
      }
    });
  });
})();
