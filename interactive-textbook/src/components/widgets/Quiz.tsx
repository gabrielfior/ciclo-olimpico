import { useState } from "react";
import { useAnalytics } from "../../lib/analytics";

export interface QuizOption {
  text: string;
  correct?: boolean;
}

interface QuizProps {
  question: string;
  options: QuizOption[];
  explanation: React.ReactNode;
  /** Short id used in analytics labels. */
  id: string;
}

/** An inline single-answer knowledge check with feedback. */
export function Quiz({ question, options, explanation, id }: QuizProps) {
  const { track } = useAnalytics();
  const [picked, setPicked] = useState<number | null>(null);
  const answered = picked !== null;
  const isCorrect = answered && !!options[picked!]?.correct;

  const choose = (i: number) => {
    if (answered) return;
    setPicked(i);
    track("quiz_answer", `${id}:${options[i].correct ? "correct" : "wrong"}`);
  };

  return (
    <div className="quiz" role="group" aria-label="Knowledge check">
      <div className="quiz-q">
        <span className="quiz-tag">Check yourself</span>
        {question}
      </div>
      <ul className="quiz-opts">
        {options.map((opt, i) => {
          const state = !answered
            ? ""
            : opt.correct
              ? " correct"
              : i === picked
                ? " wrong"
                : " dim";
          return (
            <li key={i}>
              <button
                type="button"
                className={"quiz-opt" + state}
                onClick={() => choose(i)}
                disabled={answered}
              >
                <span className="quiz-mark">
                  {answered && opt.correct ? "✓" : answered && i === picked ? "✕" : String.fromCharCode(65 + i)}
                </span>
                {opt.text}
              </button>
            </li>
          );
        })}
      </ul>
      {answered && (
        <div className={"quiz-feedback" + (isCorrect ? " ok" : " no")}>
          <b>{isCorrect ? "Correct." : "Not quite."}</b> {explanation}
        </div>
      )}
    </div>
  );
}
