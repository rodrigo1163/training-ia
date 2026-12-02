import Markdown, { type Components } from "react-markdown";

type ChatMarkdownProps = {
  compact?: boolean;
  content: string;
};

const compactComponents: Components = {
  blockquote: ({ children }) => <span>“{children}” </span>,
  br: () => <span> </span>,
  div: "span",
  h1: ({ children }) => <span>{children} </span>,
  h2: ({ children }) => <span>{children} </span>,
  h3: ({ children }) => <span>{children} </span>,
  hr: () => <span> — </span>,
  li: ({ children }) => <span>• {children} </span>,
  ol: ({ children }) => <span>{children}</span>,
  p: ({ children }) => <span>{children} </span>,
  pre: ({ children }) => <span>{children} </span>,
  strong: ({ children }) => (
    <strong className="font-semibold">{children}</strong>
  ),
  ul: ({ children }) => <span>{children}</span>,
};

const markdownClassName =
  "min-w-0 max-w-full [overflow-wrap:anywhere] [&_a]:underline [&_a]:underline-offset-2 [&_blockquote]:border-l-2 [&_blockquote]:pl-3 [&_blockquote]:italic [&_code]:rounded [&_code]:bg-background/40 [&_code]:px-1 [&_code]:py-0.5 [&_h1]:mb-2 [&_h1]:text-lg [&_h1]:font-semibold [&_h2]:mb-2 [&_h2]:text-base [&_h2]:font-semibold [&_h3]:mb-1 [&_h3]:font-semibold [&_li]:my-0.5 [&_ol]:my-2 [&_ol]:list-decimal [&_ol]:pl-5 [&_p]:m-0 [&_p+p]:mt-2 [&_pre]:my-2 [&_pre]:overflow-x-auto [&_pre]:rounded-md [&_pre]:bg-background/40 [&_pre]:p-2 [&_strong]:font-semibold [&_ul]:my-2 [&_ul]:list-disc [&_ul]:pl-5";

export function ChatMarkdown({ compact = false, content }: ChatMarkdownProps) {
  const markdown = (
    <Markdown
      components={compact ? compactComponents : undefined}
      skipHtml
    >
      {content}
    </Markdown>
  );

  if (compact) {
    return (
      <span className="inline max-w-full [overflow-wrap:anywhere] [&_a]:underline [&_a]:underline-offset-2 [&_strong]:font-semibold">
        {markdown}
      </span>
    );
  }

  return <div className={markdownClassName}>{markdown}</div>;
}
