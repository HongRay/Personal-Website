import { FormEvent, useState } from 'react';
import { useWorld } from './world-context';

const SUGGESTIONS = ['fireworks for shipping day', 'a meteor and a thunder storm', 'moon gravity', 'an army of slimes', 'make it snow'];
const MAX_LENGTH = 80;

/** The visitor writes a prompt and the realm behind the page acts it out. */
const SpellPrompt = () => {
  const { cast } = useWorld();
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
    <div className="pixel-panel p-5 sm:p-7">
      <h2 className="font-display text-3xl sm:text-4xl">Your turn. Prompt the realm.</h2>
      <form onSubmit={onSubmit} className="mt-5 flex flex-col gap-3 sm:flex-row">
        <label htmlFor="spell" className="sr-only">What should happen?</label>
        <input
          id="spell"
          value={prompt}
          onChange={(event) => setPrompt(event.target.value)}
          maxLength={MAX_LENGTH}
          autoComplete="off"
          placeholder="What should happen?"
          className="min-w-0 flex-1 border-4 border-border bg-background px-4 py-3 text-lg placeholder:text-muted-foreground"
        />
        <button type="submit" className="pixel-button">Cast it</button>
      </form>
      <div className="mt-4 flex flex-wrap gap-2">
        {SUGGESTIONS.map((suggestion) => (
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
      <p aria-live="polite" className="mt-4 min-h-[1.75rem] font-display text-xl text-highlight">{reply}</p>
      <p className="text-sm text-muted-foreground">
        A small keyword spellbook, not an AI model. Words it doesn't know still do something.
      </p>
    </div>
  );
};

export default SpellPrompt;
