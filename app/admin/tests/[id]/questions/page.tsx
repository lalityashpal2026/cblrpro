"use client";

import { useEffect, useState } from "react";
import { useParams } from "next/navigation";

type Question = {
  id: string;
  question_text: string;
  option_a: string;
  option_b: string;
  option_c: string;
  option_d: string;
  correct_option: string;
};

const SAMPLE_FORMAT = `Q: How many years is a Customs Broker License valid for?
A: 1 year
B: 5 years
C: 10 years
D: Forever
Correct: C
Explanation: As per the regulation, the license is valid for 10 years.

Q: What does CBLR stand for?
A: Customs Broker Licensing Regulation
B: Central Board Licensing Rule
C: Customs Business License Rule
D: Central Bureau License Regulation
Correct: A`;

function parseQuestions(raw: string) {
  const blocks = raw
    .split(/\n\s*\n/)
    .map((b) => b.trim())
    .filter(Boolean);

  const questions = [];
  const errors: string[] = [];

  for (let i = 0; i < blocks.length; i++) {
    const block = blocks[i];
    const lines = block.split("\n").map((l) => l.trim());

    const get = (prefix: string) => {
      const line = lines.find((l) => l.toLowerCase().startsWith(prefix.toLowerCase()));
      return line ? line.slice(line.indexOf(":") + 1).trim() : "";
    };

    const question_text = get("Q:");
    const option_a = get("A:");
    const option_b = get("B:");
    const option_c = get("C:");
    const option_d = get("D:");
    const correct_option = get("Correct:").toUpperCase();
    const explanation = get("Explanation:");

    if (!question_text || !option_a || !option_b || !option_c || !option_d || !correct_option) {
      errors.push(`Block ${i + 1}: a field is missing, please check.`);
      continue;
    }
    if (!["A", "B", "C", "D"].includes(correct_option)) {
      errors.push(`Block ${i + 1}: "Correct" must be A, B, C or D.`);
      continue;
    }

    questions.push({
      question_text,
      option_a,
      option_b,
      option_c,
      option_d,
      correct_option,
      explanation: explanation || undefined,
    });
  }

  return { questions, errors };
}

export default function ManageQuestionsPage() {
  const params = useParams();
  const testId = params.id as string;

  const [testTitle, setTestTitle] = useState("");
  const [existingQuestions, setExistingQuestions] = useState<Question[]>([]);
  const [rawText, setRawText] = useState("");
  const [parsedPreview, setParsedPreview] = useState<any[]>([]);
  const [parseErrors, setParseErrors] = useState<string[]>([]);
  const [submitting, setSubmitting] = useState(false);
  const [message, setMessage] = useState("");

  async function loadData() {
    const res = await fetch(`/api/admin/tests/${testId}/questions`);
    const data = await res.json();
    setTestTitle(data.test?.title || "");
    setExistingQuestions(data.questions || []);
  }

  useEffect(() => {
    loadData();
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [testId]);

  function handlePreview() {
    const { questions, errors } = parseQuestions(rawText);
    setParsedPreview(questions);
    setParseErrors(errors);
  }

  async function handleUpload() {
    if (parsedPreview.length === 0) return;
    setSubmitting(true);
    setMessage("");

    const res = await fetch(`/api/admin/tests/${testId}/questions`, {
      method: "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify({ questions: parsedPreview }),
    });
    const data = await res.json();

    setSubmitting(false);
    if (res.ok) {
      setMessage(`✅ ${data.added} question(s) added!`);
      setRawText("");
      setParsedPreview([]);
      loadData();
    } else {
      setMessage(`❌ ${data.error}`);
    }
  }

  return (
    <div>
      <h1 className="text-2xl font-bold text-slate-900">
        Add Questions — {testTitle}
      </h1>
      <p className="mt-1 text-sm text-slate-500">
        Paste your questions below in the given format. Leave one blank line between each question.
      </p>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <div className="card p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">Format Example</h3>
            <button
              onClick={() => setRawText(SAMPLE_FORMAT)}
              className="text-xs font-medium text-brand-600 hover:underline"
            >
              Fill Sample
            </button>
          </div>
          <pre className="mt-3 overflow-x-auto rounded-lg bg-slate-900 p-4 text-xs text-slate-100">
{SAMPLE_FORMAT}
          </pre>
        </div>

        <div className="card p-5">
          <h3 className="text-sm font-semibold text-slate-900">Paste Your Questions Here</h3>
          <textarea
            className="input-field mt-3 h-64 font-mono text-xs"
            value={rawText}
            onChange={(e) => setRawText(e.target.value)}
            placeholder="Q: ...\nA: ...\nB: ...\nC: ...\nD: ...\nCorrect: A"
          />
          <button onClick={handlePreview} className="btn-secondary mt-3 w-full">
            Preview
          </button>
        </div>
      </div>

      {parseErrors.length > 0 && (
        <div className="card mt-6 border-red-200 bg-red-50 p-4">
          <h3 className="text-sm font-semibold text-red-800">Some Issues Found:</h3>
          <ul className="mt-2 list-inside list-disc text-sm text-red-700">
            {parseErrors.map((e, i) => (
              <li key={i}>{e}</li>
            ))}
          </ul>
        </div>
      )}

      {parsedPreview.length > 0 && (
        <div className="card mt-6 p-5">
          <div className="flex items-center justify-between">
            <h3 className="text-sm font-semibold text-slate-900">
              Preview: {parsedPreview.length} question(s) found
            </h3>
            <button onClick={handleUpload} disabled={submitting} className="btn-primary">
              {submitting ? "Adding..." : "Add All Questions"}
            </button>
          </div>
          <div className="mt-4 max-h-80 space-y-3 overflow-y-auto">
            {parsedPreview.map((q, i) => (
              <div key={i} className="rounded-lg border border-slate-200 p-3 text-sm">
                <p className="font-medium text-slate-900">{i + 1}. {q.question_text}</p>
                <p className="mt-1 text-xs text-green-700">Correct Answer: {q.correct_option}</p>
              </div>
            ))}
          </div>
        </div>
      )}

      {message && (
        <p className="mt-4 rounded-lg bg-slate-100 px-4 py-2 text-sm">{message}</p>
      )}

      <div className="mt-8">
        <h2 className="text-lg font-semibold text-slate-900">
          Existing Questions In This Test ({existingQuestions.length})
        </h2>
        <div className="mt-4 space-y-2">
          {existingQuestions.map((q, i) => (
            <div key={q.id} className="card p-4 text-sm">
              <p className="font-medium text-slate-900">{i + 1}. {q.question_text}</p>
              <p className="mt-1 text-xs text-slate-500">Correct Answer: {q.correct_option}</p>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}
