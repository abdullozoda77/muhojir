export const CATEGORY = {
  docs: { tile: "bg-cat-docs text-white dark:bg-gradient-to-br dark:from-[#3563e9] dark:to-[#1c3a9c] dark:shadow-[0_18px_40px_-24px_#3563e9]", icon: "bg-cat-docs/10 text-cat-docs ring-cat-docs/20", dot: "bg-cat-docs", text: "text-cat-docs", hover: "group-hover:text-cat-docs", soft: "bg-cat-docs/[0.07] ring-cat-docs/15 dark:bg-cat-docs/10", solid: "bg-cat-docs text-white dark:text-background", glow: "bg-cat-docs/25" },
  work: { tile: "bg-cat-work text-white dark:bg-gradient-to-br dark:from-[#1a9a59] dark:to-[#0c5c35] dark:shadow-[0_18px_40px_-24px_#1a9a59]", icon: "bg-cat-work/10 text-cat-work ring-cat-work/20", dot: "bg-cat-work", text: "text-cat-work", hover: "group-hover:text-cat-work", soft: "bg-cat-work/[0.07] ring-cat-work/15 dark:bg-cat-work/10", solid: "bg-cat-work text-white dark:text-background", glow: "bg-cat-work/25" },
  home: { tile: "bg-cat-home text-white dark:bg-gradient-to-br dark:from-[#de6a22] dark:to-[#933f0d] dark:shadow-[0_18px_40px_-24px_#de6a22]", icon: "bg-cat-home/10 text-cat-home ring-cat-home/20", dot: "bg-cat-home", text: "text-cat-home", hover: "group-hover:text-cat-home", soft: "bg-cat-home/[0.07] ring-cat-home/15 dark:bg-cat-home/10", solid: "bg-cat-home text-white dark:text-background", glow: "bg-cat-home/25" },
  learn: { tile: "bg-cat-learn text-white dark:bg-gradient-to-br dark:from-[#c08a22] dark:to-[#6f4a0b] dark:shadow-[0_18px_40px_-24px_#c08a22]", icon: "bg-cat-learn/10 text-cat-learn ring-cat-learn/20", dot: "bg-cat-learn", text: "text-cat-learn", hover: "group-hover:text-cat-learn", soft: "bg-cat-learn/[0.07] ring-cat-learn/15 dark:bg-cat-learn/10", solid: "bg-cat-learn text-white dark:text-background", glow: "bg-cat-learn/25" },
  alert: { tile: "bg-cat-alert text-white dark:bg-gradient-to-br dark:from-[#e0475e] dark:to-[#8c1c2e] dark:shadow-[0_18px_40px_-24px_#e0475e]", icon: "bg-cat-alert/10 text-cat-alert ring-cat-alert/20", dot: "bg-cat-alert", text: "text-cat-alert", hover: "group-hover:text-cat-alert", soft: "bg-cat-alert/[0.07] ring-cat-alert/15 dark:bg-cat-alert/10", solid: "bg-cat-alert text-white dark:text-background", glow: "bg-cat-alert/25" },
};

const BY_PATH = {
  "/documents": "docs",
  "/checks": "docs",
  "/translate": "docs",
  "/guides": "docs",
  "/help": "docs",
  "/payments": "docs",
  "/report": "docs",
  "/scams": "alert",
  "/jobs": "work",
  "/groups": "work",
  "/calculator": "docs",
  "/rate": "work",
  "/tickets": "work",
  "/saved-jobs": "work",
  "/parcels": "work",
  "/housing": "home",
  "/places": "home",
  "/shops": "home",
  "/prayer": "home",
  "/news": "home",
  "/course": "learn",
  "/driving": "learn",
  "/exam": "learn",
  "/questions": "learn",
  "/feedback": "learn",
  "/notifications": "docs",
  "/profile": "docs",
};

export const categoryOf = (path) => CATEGORY[BY_PATH["/" + (path.split("?")[0].split("/")[1] || "")]] || CATEGORY.docs;
