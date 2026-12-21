import { useId } from 'react';

export interface AccordionItem {
  title: string;
  badge?: string;
  content: string;
}

export interface AccordionProps {
  items: AccordionItem[];
  /** Index opened initially; -1 keeps everything closed */
  defaultOpenIndex?: number;
}

/**
 * Troubleshooting / FAQ panels on native <details>. Closed answers stay in the
 * HTML, so site search and the browser's Ctrl+F both find them. Items share a
 * `name`, so opening one closes the others. Works without hydration.
 */
export default function Accordion({ items, defaultOpenIndex = 0 }: AccordionProps) {
  const group = useId();

  return (
    <div className="accordion kit-block">
      {items.map((item, idx) => (
        <details key={item.title} name={group} open={idx === defaultOpenIndex}>
          <summary>
            <span>{item.title}</span>
            {item.badge && <span className="tag">{item.badge}</span>}
          </summary>
          <p>{item.content}</p>
        </details>
      ))}
    </div>
  );
}
