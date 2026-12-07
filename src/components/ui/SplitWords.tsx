import { Fragment } from "react";

/**
 * Splits a headline into word spans so it can rise in word by word.
 * Plays on load inside `.words-in`, or when a parent `<Reveal variant="words">`
 * becomes visible. The words stay plain text, so screen readers read them normally.
 */
export function SplitWords({ text, lines }: { text?: string; lines?: string[] }) {
  const rows = lines ?? [text ?? ""];
  let i = 0;
  return (
    <>
      {rows.map((row, r) => (
        <Fragment key={r}>
          {r > 0 && <br />}
          {row.split(" ").map((w, k) => (
            <Fragment key={k}>
              {k > 0 && " "}
              <span className="w" style={{ "--i": i++ } as React.CSSProperties}>
                {w}
              </span>
            </Fragment>
          ))}
        </Fragment>
      ))}
    </>
  );
}
