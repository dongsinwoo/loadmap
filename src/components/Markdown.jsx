import { memo } from "react";
import ReactMarkdown from "react-markdown";
import remarkGfm from "remark-gfm";
import remarkMath from "remark-math";
import rehypeKatex from "rehype-katex";
import rehypeHighlight from "rehype-highlight";
import rehypeRaw from "rehype-raw";
import rehypeSlug from "rehype-slug";

const remarkPlugins = [remarkGfm, remarkMath];
// rehypeRaw 를 먼저 돌려 마크다운 안의 인라인 SVG/HTML 을 살린 뒤 나머지를 적용한다.
const rehypePlugins = [rehypeRaw, rehypeSlug, rehypeKatex, [rehypeHighlight, { detect: true, ignoreMissing: true }]];

const components = {
  // 넓은 표가 페이지를 가로로 밀지 않도록 스크롤 컨테이너로 감싼다
  table: ({ node, ...props }) => (
    <div className="table-wrap">
      <table {...props} />
    </div>
  ),
  a: ({ node, ...props }) =>
    props.href?.startsWith("http") ? <a target="_blank" rel="noreferrer" {...props} /> : <a {...props} />,
};

/** 레슨 본문·문제 지문 공용 마크다운 렌더러 (GFM + KaTeX + 코드 하이라이팅 + 인라인 SVG) */
function Markdown({ children, className = "prose" }) {
  return (
    <div className={className}>
      <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins} components={components}>
        {children || ""}
      </ReactMarkdown>
    </div>
  );
}

export default memo(Markdown);

/** 한 줄짜리 지문용 — 블록 여백 없이 인라인 흐름 유지 */
export const MarkdownInline = memo(function MarkdownInline({ children }) {
  return (
    <ReactMarkdown remarkPlugins={remarkPlugins} rehypePlugins={rehypePlugins}>
      {children || ""}
    </ReactMarkdown>
  );
});
