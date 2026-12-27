import type { Invitation } from "./model";

/** What the couple wrote on each card. Anyone without a letter of their own gets the one they wrote for everybody. */
type Letter = { text: string; from: string };

const personal: Record<string, Letter> = {
  "inv-1": { text: "You read every postcard before I was brave enough to answer it, and you were the one who told me to buy the ticket. When I make my promise, I want to look up and find you there, already crying.", from: "Amara" },
  "inv-2": { text: "You sat with me through every slow week between postcards, and you never once told me to give up. Please be there for the part we were waiting for.", from: "Daniel" },
  "inv-3": { text: "You showed us what love looks like on an ordinary Tuesday: patient, noisy and always one more plate at the table. Zara and Kene, we've saved you the best view in the garden. It has to be all four of you.", from: "Amara and Daniel" },
  "inv-4": { text: "You put a cello in my hands and taught me to listen before I played a note. Everything good in my life came after that, even him. I would so love you to be there when I say yes.", from: "Amara" },
  "inv-5": { text: "You gave me your sofa, your winter coats and your honest opinion of him. You were right about him. Come and hear us promise each other everything.", from: "Amara" },
};
const everyone: Letter = { text: "Sixty-one postcards carried us to each other, and the people we love carried us the rest of the way. You are one of those people. When we make our promises, we want to look up and find you there.", from: "Amara and Daniel" };

export const letterFor = ({ id }: Invitation) => personal[id] ?? everyone;
export const dear = (name: string) => (name.startsWith("The ") ? `To the ${name.slice(4)},` : `Dear ${name},`);
