import idolPrompt from "./idolPrompt.js";
import idolPromptCalm from "./idolPromptCalm.js";
import idolPromptFunny from "./idolPromptFunny.js";

const promptMapping = {
  default: idolPrompt,
  calm: idolPromptCalm,
  funny: idolPromptFunny,
};

export default promptMapping;
