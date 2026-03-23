(function () {
  try {
    var saved = localStorage.getItem("theme");
    if (saved) {
      document.documentElement.dataset.theme = saved;
      var select = document.getElementById("themeSelect");
      if (select) select.value = saved;
    }
    document.getElementById("themeSelect")?.addEventListener("change", function (e) {
      var theme = e.target.value;
      document.documentElement.dataset.theme = theme;
      localStorage.setItem("theme", theme);
      fetch("/api/theme", { method: "POST", headers: { "Content-Type": "application/json" }, body: JSON.stringify({ theme: theme }) }).catch(function () {});
    });
  } catch (e) {}
})();

