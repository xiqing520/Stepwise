// Sourced study maxims used in the interface. Keep the attribution with the
// quote; do not replace these with uncredited slogans.

export const QUOTES = {
  brand: {
    text: '学而不思则罔，思而不学则殆。',
    source: '《论语·为政》',
  },
  dashboard: {
    text: '不积跬步，无以至千里。',
    source: '荀子《劝学》',
  },
  topbar: {
    text: '千里之行，始于足下。',
    source: '《道德经》第六十四章',
  },
  timer: {
    text: '锲而不舍，金石可镂。',
    source: '荀子《劝学》',
  },
  plan: {
    text: '合抱之木，生于毫末。',
    source: '《道德经》第六十四章',
  },
  cycle: {
    text: '纸上得来终觉浅，绝知此事要躬行。',
    source: '陆游《冬夜读书示子聿》',
  },
  map: {
    text: '博学之，审问之，慎思之，明辨之，笃行之。',
    source: '《礼记·中庸》',
  },
  practice: {
    text: '学而时习之，不亦说乎？',
    source: '《论语·学而》',
  },
};

export function quote(key) {
  return QUOTES[key] || QUOTES.dashboard;
}
