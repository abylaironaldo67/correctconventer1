const API_URL = "https://open.er-api.com/v6/latest/USD";
const MORE_CURRENCIES = ["USD", "EUR", "KGS", "RUB"];

const CURRENCY_NAMES = {
  USD: "Доллар США",  EUR: "Евро",          GBP: "Фунт стерлингов",
  KGS: "Сом",         RUB: "Рубль",         KZT: "Тенге",
  UZS: "Узбекский сум", CNY: "Юань",        JPY: "Иена",
  TRY: "Турецкая лира", AED: "Дирхам ОАЭ",  CHF: "Швейцарский франк",
};

const FALLBACK_RATES = {
  USD: 1, EUR: 0.86, GBP: 0.75, KGS: 87.5, RUB: 80, KZT: 510,
  UZS: 12500, CNY: 7.1, JPY: 150, TRY: 42, AED: 3.67, CHF: 0.8,
};

const state = {
  rates: FALLBACK_RATES,
  from: "USD",
  to: "KGS",
  isLive: false,
};

const el = {
  amount: document.getElementById("amount"),
  result: document.getElementById("result"),
  from:   document.getElementById("from"),
  to:     document.getElementById("to"),
  swap:   document.getElementById("swap"),
  rate:   document.getElementById("rate"),
  status: document.getElementById("status"),
  more:   document.getElementById("more"),
};

async function loadRates() {
  try {
    const response = await fetch(API_URL);
    const data = await response.json();
    if (data.result !== "success") throw new Error("API error");

    state.rates = data.rates;
    state.isLive = true;
    el.status.textContent = "Курсы обновлены: " + new Date(data.time_last_update_utc).toLocaleDateString("ru-RU");
  } catch (error) {
    state.isLive = false;
    el.status.textContent = "Нет интернета — показаны примерные курсы";
  }
  update();
}

function getRate(from, to) {
  return state.rates[to] / state.rates[from];
}

function readAmount() {
  const clean = el.amount.value.replace(/\s/g, "").replace(",", ".");
  const number = parseFloat(clean);
  return isNaN(number) ? 0 : number;
}

function formatNumber(value) {
  return value.toLocaleString("ru-RU", { maximumFractionDigits: 2 });
}

function fillSelects() {
  const options = Object.keys(state.rates)
    .filter(code => CURRENCY_NAMES[code])
    .map(code => `<option value="${code}">${code} · ${CURRENCY_NAMES[code]}</option>`)
    .join("");

  el.from.innerHTML = options;
  el.to.innerHTML = options;
  el.from.value = state.from;
  el.to.value = state.to;
}

function renderResult() {
  const amount = readAmount();
  const rate = getRate(state.from, state.to);

  el.result.value = amount ? formatNumber(amount * rate) : "";
  el.rate.innerHTML = `1 ${state.from} = <strong>${formatNumber(rate)} ${state.to}</strong>`;
}

function renderMore() {
  const amount = readAmount();

  el.more.innerHTML = MORE_CURRENCIES
    .filter(code => code !== state.from)
    .map(code => {
      const value = amount * getRate(state.from, code);
      return `<div class="more-item"><span>${code}</span><span>${formatNumber(value)}</span></div>`;
    })
    .join("");
}

function update() {
  renderResult();
  renderMore();
}

function onAmountInput() {
  el.amount.value = el.amount.value.replace(/[^\d.,\s]/g, "");
  update();
}

function onFromChange() {
  state.from = el.from.value;
  update();
}

function onToChange() {
  state.to = el.to.value;
  update();
}

function onSwap() {
  [state.from, state.to] = [state.to, state.from];
  el.from.value = state.from;
  el.to.value = state.to;

  el.swap.classList.toggle("turn");
  update();
}

function bindEvents() {
  el.amount.addEventListener("input", onAmountInput);
  el.from.addEventListener("change", onFromChange);
  el.to.addEventListener("change", onToChange);
  el.swap.addEventListener("click", onSwap);
}

function init() {
  fillSelects();
  bindEvents();
  update();
  loadRates().then(fillSelects);
}

init();
