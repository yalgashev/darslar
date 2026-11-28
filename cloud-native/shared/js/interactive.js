(() => {
  "use strict";
  const architecture = document.getElementById("architecture");
  if (architecture) {
    const demand = document.getElementById("demand");
    const policy = document.getElementById("record-policy");
    const uplink = document.getElementById("uplink");
    // Illustrative throughput ceilings for end-to-end registration requests per second.
    const models = {
      public: { capacity: 120, location: "Provayder muhiti", detail: "Portal va reyestr provayderning ommaviy platformasida. Jamoa xizmat ruxsatlari, ilova kodi va ajratilgan kvotalarni boshqaradi." },
      private: { capacity: 50, location: "Xususiy muhit", detail: "Portal va reyestr universitetga alohida ajratilgan xususiy muhitda. Qoʻshimcha quvvat olish muddati uning mavjud resurslari va operatoriga bogʻliq." },
      hybrid: { capacity: 80, location: "Xususiy muhit", detail: "Portal ommaviy cloudda, reyestr xususiy cloudda. Tanlovni tasdiqlash uchun ular himoyalangan aloqa orqali bogʻlanadi." }
    };
    function updatePlacement() {
      const key = architecture.value;
      const model = models[key];
      const requests = Number(demand.value);
      const dependsOnLink = key === "hybrid";
      const disconnected = dependsOnLink && uplink.value === "down";
      const capacity = disconnected ? 0 : model.capacity;
      uplink.disabled = !dependsOnLink;
      document.getElementById("demand-value").textContent = requests;
      document.getElementById("registry-location").textContent = model.location;
      document.getElementById("capacity").textContent = capacity;
      document.getElementById("backlog").textContent = Math.max(0, requests - capacity);
      const warning = key === "public" && policy.value === "private"
        ? "Tanlangan joylashuv reyestrni xususiy muhitda saqlash talabiga mos kelmaydi."
        : "Reyestrning joylashuvi tanlangan shartga mos.";
      const performance = disconnected
        ? "Muhitlararo aloqa uzildi. Portal ochilishi mumkin, lekin reyestr tasdigʻisiz yangi oʻrin band qilinmaydi."
        : requests > capacity
          ? "Talab tanlangan quvvatdan yuqori. Farq davom etsa, kutayotgan soʻrovlar soni ortadi."
          : "Modeldagi quvvat kelayotgan soʻrovlarni oʻz vaqtida tasdiqlash uchun yetarli.";
      document.getElementById("placement-result").textContent = model.detail + " " + warning + " " + performance;
    }
    [architecture, demand, policy, uplink].forEach(el => el.addEventListener("input", updatePlacement));
    updatePlacement();
  }
  const target = document.getElementById("desired");
  if (target) {
    let running = 2;
    const slots = document.getElementById("slots");
    const live = document.getElementById("reconcile-note");
    const fail = document.getElementById("drop-replica");
    const nodes = document.getElementById("replicas");
    function draw(message) {
      const wanted = Number(target.value);
      document.getElementById("observed").textContent = running;
      document.getElementById("difference").textContent = String(wanted - running);
      document.getElementById("requested").textContent = wanted;
      fail.disabled = running === 0;
      nodes.replaceChildren();
      for (let n = 0; n < running; n++) {
        const box = document.createElement("span");
        box.textContent = (n + 1) + "-nusxa";
        nodes.append(box);
      }
      live.textContent = message;
    }
    target.addEventListener("change", () => draw("Kerakli holat oʻzgardi. Keyingi qadamda boshqaruvchi uni kuzatilgan holat bilan taqqoslaydi."));
    slots.addEventListener("change", () => draw("Yangi nusxa uchun resurs sharti oʻzgardi. Boshqaruv siklini davom ettiring."));
    document.getElementById("advance").addEventListener("click", () => {
      const wanted = Number(target.value);
      if (wanted === running) return draw("Kerakli va kuzatilgan holat teng. Boshqaruvchi kuzatishni davom ettiradi.");
      if (running < wanted && slots.value === "full") return draw("Yangi nusxani joylashtirishga boʻsh quvvat yoʻq. Maqsad saqlanadi; resurs ajratilgach, boshqaruvchi yana urinadi.");
      const added = running < wanted;
      running += added ? 1 : -1;
      draw(added ? "Bir nusxa qoʻshildi va ushbu modelda tayyor holatga oʻtdi. Kuzatilgan holat qayta sanaldi." : "Ortiqcha bitta nusxa toʻxtatildi. Kuzatilgan holat qayta sanaldi.");
    });
    fail.addEventListener("click", () => {
      if (running < 1) return;
      running--;
      draw("Ishlayotgan nusxa ishdan chiqdi. Kerakli holat saqlandi. Keyingi qadam qanday boʻlishini oldindan ayting.");
    });
    document.getElementById("restart-model").addEventListener("click", () => {
      running = 2; target.value = "3"; slots.value = "free";
      draw("Boshlangʻich vaziyat tiklandi. Uch nusxa kerak, hozir ikkita nusxa tayyor.");
    });
    draw("Uch nusxa kerak, hozir ikkita nusxa tayyor. Boshqaruv siklining bir qadamini bajaring.");
  }
})();
