export const quickTemplates = [
  {
    id: 1,
    title: "I'm grateful for...",
    subtitle: "A beautiful moment today",
    prompt: "I'm grateful for "
  },
  {
    id: 2,
    title: "Thank you for...",
    subtitle: "Someone who helped me",
    prompt: "Thank you for "
  },
  {
    id: 3,
    title: "I appreciate...",
    subtitle: "Something I often take for granted",
    prompt: "I appreciate "
  },
  {
    id: 4,
    title: "Today brought me joy when...",
    subtitle: "A specific moment of happiness",
    prompt: "Today brought me joy when "
  },
  {
    id: 5,
    title: "I feel blessed to have...",
    subtitle: "Something or someone special",
    prompt: "I feel blessed to have "
  },
  {
    id: 6,
    title: "A simple pleasure I enjoyed was...",
    subtitle: "Small but meaningful moments",
    prompt: "A simple pleasure I enjoyed was "
  }
];

export function getRandomTemplate() {
  return quickTemplates[Math.floor(Math.random() * quickTemplates.length)];
}
