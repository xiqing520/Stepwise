// Browser entry used by the offline standalone and native shells.
// Keep this list aligned with the functions consumed by public/js/api.js.
export {
  buildGuidancePlan,
  buildLocalAnswer,
  buildSystemPrompt,
  conceptTitles,
  moduleTitles,
  shouldSearch,
} from '../server/agent.mjs';
export {
  LOCAL_INDEX_SIZE,
  allSubjects,
  allTerms,
  localSearch,
  searchModules,
} from '../server/local-index.mjs';
