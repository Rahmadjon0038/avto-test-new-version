import type { CheatRow, Lang } from "./cheatsheets-data";

export function CheatValue({ row, lang, hidden, onReveal }: { row: CheatRow; lang: Lang; hidden?: boolean; onReveal?: () => void }) {
  if (hidden) {
    return (
      <button type="button" className="cheatValue cheatValueHidden" onClick={onReveal}>
        ?
      </button>
    );
  }
  return (
    <div className="cheatValue">
      {row.qPre[lang] ? <span className="cheatQ">{row.qPre[lang]}</span> : null}
      <span className="cheatNum">
        {row.num}
        <small>{row.unit[lang]}</small>
      </span>
      {row.qPost[lang] ? <span className="cheatQ">{row.qPost[lang]}</span> : null}
    </div>
  );
}
