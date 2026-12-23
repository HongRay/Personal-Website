import { FormEvent, useId, useState } from 'react';
import { useWorld } from './world-context';

const SUGGESTIONS = ['fireworks for shipping day', 'a meteor and a thunder storm', 'an army of slimes', 'moon gravity', 'make it snow'];
const COMPACT_SUGGESTIONS = 3;
const MAX_LENGTH = 80;

/** The visitor writes a prompt and the realm behind the page acts it out. */
const SpellPrompt = ({ compact = false }: { compact?: boolean }) => {
  const { cast } = useWorld();
  const inputId = useId();
  const [prompt, setPrompt] = useState('');
  const [reply, setReply] = useState('');

  const submit = (text: string) => {
    if (text.trim()) setReply(cast(text));
  };
  const onSubmit = (event: FormEvent) => {
    event.preventDefault();
    submit(prompt);
  };

  return (
    <div className={`spell-prompt pixel-panel ${compact ? 'p-4' : 'p-5 sm:p-7'}`}>
      {!compact && <h2 className="mb-5 font-display text-3xl sm:text-4xl">Your turn. Prompt the realm.</h2>}
      <form onSubmit={onSubmit} className="flex flex-col gap-2 sm:flex-row sm:items-center">
        <label htmlFor={inputId} className="sr-only">What should happen in the realm?</label>
        <input
          id={inputId}
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={MAX_LENGTH}
          autoComplete="off"
          placeholder={compact ? 'Prompt the realm: what should happen?' : 'What should happen?'}
          className={`min-w-0 flex-1 border-4 border-border bg-background px-4 placeholder:text-muted-foreground ${compact ? 'py-2' : 'py-3 text-lg'}`}
        />
        <button type="submit" className="pixel-button">Cast it</button>
      </form>
      <div className="mt-3 flex flex-wrap gap-2">
        {SUGGESTIONS.slice(0, compact ? COMPACT_SUGGESTIONS : undefined).map((suggestion) => (
          <button
            key={suggestion}
            type="button"
            className="tag hover:bg-highlight hover:text-background"
            onClick={() => {
              setPrompt(suggestion);
              submit(suggestion);
            }}
          >
            {suggestion}
          </button>
        ))}
      </div>
      <p aria-live="polite" className={`mt-3 font-bold text-highlight ${compact ? 'empty:hidden' : 'min-h-[1.75rem] text-lg'}`}>{reply}</p>
      {!compact && (
        <p className="text-sm text-muted-foreground">
          A small keyword spellbook, not an AI model. Words it doesn't know still do something.
        </p>
      )}
    </div>
  );
};

export default SpellPrompt;
