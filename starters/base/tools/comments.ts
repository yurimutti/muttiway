interface Comment {
  type: string;
  value: string;
  range: [number, number];
}

interface Context {
  sourceCode: { text: string; getAllComments: () => Comment[] };
  report: (problem: { node: Comment; message: string }) => void;
}

const TOOL_DIRECTIVE =
  /^\*?\s*(?:@ts-expect-error\s|@type\s|@vitest-environment\s|oxlint-disable-next-line (?!.*comments\/)\S.* -- \S)/;
const REASON = /^ Why: \S/;

const MESSAGE =
  "Delete this comment and let a name, a type or a test say it. " +
  "Only a reason from outside this code may stay, on one line: // Why: <reason>";

function onlyWhy(context: Context) {
  return {
    Program() {
      const { text } = context.sourceCode;
      let previousEnd = 0;
      for (const comment of context.sourceCode.getAllComments()) {
        const [start, end] = comment.range;
        const followsComment =
          previousEnd > 0 && text.slice(previousEnd, start).trim() === "";
        previousEnd = end;
        if (comment.type === "Shebang" || TOOL_DIRECTIVE.test(comment.value)) continue;

        const hasOwnLine = /(?:^|\n)[ \t]*$/.test(text.slice(0, start));
        const isReason = comment.type === "Line" && REASON.test(comment.value);
        if (isReason && hasOwnLine && !followsComment) continue;
        context.report({ node: comment, message: MESSAGE });
      }
    },
  };
}

export default {
  meta: { name: "comments" },
  rules: { "only-why": { create: onlyWhy } },
};
