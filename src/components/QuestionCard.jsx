import { useState } from "react";
import Markdown from "./Markdown.jsx";
import CodeRunner from "./CodeRunner.jsx";
import CodeFill from "./CodeFill.jsx";
import { formatAnswer } from "../engine/grading.js";
import { answerCode } from "../lib/codefill.js";

const TYPE_LABEL = {
  mcq: "객관식",
  multi: "복수정답",
  order: "순서배열",
  short: "단답",
  numeric: "계산",
  cloze: "빈칸",
  code: "코드작성",
  assemble: "코드 조합",
  fillin: "코드 빈칸",
};

const isCodeFill = (item) => item.type === "assemble" || item.type === "fillin";

/** 해설 본문 — 코드 문항은 모범답안·완성 코드를 덧붙인다 */
function explanationOf(item) {
  if (item.type === "code" && item.model)
    return `${item.explanation || ""}\n\n**모범답안**\n\n\`\`\`${item.lang || "c"}\n${item.model}\n\`\`\``;
  if (isCodeFill(item))
    return `${item.explanation || ""}\n\n**완성 코드**\n\n\`\`\`${item.lang || "python"}\n${answerCode(item)}\n\`\`\``;
  return item.explanation;
}

/**
 * 문항 하나를 렌더한다. 채점 여부(result)에 따라 정답/오답 표시와 해설을 보여준다.
 *
 * @param {object} item      문항
 * @param {number} index     1부터의 문항 번호
 * @param {any}    given     현재 답안
 * @param {func}   onAnswer  (value) => void
 * @param {object} result    { correct } — null 이면 아직 미채점
 * @param {bool}   showAnswer 해설/정답 표시 여부
 */
export default function QuestionCard({ item, index, given, onAnswer, result, showAnswer, headerRight }) {
  const locked = !!result;

  return (
    <div className="q-card">
      <div className="q-head">
        <span className="qn">{String(index).padStart(2, "0")}</span>
        <span style={{ fontSize: 11.5, color: "var(--sub)" }}>{TYPE_LABEL[item.type] || item.type}</span>
        <span className="qmeta">
          {headerRight}
          {item.difficulty && <span title="난이도">{"★".repeat(item.difficulty)}</span>}
        </span>
      </div>

      <div className="q-body">
        <div className="q-stem">
          <Markdown className="prose">{item.stem}</Markdown>
        </div>
        <AnswerInput item={item} given={given} onAnswer={onAnswer} result={result} locked={locked} />
      </div>

      {result && result.correct !== null && (
        <div className={`q-verdict ${result.correct ? "ok" : "no"}`}>
          {result.correct ? "✓ 정답" : `✗ 오답 — 정답: ${formatAnswer(item)}`}
        </div>
      )}
      {result && result.correct === null && (
        <div className="q-verdict ok" style={{ background: "var(--amberl)", color: "var(--amber)" }}>
          ✎ 자가채점 문항 — 모범답안과 비교해 스스로 판정하세요
        </div>
      )}

      {showAnswer && (item.explanation || item.type === "code" || isCodeFill(item)) && (
        <div className="q-expl">
          <span className="lab">해설</span>
          <Markdown className="prose">{explanationOf(item)}</Markdown>
        </div>
      )}
    </div>
  );
}

function AnswerInput({ item, given, onAnswer, result, locked }) {
  switch (item.type) {
    case "mcq":
      return (
        <div className="choices">
          {item.choices.map((c, i) => (
            <button
              key={i}
              type="button"
              disabled={locked}
              className={`choice ${choiceCls(i, given, item.answer, result, false)}`}
              onClick={() => onAnswer(i)}
            >
              <span className="cn">{i + 1}</span>
              <span style={{ flex: 1 }}>
                <Markdown className="md-inline">{String(c)}</Markdown>
              </span>
            </button>
          ))}
        </div>
      );

    case "multi":
    case "order": {
      const arr = Array.isArray(given) ? given : [];
      return (
        <>
          <div className="choices">
            {item.choices.map((c, i) => {
              const pos = arr.indexOf(i);
              return (
                <button
                  key={i}
                  type="button"
                  disabled={locked}
                  className={`choice ${choiceCls(i, arr, item.answer, result, true)}`}
                  onClick={() =>
                    onAnswer(item.type === "multi" ? toggleIn(arr, i) : pos >= 0 ? arr.filter((x) => x !== i) : [...arr, i])
                  }
                >
                  <span className="cn">{item.type === "order" && pos >= 0 ? pos + 1 : i + 1}</span>
                  <span style={{ flex: 1 }}>
                    <Markdown className="md-inline">{String(c)}</Markdown>
                  </span>
                </button>
              );
            })}
          </div>
          {item.type === "order" && (
            <p style={{ fontSize: 11.5, color: "var(--sub)", margin: "8px 0 0" }}>
              순서대로 눌러 배열하세요. 다시 누르면 취소됩니다.
            </p>
          )}
        </>
      );
    }

    case "cloze": {
      const arr = Array.isArray(given) ? given : [];
      return (
        <div style={{ display: "flex", flexDirection: "column", gap: 8, marginTop: 13 }}>
          {item.answer.map((_, i) => (
            <div key={i} className="short-answer" style={{ marginTop: 0 }}>
              <span style={{ fontSize: 12, color: "var(--sub)", alignSelf: "center", minWidth: 44 }}>({i + 1})</span>
              <input
                disabled={locked}
                value={arr[i] || ""}
                onChange={(e) => {
                  const next = [...arr];
                  next[i] = e.target.value;
                  onAnswer(next);
                }}
                placeholder="빈칸에 들어갈 말"
                style={result ? { borderColor: result.detail?.[i] ? "var(--grn)" : "var(--red)" } : undefined}
              />
            </div>
          ))}
        </div>
      );
    }

    case "code":
      // 테스트케이스가 있으면 실행·자동채점 에디터, 없으면 자가채점용 텍스트영역
      return Array.isArray(item.tests) && item.tests.length > 0 ? (
        <CodeRunner item={item} given={given} onAnswer={onAnswer} locked={locked} />
      ) : (
        <textarea
          className="memo mono"
          disabled={locked}
          style={{ minHeight: 160, fontSize: 12.5 }}
          value={given || ""}
          onChange={(e) => onAnswer(e.target.value)}
          placeholder="코드를 작성하세요"
        />
      );

    case "assemble":
    case "fillin":
      return <CodeFill item={item} given={given} onAnswer={onAnswer} result={result} locked={locked} />;

    case "short":
    case "numeric":
    default:
      return (
        <div className="short-answer">
          <input
            disabled={locked}
            value={given ?? ""}
            onChange={(e) => onAnswer(item.type === "numeric" ? e.target.value : e.target.value)}
            placeholder={item.type === "numeric" ? "숫자로 입력" : "정답을 입력"}
            inputMode={item.type === "numeric" ? "decimal" : "text"}
          />
        </div>
      );
  }
}

const toggleIn = (arr, i) => (arr.includes(i) ? arr.filter((x) => x !== i) : [...arr, i]);

function choiceCls(i, given, answer, result, isArray) {
  const selected = isArray ? (given || []).includes(i) : given === i;
  if (!result) return selected ? "sel" : "";
  const isAnswer = (answer || []).includes(i);
  if (isAnswer) return "correct";
  if (selected) return "wrong";
  return "";
}

/** 힌트 토글 (연습 모드에서만) */
export function HintBox({ hint }) {
  const [open, setOpen] = useState(false);
  if (!hint) return null;
  return (
    <div style={{ marginTop: 10 }}>
      <button className="btn sm" onClick={() => setOpen((v) => !v)}>
        💡 힌트 {open ? "닫기" : "보기"}
      </button>
      {open && (
        <div
          style={{
            marginTop: 8,
            fontSize: 12.5,
            lineHeight: 1.7,
            color: "#7A5A1F",
            background: "var(--amberl)",
            border: "1px solid var(--amber-line)",
            borderRadius: 8,
            padding: "9px 12px",
          }}
        >
          {hint}
        </div>
      )}
    </div>
  );
}
