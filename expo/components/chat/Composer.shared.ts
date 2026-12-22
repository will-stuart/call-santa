export interface ComposerProps {
  value: string;
  onChangeText: (text: string) => void;
  onSend: () => void;
  /** False while there is nothing to send or Santa is still writing back. */
  canSend: boolean;
  placeholder: string;
  maxLength: number;
}

/** The composer's sizes: one line tall at rest, growing to a few lines, with a round send button beside it. */
export const composer = { height: 48, maxHeight: 132, fontSize: 17, lineHeight: 22 } as const;
