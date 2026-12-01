/**
 * Daily motivation: a curated library, picked by rules from the learner's
 * situation, stable for the whole (local) day. Never guilt-based.
 */
export type Category = "Comeback" | "Consistency" | "Progress" | "Restarting" | "Ambition" | "Beginning";

const LIBRARY: Record<Category, string[]> = {
  Beginning: [
    "Day one is the hardest one to start and the easiest one to finish. Open the first lecture.",
    "Nobody walks into a placement interview already knowing DSA. Everyone started exactly here.",
    "One language, one roadmap, sixty days. Today you only need the first step.",
  ],
  Comeback: [
    "You don't need a perfect streak. You need to start again today.",
    "A missed day is a pause, not a verdict. Pick up where the sky goes dark.",
    "Momentum is rebuilt one problem at a time. Choose the smallest one and begin.",
  ],
  Consistency: [
    "Every problem you solve is another piece of the engineer you're becoming.",
    "Streaks aren't about intensity. Show up, do the next thing, close the laptop.",
    "Consistency beats cramming. The pattern you practise today is the one you'll recognise in the interview.",
    "Small daily reps compound. Today's session is already paying tomorrow's interest.",
  ],
  Progress: [
    "Understanding one difficult problem is worth more than rushing through ten easy ones.",
    "Look how much of the sky is already lit. Keep tracing the constellation.",
    "Your past self would be impressed by what you solve without thinking now.",
  ],
  Restarting: [
    "It's been a while, and that's fine. Today counts the same as any other day.",
    "Coming back is a skill. Open one video, tick one box, and let that be enough today.",
  ],
  Ambition: [
    "The offer letter is built from ordinary sessions like this one.",
    "Somewhere ahead is a job you'll love. Today's DSA session is one small step towards it.",
  ],
};

const WHY: Record<Category, string> = {
  Beginning: "Chosen because you're just getting started.",
  Comeback: "Chosen because yesterday was a rest day.",
  Consistency: "Chosen because your streak is alive.",
  Progress: "Chosen because you've made real progress through the roadmap.",
  Restarting: "Chosen because it's been a few days since your last session.",
  Ambition: "Chosen to connect today's work to where you're headed.",
};

function hash(s: string) {
  let h = 2166136261;
  for (let i = 0; i < s.length; i++) h = Math.imul(h ^ s.charCodeAt(i), 16777619);
  return h >>> 0;
}

export function localDateKey(d = new Date()) {
  return `${d.getFullYear()}-${String(d.getMonth() + 1).padStart(2, "0")}-${String(d.getDate()).padStart(2, "0")}`;
}

export function dailyMessage(input: {
  streak: number;
  lastActive: string | null | undefined;
  fractionDone: number;
}): { text: string; category: Category; why: string } {
  const today = localDateKey();
  const daysSince = input.lastActive
    ? Math.round((Date.parse(today) - Date.parse(input.lastActive)) / 86_400_000)
    : null;

  let category: Category;
  if (input.fractionDone === 0 && !input.lastActive) category = "Beginning";
  else if (daysSince !== null && daysSince >= 4) category = "Restarting";
  else if (daysSince !== null && daysSince >= 2) category = "Comeback";
  else if (input.fractionDone >= 0.25 && hash(today) % 3 === 0) category = "Progress";
  else if (input.streak >= 2) category = hash(today + "a") % 4 === 0 ? "Ambition" : "Consistency";
  else category = input.fractionDone >= 0.1 ? "Progress" : input.streak >= 1 ? "Consistency" : "Beginning";

  const list = LIBRARY[category];
  return { text: list[hash(today + category) % list.length], category, why: WHY[category] };
}

export function greeting(d = new Date()) {
  const h = d.getHours();
  if (h < 5) return "Late night session";
  if (h < 12) return "Good morning";
  if (h < 17) return "Good afternoon";
  return "Good evening";
}
