window.PSG_CAMPAIGN = {
  // Leave these blank until each payment method is ready to receive donations.
  revolutUrl: "https://revolut.me/suganyashorten",
  // Leave bank details blank when sharing them privately by email.
  accountHolder: "",
  iban: "",
  bic: "",
  paymentReference: "PSG Christmas Gift",
  organizerEmail: "suganyashorten@gmail.com",
  bankTransferByEmail: true,
  schoolWebsite: "https://psgpsp.edu.in/",
  schoolTourVideo: "https://psgpsp.edu.in/wp-content/uploads/2025/09/PSGPSP-Ver1-45MB-1.mp4",

  // Enter numbers in EUR, without the euro sign. Update manually as gifts arrive.
  raisedEur: 0,
  goalEur: null, // Leave null to show only the amount raised, without a goal.
  progressUpdated: "", // For example: "9 December 2026"
  // Set to true only once conversion and transfer costs are covered separately.
  fullAmountGoesToUpgrades: false,

  // Drop in files with these names, or update paths here. Missing photos use placeholders.
  hero: {
    src: "assets/images/school-hero.jpg",
    alt: "Pupils sitting at their desks beneath colourful artwork in a PSG Primary School classroom",
    caption: "Inside PSG Primary School · Peelamedu, Coimbatore",
  },
  gallery: [
    { src: "assets/images/school-1.jpg", alt: "Pupils lined up under the covered assembly area at PSG Primary School", caption: "The school assembly area" },
    { src: "assets/images/school-2.jpg", alt: "Pupils seated on the floor watching a presentation about waste", caption: "Waste management awareness session" },
    { src: "assets/images/school-3.jpg", alt: "The organizer speaking beside a presentation slide showing a body of water", caption: "Water management awareness session" },
    { src: "assets/images/school-4.jpg", alt: "A group of pupils facing the organizer and a presentation screen during a session", caption: "Learning together during an awareness session" },
  ],

  // Gift tiers are suggestions. Donations fund the upgrades together.
  giftTiers: [
    { amount: 5, description: "Helps bring educational artwork to classroom walls." },
    { amount: 10, description: "Supports student toilet improvements." },
    { amount: 15, description: "Helps fund child-sized tables and chairs." },
    { amount: 30, description: "Contributes to classroom ceiling fans." },
    { amount: 75, description: "Supports computers and interactive panels." },
    { amount: 150, description: "Helps fund solar panels or the PA system." },
  ],
};
