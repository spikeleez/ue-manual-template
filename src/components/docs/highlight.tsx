import type { ReactNode } from 'react';

/**
 * Tiny line highlighter for `CodeTabs`, whose snippets are plain strings that
 * never go through Shiki. Order matters: the first group that matches wins, and
 * strings come before comments so "https://…" is not read as a comment.
 */
type Rule = [className: string, source: string];

const STRING: Rule = ['syn-string', String.raw`"(?:\\.|[^"\\])*"|'(?:\\.|[^'\\])*'`];
const NUMBER: Rule = ['syn-number', String.raw`\b\d+(?:\.\d+)?f?\b`];

const C_LIKE: Rule[] = [
  STRING,
  ['syn-comment', String.raw`\/\/.*|\/\*.*?(?:\*\/|$)`],
  [
    'syn-macro',
    String.raw`#\s*\w+|\b(?:UCLASS|USTRUCT|UENUM|UINTERFACE|UPROPERTY|UFUNCTION|UPARAM|GENERATED_BODY|TEXT|\w+_API|SerializeField)\b`,
  ],
  [
    'syn-keyword',
    String.raw`\b(?:class|struct|enum|public|private|protected|virtual|override|const|constexpr|static|void|return|if|else|for|foreach|while|switch|case|break|continue|auto|var|let|namespace|using|import|export|from|function|async|await|new|true|false|nullptr|null|this)\b`,
  ],
  [
    'syn-type',
    String.raw`\b(?:[FUAT][A-Z]\w+|u?int(?:8|16|32|64)?|float[234]?|double|bool|size_t|string|number|boolean|MonoBehaviour)\b`,
  ],
  NUMBER,
];

const INI: Rule[] = [
  ['syn-comment', String.raw`^\s*;.*`],
  ['syn-type', String.raw`^\s*\[.*\]`],
  ['syn-keyword', String.raw`^[+\-!.]?[\w.]+(?==)|\b(?:True|False)\b`],
  STRING,
  NUMBER,
];

const SHELL: Rule[] = [
  STRING,
  ['syn-comment', String.raw`(?:^|(?<=\s))#.*`],
  ['syn-keyword', String.raw`^\s*(?:git|npm|npx|pnpm|yarn|cd|node|python)\b`],
];

function compile(rules: Rule[]) {
  return {
    regex: new RegExp(rules.map(([, source]) => `(${source})`).join('|'), 'g'),
    classes: rules.map(([className]) => className),
  };
}

const cLike = compile(C_LIKE);
const ini = compile(INI);
const shell = compile(SHELL);

const GRAMMARS: Record<string, ReturnType<typeof compile> | undefined> = {
  text: undefined,
  plaintext: undefined,
  ini,
  bash: shell,
  sh: shell,
  powershell: shell,
};

export function highlightLine(line: string, language: string): ReactNode {
  const grammar = language in GRAMMARS ? GRAMMARS[language] : cLike;
  if (!grammar || !line) return line;

  const parts: ReactNode[] = [];
  let last = 0;
  for (const match of line.matchAll(grammar.regex)) {
    if (match.index > last) parts.push(line.slice(last, match.index));
    const group = match.slice(1).findIndex((value) => value !== undefined);
    parts.push(
      <span key={match.index} className={grammar.classes[group]}>
        {match[0]}
      </span>
    );
    last = match.index + match[0].length;
  }
  parts.push(line.slice(last));
  return parts;
}
