document.addEventListener("DOMContentLoaded", () => {
  const layouts = [
    ["layout1Btn", "Corporate & Professional"],
    ["layout2Btn", "Service & Trades"],
    ["layout3Btn", "Personal Brand & Portfolio"]
  ];

  for (const [id, name] of layouts) {
    const message = `Hi CS Nova, I’m interested in the ${name} website layout. Please help me choose an offer.`;
    document.getElementById(id).href = `https://wa.me/27635195475?text=${encodeURIComponent(message)}`;
  }
});
