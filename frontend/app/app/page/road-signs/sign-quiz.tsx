"use client";

import { useCallback, useEffect, useMemo, useState } from "react";
import { Check, RotateCcw, Trophy, X } from "lucide-react";
import { getImageVariants, resolveQuestionImage } from "@/lib/question-image";
import { signListImage } from "@/lib/sign-thumbs";

export type QuizSign = { id: number; code: string; group: string; name: string; image: string };
export type QuizGroup = { key: string; title: string };

type Question = {
  sign: QuizSign;
  // "name": rasm ko'rsatiladi, nom tanlanadi; "image": nom ko'rsatiladi, rasm tanlanadi.
  kind: "name" | "image";
  options: QuizSign[];
};

type T = (key: string, vars?: Record<string, string | number>) => string;

const COUNTS = [10, 20, 30];

function shuffle<V>(items: V[]): V[] {
  const out = items.slice();
  for (let i = out.length - 1; i > 0; i -= 1) {
    const j = Math.floor(Math.random() * (i + 1));
    [out[i], out[j]] = [out[j], out[i]];
  }
  return out;
}

// Chalg'ituvchi variantlar avval shu guruhdan (o'xshash belgilar) olinadi, yetmasa boshqa guruhlardan.
function buildQuestions(pool: QuizSign[], all: QuizSign[], count: number): Question[] {
  const withImages = all.filter((sign) => sign.image);
  return shuffle(pool.filter((sign) => sign.image))
    .slice(0, count)
    .map((sign, index) => {
      const kind: Question["kind"] = index % 3 === 2 ? "image" : "name";
      const sameName = (other: QuizSign) => other.name.trim().toLowerCase() === sign.name.trim().toLowerCase();
      const sameGroup = shuffle(withImages.filter((other) => other.id !== sign.id && other.group === sign.group && !sameName(other)));
      const others = shuffle(withImages.filter((other) => other.id !== sign.id && other.group !== sign.group && !sameName(other)));
      const distractors: QuizSign[] = [];
      for (const candidate of [...sameGroup, ...others]) {
        if (distractors.length >= 3) break;
        if (distractors.some((picked) => picked.name.trim().toLowerCase() === candidate.name.trim().toLowerCase())) continue;
        distractors.push(candidate);
      }
      return { sign, kind, options: shuffle([sign, ...distractors]) };
    });
}

function SignPicture({ sign, sizes }: { sign: QuizSign; sizes: string }) {
  const variants = getImageVariants(sign.image);
  const list = signListImage(sign.image, variants ? variants.s : null);
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={list.src || resolveQuestionImage(sign.image)}
      srcSet={list.srcSet}
      sizes={list.srcSet ? sizes : undefined}
      alt=""
      decoding="async"
    />
  );
}

export default function SignQuiz({ signs, groups, t }: { signs: QuizSign[]; groups: QuizGroup[]; t: T }) {
  const [group, setGroup] = useState<string>("");
  const [count, setCount] = useState<number>(10);
  const [questions, setQuestions] = useState<Question[] | null>(null);
  const [index, setIndex] = useState(0);
  const [answers, setAnswers] = useState<Record<number, number>>({});

  const pool = useMemo(() => (group ? signs.filter((sign) => sign.group === group) : signs).filter((sign) => sign.image), [signs, group]);

  const start = useCallback(
    (source?: QuizSign[]) => {
      const base = source && source.length ? source : pool;
      const size = source && source.length ? source.length : count === 0 ? base.length : count;
      setQuestions(buildQuestions(base, signs, size));
      setIndex(0);
      setAnswers({});
    },
    [pool, signs, count]
  );

  const finished = Boolean(questions && index >= questions.length);
  const current = questions && !finished ? questions[index] : null;
  const chosen = current ? answers[index] : undefined;
  const answered = chosen !== undefined;

  const choose = useCallback(
    (optionId: number) => {
      if (!current || answered) return;
      setAnswers((prev) => ({ ...prev, [index]: optionId }));
    },
    [current, answered, index]
  );

  const next = useCallback(() => {
    if (!questions || !answered) return;
    setIndex((value) => value + 1);
  }, [questions, answered]);

  useEffect(() => {
    if (!current) return undefined;
    const onKey = (event: KeyboardEvent) => {
      const target = event.target as HTMLElement | null;
      if (target && ["INPUT", "TEXTAREA", "SELECT"].includes(target.tagName)) return;
      // F1–F4 ham, oddiy raqamlar ham ishlaydi.
      const n = Number(event.key.replace(/^F(?=\d$)/i, ""));
      if (n >= 1 && n <= current.options.length) {
        event.preventDefault();
        choose(current.options[n - 1].id);
      } else if (event.key === "Enter" && answered) {
        event.preventDefault();
        next();
      }
    };
    window.addEventListener("keydown", onKey);
    return () => window.removeEventListener("keydown", onKey);
  }, [current, answered, choose, next]);

  // ---- Sozlash ekrani ---------------------------------------------------------------------------
  if (!questions) {
    return (
      <div className="signQuizSetup card">
        <div className="signQuizSetupIcon">
          <Trophy className="lucide" aria-hidden="true" />
        </div>
        <p className="signQuizIntro">{t("roadSigns.quizIntro")}</p>
        <div className="signQuizField">
          <div className="signQuizLabel">{t("roadSigns.quizGroup")}</div>
          <div className="signQuizChips">
            <button type="button" className={`signQuizChip ${group === "" ? "active" : ""}`} onClick={() => setGroup("")}>
              {t("roadSigns.quizAllGroups")} <span>{signs.length}</span>
            </button>
            {groups.map((item) => {
              const total = signs.filter((sign) => sign.group === item.key).length;
              if (!total) return null;
              return (
                <button key={item.key} type="button" className={`signQuizChip ${group === item.key ? "active" : ""}`} onClick={() => setGroup(item.key)}>
                  {item.title} <span>{total}</span>
                </button>
              );
            })}
          </div>
        </div>
        <div className="signQuizField">
          <div className="signQuizLabel">{t("roadSigns.quizCount")}</div>
          <div className="signQuizChips">
            {COUNTS.filter((value) => value < pool.length).map((value) => (
              <button key={value} type="button" className={`signQuizChip ${count === value ? "active" : ""}`} onClick={() => setCount(value)}>
                {value}
              </button>
            ))}
            <button type="button" className={`signQuizChip ${count === 0 || count >= pool.length ? "active" : ""}`} onClick={() => setCount(0)}>
              {t("roadSigns.quizAll")} <span>{pool.length}</span>
            </button>
          </div>
        </div>
        <button type="button" className="btn btn-primary signQuizStart" onClick={() => start()} disabled={pool.length < 2}>
          {t("roadSigns.quizStart")}
        </button>
      </div>
    );
  }

  // ---- Natija ekrani ----------------------------------------------------------------------------
  if (finished) {
    const mistakes = questions.filter((question, i) => answers[i] !== question.sign.id).map((question) => question.sign);
    const ok = questions.length - mistakes.length;
    const ratio = questions.length ? ok / questions.length : 0;
    return (
      <div className="signQuizResult card">
        <div className="signQuizScoreRing" style={{ ["--p" as any]: `${Math.round(ratio * 100)}%` }}>
          <span>{Math.round(ratio * 100)}%</span>
        </div>
        <div className="signQuizScoreText">{t("roadSigns.quizScore", { ok, total: questions.length })}</div>
        <div className="muted">{ratio === 1 ? t("roadSigns.quizPerfect") : ratio >= 0.7 ? t("roadSigns.quizGood") : t("roadSigns.quizBad")}</div>
        <div className="signQuizResultActions">
          {mistakes.length ? (
            <button type="button" className="btn btn-primary" onClick={() => start(mistakes)}>
              <RotateCcw className="lucide" aria-hidden="true" /> {t("roadSigns.quizRetryMistakes")}
            </button>
          ) : null}
          <button type="button" className="btn btn-ghost" onClick={() => start()}>
            {t("roadSigns.quizRetry")}
          </button>
          <button type="button" className="btn btn-ghost" onClick={() => setQuestions(null)}>
            {t("roadSigns.quizExit")}
          </button>
        </div>
        {mistakes.length ? (
          <div className="signQuizMistakes">
            <div className="signQuizLabel">{t("roadSigns.quizMistakes")}</div>
            <div className="signQuizMistakeList">
              {mistakes.map((sign) => (
                <div key={sign.id} className="signQuizMistake">
                  <span className="signQuizMistakeImg">
                    <SignPicture sign={sign} sizes="64px" />
                  </span>
                  <span>
                    <b>{sign.code}</b> {sign.name}
                  </span>
                </div>
              ))}
            </div>
          </div>
        ) : null}
      </div>
    );
  }

  // ---- Savol ekrani -----------------------------------------------------------------------------
  const question = current!;
  const progress = Math.round((index / questions.length) * 100);
  const correctSoFar = Object.entries(answers).filter(([i, id]) => questions[Number(i)]?.sign.id === id).length;

  return (
    <div className="signQuiz card">
      <div className="signQuizTop">
        <span className="signQuizCounter">
          {index + 1} / {questions.length}
        </span>
        <span className="signQuizBar">
          <span style={{ width: `${progress}%` }} />
        </span>
        <span className="signQuizOk">
          <Check className="lucide" aria-hidden="true" /> {correctSoFar}
        </span>
        <button type="button" className="iconBtn" onClick={() => setQuestions(null)} aria-label={t("roadSigns.quizExit")}>
          <X className="lucide" aria-hidden="true" />
        </button>
      </div>

      {question.kind === "name" ? (
        <>
          <div className="signQuizPrompt">{t("roadSigns.quizWhatSign")}</div>
          <div className="signQuizHero">
            <SignPicture sign={question.sign} sizes="(max-width: 600px) 52vw, 200px" />
          </div>
          <div className="signQuizOptions">
            {question.options.map((option, i) => {
              const state = !answered ? "" : option.id === question.sign.id ? "correct" : option.id === chosen ? "wrong" : "dim";
              return (
                <button key={option.id} type="button" className={`signQuizOption ${state}`} onClick={() => choose(option.id)} disabled={answered}>
                  <span className="signQuizKey">F{i + 1}</span>
                  <span>{option.name}</span>
                </button>
              );
            })}
          </div>
        </>
      ) : (
        <>
          <div className="signQuizPrompt">{t("roadSigns.quizFindSign")}</div>
          <div className="signQuizNamePrompt">«{question.sign.name}»</div>
          <div className="signQuizImageOptions">
            {question.options.map((option, i) => {
              const state = !answered ? "" : option.id === question.sign.id ? "correct" : option.id === chosen ? "wrong" : "dim";
              return (
                <button key={option.id} type="button" className={`signQuizImageOption ${state}`} onClick={() => choose(option.id)} disabled={answered}>
                  <span className="signQuizKey">F{i + 1}</span>
                  <SignPicture sign={option} sizes="(max-width: 600px) 40vw, 160px" />
                  {answered ? <span className="signQuizImageCaption">{option.code}</span> : null}
                </button>
              );
            })}
          </div>
        </>
      )}

      <div className="signQuizFooter">
        {answered ? (
          <div className={`signQuizVerdict ${chosen === question.sign.id ? "ok" : "bad"}`}>
            {chosen === question.sign.id ? t("roadSigns.quizCorrect") : `${t("roadSigns.quizWrong")} — ${question.sign.code} ${question.sign.name}`}
          </div>
        ) : (
          <div className="muted signQuizHint">{t("roadSigns.quizKeysHint")}</div>
        )}
        <button type="button" className="btn btn-primary" onClick={next} disabled={!answered}>
          {index + 1 >= questions.length ? t("roadSigns.quizFinish") : t("roadSigns.quizNext")}
        </button>
      </div>
    </div>
  );
}
