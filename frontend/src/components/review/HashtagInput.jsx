import { useState } from 'react';
import { X } from 'lucide-react';
import { Input } from '../ui';

const clean = (text) => text.replace(/[^\p{L}\p{M}\p{N}_]/gu, '');

export function HashtagInput({ value, onChange, error, disabled }) {
  const [text, setText] = useState('');

  const add = () => {
    const tag = clean(text);
    const exists = value.some((item) => item.toLowerCase() === tag.toLowerCase());
    if (tag && !exists && value.length < 10) onChange([...value, tag]);
    setText('');
  };

  const handleKeyDown = (event) => {
    if (['Enter', ',', ' '].includes(event.key)) {
      event.preventDefault();
      add();
    }
  };

  return (
    <div>
      {value.length > 0 && (
        <ul className="mb-2 flex flex-wrap gap-2" aria-label="Hashtags in this post">
          {value.map((tag) => (
            <li key={tag} className="inline-flex max-w-full items-center rounded-sm bg-pencil-soft pl-2.5 font-semibold text-action-dark">
              <span className={`truncate py-1.5 ${disabled ? 'pr-2.5' : ''}`}>#{tag}</span>
              {!disabled && (
                <button type="button" aria-label={`Remove ${tag}`} onClick={() => onChange(value.filter((item) => item !== tag))} className="p-2 hover:text-correct">
                  <X size={16} aria-hidden="true" />
                </button>
              )}
            </li>
          ))}
        </ul>
      )}
      {!disabled && (
        <Input
          label="Add a hashtag"
          value={text}
          onChange={(event) => setText(event.target.value)}
          onKeyDown={handleKeyDown}
          onBlur={add}
          error={error}
          hint="Press Enter after each one. Up to 10."
        />
      )}
    </div>
  );
}
