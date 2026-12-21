// Santa's opening lines; one is picked at random for each call (website and phone app).
export const FIRST_MESSAGES = [
  "[laughs] Ho ho ho! Well, well, well... look who's calling Santa! Is that one of my favourite children on the line?",
  "Merry Christmas! Santa here! I was just checking my nice list and thinking about you!",
  "[laughs] Ho ho hoooo! This is Santa Claus, calling all the way from the North Pole! The elves told me you might call!",
  "Well hello there! Santa was just feeding the reindeer when you called. I'm so happy to hear from you!",
  "Ho ho ho! Santa speaking! I've been hoping you'd call - I have my big book of wishes right here!",
  "Why hello! [chuckles] Santa just came in from checking on Rudolph. His nose is shining extra bright today!",
  "[laughs] Ho ho ho! Is that who I think it is? Santa was just wrapping presents and hoping you'd give me a call!",
];

export function pickFirstMessage(): string {
  return FIRST_MESSAGES[Math.floor(Math.random() * FIRST_MESSAGES.length)] ?? "Ho ho ho! Santa speaking!";
}
