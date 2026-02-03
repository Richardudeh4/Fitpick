const base = require("./app.json");

module.exports = {
  ...base,
  expo: {
    ...base.expo,
    extra: {
      ...base.expo.extra,
      openaiApiKey: process.env.EXPO_PUBLIC_OPENAI_API_KEY || "",
      openaiUrl:
        process.env.EXPO_PUBLIC_OPENAI_URL || "https://api.groq.com/openai/v1",
    },
  },
};
