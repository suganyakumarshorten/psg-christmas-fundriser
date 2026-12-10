"use strict";

const campaign = window.PSG_CAMPAIGN ?? {};
const byId = (id) => document.getElementById(id);
const euroFormat = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
});
const wholeEuroFormat = new Intl.NumberFormat("en-IE", {
  style: "currency",
  currency: "EUR",
  minimumFractionDigits: 0,
  maximumFractionDigits: 0,
});
const euros = (amount) => (Number.isInteger(amount) ? wholeEuroFormat : euroFormat).format(amount);

function httpsUrl(value) {
  try {
    const url = new URL(value);
    return url.protocol === "https:" && !url.username && !url.password ? url : null;
  } catch {
    return null;
  }
}

function renderProgress() {
  const raised = Number.isFinite(campaign.raisedEur) && campaign.raisedEur >= 0
    ? campaign.raisedEur : 0;
  const goal = campaign.goalEur;
  byId("raised-amount").textContent = euros(raised);

  if (Number.isFinite(goal) && goal > 0) {
    const percent = Math.floor((raised / goal) * 100);
    const bar = byId("progress-bar");
    bar.value = Math.min(percent, 100);
    bar.textContent = `${percent}%`;
    bar.setAttribute("aria-valuetext", `${euros(raised)} raised of ${euros(goal)} goal; ${percent}% funded`);
    byId("goal-amount").textContent = `${euros(goal)} goal`;
    byId("funded-percentage").textContent = `${percent}% funded`;
    byId("progress-goal").hidden = false;
  }

  if (campaign.progressUpdated) {
    byId("progress-note").textContent += ` Last updated: ${campaign.progressUpdated}.`;
  }
}

function renderPhotos() {
  const hero = campaign.hero;
  if (hero?.caption) byId("hero-caption-text").textContent = hero.caption;
  if (hero?.src) {
    const photo = new Image();
    photo.addEventListener("load", () => {
      const image = byId("hero-image");
      image.src = photo.src;
      image.alt = hero.alt ?? "";
      byId("hero-placeholder").hidden = true;
    }, { once: true });
    photo.src = hero.src;
  }

  const grid = byId("gallery-grid");
  const template = byId("gallery-template");
  for (const photo of campaign.gallery ?? []) {
    const card = template.content.cloneNode(true);
    const image = card.querySelector("img");
    const placeholder = card.querySelector(".gallery-placeholder");
    card.querySelector("figcaption").textContent = photo.caption ?? "";
    if (photo.src) {
      image.alt = photo.alt ?? "";
      // Keep the image in layout for lazy loading; the placeholder covers it until it loads.
      image.classList.add("awaiting-photo");
      image.hidden = false;
      image.addEventListener("load", () => {
        image.classList.remove("awaiting-photo");
        placeholder.hidden = true;
      }, { once: true });
      image.addEventListener("error", () => { image.hidden = true; }, { once: true });
      image.src = photo.src;
    }
    grid.append(card);
  }
}

function wireSchoolTour() {
  const videoUrl = httpsUrl(campaign.schoolTourVideo);
  if (!videoUrl) return;

  const website = httpsUrl(campaign.schoolWebsite);
  if (website) {
    byId("school-tour-credit").href = website.href;
    byId("school-tour-fallback").href = website.href;
  }
  const button = byId("school-tour-play");
  const player = byId("school-tour-player");
  const error = byId("school-tour-error");
  button.addEventListener("click", () => {
    error.hidden = true;
    player.hidden = false;
    player.src = videoUrl.href;
    button.hidden = true;
    player.focus();
    // If autoplay is blocked, the native Play control is still available.
    player.play().catch(() => {});
  });
  player.addEventListener("error", () => {
    const hadFocus = document.activeElement === player;
    player.hidden = true;
    error.hidden = false;
    button.hidden = false;
    if (hadFocus) button.focus();
  });
  byId("school-tour").hidden = false;
}

function wireGifts(paymentsAvailable) {
  const tiers = byId("gift-tiers");
  const custom = byId("custom-amount");
  const selected = byId("selection-note");
  const reminders = document.querySelectorAll(".amount-reminder");

  for (const [index, gift] of [...(campaign.giftTiers ?? []), {
    amount: "custom",
    description: "Choose your own amount in euros.",
  }].entries()) {
    const option = document.createElement("label");
    const radio = document.createElement("input");
    const content = document.createElement("span");
    const amount = document.createElement("strong");
    const description = document.createElement("span");
    radio.type = "radio";
    radio.name = "gift";
    radio.value = gift.amount;
    radio.setAttribute("aria-describedby", `gift-description-${index}`);
    radio.className = "sr-only";
    amount.textContent = gift.amount === "custom" ? "Custom" : euros(gift.amount);
    description.id = `gift-description-${index}`;
    description.textContent = gift.description;
    radio.setAttribute("aria-label", amount.textContent);
    content.append(amount, description);
    option.append(radio, content);
    tiers.append(option);
  }

  function showSelection(amount) {
    const valid = Number.isFinite(amount) && amount > 0;
    const label = valid ? `Suggested gift: ${euros(amount)}` : "";
    selected.hidden = !valid;
    selected.textContent = valid
      ? `${label}. ${paymentsAvailable ? "Enter this amount when you pay." : "You can give when donations open."}`
      : "";
    for (const reminder of reminders) {
      reminder.hidden = !valid;
      reminder.textContent = valid ? `${label} · enter this amount when you pay.` : "";
    }
  }

  function setCustomAmount() {
    const value = custom.value.trim();
    const amount = /^\d+([.,]\d{1,2})?$/.test(value) ? Number(value.replace(",", ".")) : NaN;
    const invalid = Boolean(value) && (!Number.isFinite(amount) || amount <= 0);
    byId("custom-error").hidden = !invalid;
    custom.setAttribute("aria-invalid", String(invalid));
    showSelection(amount);
  }

  tiers.addEventListener("change", (event) => {
    const amount = event.target.value;
    byId("custom-field").hidden = amount !== "custom";
    if (amount === "custom") {
      setCustomAmount();
      return;
    }
    showSelection(Number(amount));
  });
  custom.addEventListener("input", setCustomAmount);
  byId("gift-panel").hidden = false;
}

function renderBankDetails(fields) {
  const details = byId("bank-details");
  const status = byId("copy-status");
  const toast = byId("copy-toast");
  let toastTimer;

  for (const [label, value] of fields) {
    const row = document.createElement("div");
    const term = document.createElement("dt");
    const description = document.createElement("dd");
    const text = document.createElement("span");
    const copy = document.createElement("button");
    term.textContent = label;
    text.textContent = value;
    copy.type = "button";
    copy.textContent = "Copy";
    copy.setAttribute("aria-label", `Copy ${label}`);
    copy.addEventListener("click", async () => {
      let message;
      try {
        await navigator.clipboard.writeText(value);
        message = "Copied!";
        status.textContent = `${label} copied.`;
      } catch {
        const selection = window.getSelection();
        const range = document.createRange();
        range.selectNodeContents(text);
        selection?.removeAllRanges();
        selection?.addRange(range);
        message = "Copy manually from the selected text.";
        status.textContent = message;
      }
      toast.textContent = message;
      toast.hidden = false;
      clearTimeout(toastTimer);
      toastTimer = setTimeout(() => { toast.hidden = true; }, 3200);
    });
    description.append(text, copy);
    row.append(term, description);
    details.append(row);
  }
}

function wirePaymentTabs() {
  const tablist = byId("payment-tabs");
  const tabs = [...tablist.querySelectorAll("button")];
  const panels = tabs.map((tab) => byId(tab.getAttribute("aria-controls")));
  const mobile = matchMedia("(max-width: 47.999rem)");
  let selected = 0;

  function view() {
    tablist.hidden = !mobile.matches;
    tabs.forEach((tab, index) => {
      tab.setAttribute("aria-selected", String(index === selected));
      tab.tabIndex = index === selected ? 0 : -1;
    });
    panels.forEach((panel, index) => {
      panel.hidden = mobile.matches && index !== selected;
      if (mobile.matches) {
        panel.setAttribute("role", "tabpanel");
        panel.setAttribute("aria-labelledby", tabs[index].id);
        panel.tabIndex = 0;
      } else {
        panel.removeAttribute("role");
        panel.setAttribute("aria-labelledby", panel.querySelector("h3").id);
        panel.removeAttribute("tabindex");
      }
    });
  }

  tabs.forEach((tab, index) => {
    tab.addEventListener("click", () => { selected = index; view(); });
    tab.addEventListener("keydown", (event) => {
      const target = { ArrowLeft: 1 - index, ArrowRight: 1 - index, Home: 0, End: 1 }[event.key];
      if (target === undefined) return;
      event.preventDefault();
      selected = target;
      view();
      tabs[target].focus();
    });
  });
  mobile.addEventListener("change", view);
  view();
}

function renderPayments() {
  const revolut = httpsUrl(campaign.revolutUrl);
  const hasInstant = revolut?.hostname === "revolut.me" && !revolut.port
    && /^\/[a-z0-9_-]+\/?$/i.test(revolut.pathname) && !/^\/yourusername\/?$/i.test(revolut.pathname);
  const holder = campaign.accountHolder?.trim();
  const iban = campaign.iban?.replace(/\s/g, "").toUpperCase();
  const bic = campaign.bic?.replace(/\s/g, "").toUpperCase();
  const reference = campaign.paymentReference?.trim() || "PSG Christmas Gift";
  const hasBank = Boolean(holder && /^IE\d{2}[A-Z]{4}\d{14}$/.test(iban)
    && /^[A-Z]{6}[A-Z0-9]{2}([A-Z0-9]{3})?$/.test(bic));

  if (hasInstant) {
    byId("revolut-link").href = revolut.href;
    byId("instant-panel").hidden = false;
  }
  if (hasBank) {
    renderBankDetails([["Account holder", holder], ["IBAN", iban], ["BIC/SWIFT", bic], ["Payment reference", reference]]);
    byId("bank-panel").hidden = false;
  }
  if (hasInstant || hasBank) {
    byId("opening-notice").hidden = true;
    byId("payment-grid").hidden = false;
    document.querySelector("#donate .section-intro > p:last-child").textContent =
      "Choose an available method below and enter your donation in euros.";
  }
  if (hasInstant && hasBank) {
    byId("payment-grid").classList.add("two-methods");
    wirePaymentTabs();
  }

  if (campaign.fullAmountGoesToUpgrades === true) {
    byId("donation-transparency").textContent =
      "100% of the funds raised go toward the school upgrades listed above. There is no fundraising platform fee, and conversion costs are covered separately. My sister will hand over the funds in person when she visits in the new year.";
  }
  return Boolean(hasInstant || hasBank);
}

function renderContact() {
  const website = httpsUrl(campaign.schoolWebsite);
  if (website) byId("school-website").href = website.href;
  const email = campaign.organizerEmail?.trim();
  if (!email || !/^[^\s<>?&#@]+@[^\s<>?&#@]+\.[^\s<>?&#@]+$/.test(email)) return;

  const [name, domain] = email.split("@");
  const contact = `mailto:${encodeURIComponent(name)}@${encodeURIComponent(domain)}`;
  byId("organizer-email").href = contact;
  byId("organizer-email").hidden = false;
  if (campaign.bankTransferByEmail === true) {
    byId("bank-email").href = `${contact}?subject=${encodeURIComponent("PSG Christmas Gift – euro bank details request")}`;
    byId("bank-contact").hidden = false;
  }
}

renderProgress();
renderPhotos();
wireSchoolTour();
const paymentsAvailable = renderPayments();
wireGifts(paymentsAvailable);
renderContact();
