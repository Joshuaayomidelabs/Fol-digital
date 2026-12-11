import { useCallback, useEffect, useMemo, useState } from 'react';
import {
  AlertCircle,
  CheckCircle2,
  HelpCircle,
  Loader2,
  Trash2,
} from 'lucide-react';
import {
  deleteQuizQuestions,
  fetchQuizQuestions,
  getAdminErrorMessage,
  saveQuizQuestions,
  type QuizQuestionInput,
  type QuizQuestionRow,
} from '../../lib/admin';
import type { AccessLevel } from '../../lib/content';
import { Button } from '../Button';
import { ConfirmDialog } from './ConfirmDialog';

const QUESTION_COUNT = 5;
const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;
const MAX_QUESTION_CHARS = 300;
const MIN_QUESTION_CHARS = 5;
const MAX_EXPLANATION_CHARS = 300;

export interface QuizQuestionDraft {
  question: string;
  options: [string, string, string, string];
  correctIndex: number | null;
  explanation: string;
}

interface QuestionValidationErrors {
  question?: string;
  options?: string;
  emptyOptionIndices?: number[];
  duplicateOptionIndices?: number[];
  correctIndex?: string;
  explanation?: string;
}

function createEmptyQuestion(): QuizQuestionDraft {
  return {
    question: '',
    options: ['', '', '', ''],
    correctIndex: null,
    explanation: '',
  };
}

function createEmptyQuiz(): QuizQuestionDraft[] {
  return Array.from({ length: QUESTION_COUNT }, createEmptyQuestion);
}

function draftsFromRows(rows: QuizQuestionRow[]): QuizQuestionDraft[] {
  const next = createEmptyQuiz();
  for (const row of rows) {
    const idx = row.position - 1;
    if (idx >= 0 && idx < QUESTION_COUNT) {
      next[idx] = {
        question: row.question,
        options: [
          row.options[0] ?? '',
          row.options[1] ?? '',
          row.options[2] ?? '',
          row.options[3] ?? '',
        ],
        correctIndex:
          row.correct_index >= 0 && row.correct_index <= 3
            ? row.correct_index
            : null,
        explanation: row.explanation ?? '',
      };
    }
  }
  return next;
}

function areQuizDraftsEqual(
  a: QuizQuestionDraft[],
  b: QuizQuestionDraft[]
): boolean {
  if (a.length !== b.length) return false;
  return a.every((qa, idx) => {
    const qb = b[idx];
    return (
      qa.question === qb.question &&
      qa.correctIndex === qb.correctIndex &&
      qa.explanation === qb.explanation &&
      qa.options[0] === qb.options[0] &&
      qa.options[1] === qb.options[1] &&
      qa.options[2] === qb.options[2] &&
      qa.options[3] === qb.options[3]
    );
  });
}

function validateQuizDrafts(
  drafts: QuizQuestionDraft[]
): QuestionValidationErrors[] {
  return drafts.map((draft) => {
    const err: QuestionValidationErrors = {};
    const trimmedQuestion = draft.question.trim();

    if (!trimmedQuestion) {
      err.question = 'Please enter a question.';
    } else if (trimmedQuestion.length < MIN_QUESTION_CHARS) {
      err.question = `Question must be at least ${MIN_QUESTION_CHARS} characters.`;
    } else if (trimmedQuestion.length > MAX_QUESTION_CHARS) {
      err.question = `Question must be ${MAX_QUESTION_CHARS} characters or fewer.`;
    }

    const emptyIndices: number[] = [];
    const seen = new Map<string, number[]>();

    draft.options.forEach((opt, optIdx) => {
      const trimmedOpt = opt.trim();
      if (!trimmedOpt) {
        emptyIndices.push(optIdx);
      } else {
        const key = trimmedOpt.toLowerCase();
        const existing = seen.get(key) ?? [];
        existing.push(optIdx);
        seen.set(key, existing);
      }
    });

    const duplicateIndices: number[] = [];
    seen.forEach((indices) => {
      if (indices.length > 1) {
        duplicateIndices.push(...indices);
      }
    });

    if (emptyIndices.length > 0 && duplicateIndices.length > 0) {
      err.options =
        'Fill in all four options (A to D) and make sure each option is different.';
      err.emptyOptionIndices = emptyIndices;
      err.duplicateOptionIndices = duplicateIndices;
    } else if (emptyIndices.length > 0) {
      err.options = 'Please fill in all four options (A to D).';
      err.emptyOptionIndices = emptyIndices;
    } else if (duplicateIndices.length > 0) {
      err.options = 'All four options in a question must be different.';
      err.duplicateOptionIndices = duplicateIndices;
    }

    if (
      draft.correctIndex === null ||
      draft.correctIndex < 0 ||
      draft.correctIndex > 3
    ) {
      err.correctIndex = 'Please choose the correct answer (A to D).';
    }

    if (draft.explanation.trim().length > MAX_EXPLANATION_CHARS) {
      err.explanation = `Explanation must be ${MAX_EXPLANATION_CHARS} characters or fewer.`;
    }

    return err;
  });
}

function formatAccessLabel(level: AccessLevel): string {
  if (level === 'paid') return 'Paid';
  if (level === 'members') return 'Members';
  return 'Free';
}

interface AdminQuizSectionProps {
  itemId: string;
  accessLevel: AccessLevel;
  titleSaving: boolean;
  onDirtyChange: (dirty: boolean) => void;
}

export function AdminQuizSection({
  itemId,
  accessLevel,
  titleSaving,
  onDirtyChange,
}: AdminQuizSectionProps) {
  const [loading, setLoading] = useState(true);
  const [loadError, setLoadError] = useState<string | null>(null);
  const [reloadToken, setReloadToken] = useState(0);

  const [questions, setQuestions] = useState<QuizQuestionDraft[]>(
    createEmptyQuiz
  );
  const [baseline, setBaseline] = useState<QuizQuestionDraft[]>(
    createEmptyQuiz
  );
  const [hasSavedQuiz, setHasSavedQuiz] = useState(false);

  const [validationErrors, setValidationErrors] = useState<
    QuestionValidationErrors[]
  >([]);
  const [savingQuiz, setSavingQuiz] = useState(false);
  const [removingQuiz, setRemovingQuiz] = useState(false);
  const [removeConfirmOpen, setRemoveConfirmOpen] = useState(false);

  const [quizError, setQuizError] = useState<string | null>(null);
  const [quizSuccess, setQuizSuccess] = useState<string | null>(null);

  useEffect(() => {
    let cancelled = false;

    async function loadQuiz() {
      setLoading(true);
      setLoadError(null);
      setQuizError(null);
      setQuizSuccess(null);
      setValidationErrors([]);

      const { data, errorKind } = await fetchQuizQuestions(itemId);
      if (cancelled) return;

      if (errorKind) {
        setLoadError(getAdminErrorMessage(errorKind));
        setLoading(false);
        return;
      }

      const initialDrafts =
        data.length > 0 ? draftsFromRows(data) : createEmptyQuiz();
      setQuestions(initialDrafts);
      setBaseline(initialDrafts);
      setHasSavedQuiz(data.length > 0);
      setLoading(false);
    }

    void loadQuiz();

    return () => {
      cancelled = true;
    };
  }, [itemId, reloadToken]);

  const isQuizDirty = useMemo(
    () => !loading && !loadError && !areQuizDraftsEqual(questions, baseline),
    [loading, loadError, questions, baseline]
  );

  useEffect(() => {
    onDirtyChange(isQuizDirty);
  }, [isQuizDirty, onDirtyChange]);

  useEffect(() => {
    return () => {
      onDirtyChange(false);
    };
  }, [onDirtyChange]);

  const busy = titleSaving || savingQuiz || removingQuiz;

  const updateQuestionField = useCallback(
    (index: number, patch: Partial<QuizQuestionDraft>) => {
      setQuizSuccess(null);
      setQuizError(null);
      setQuestions((prev) =>
        prev.map((q, i) => (i === index ? { ...q, ...patch } : q))
      );
      setValidationErrors((prev) => {
        if (prev.length === 0) return prev;
        return prev.map((err, i) => {
          if (i !== index) return err;
          const nextErr = { ...err };
          if ('question' in patch) delete nextErr.question;
          if ('correctIndex' in patch) delete nextErr.correctIndex;
          if ('explanation' in patch) delete nextErr.explanation;
          return nextErr;
        });
      });
    },
    []
  );

  const updateOptionText = useCallback(
    (questionIdx: number, optionIdx: number, value: string) => {
      setQuizSuccess(null);
      setQuizError(null);
      setQuestions((prev) =>
        prev.map((q, i) => {
          if (i !== questionIdx) return q;
          const nextOptions: [string, string, string, string] = [
            q.options[0],
            q.options[1],
            q.options[2],
            q.options[3],
          ];
          nextOptions[optionIdx] = value;
          return { ...q, options: nextOptions };
        })
      );
      setValidationErrors((prev) => {
        if (prev.length === 0) return prev;
        return prev.map((err, i) => {
          if (i !== questionIdx) return err;
          const nextErr = { ...err };
          delete nextErr.options;
          delete nextErr.emptyOptionIndices;
          delete nextErr.duplicateOptionIndices;
          return nextErr;
        });
      });
    },
    []
  );

  const handleSaveQuiz = async () => {
    if (busy || loading) return;

    setQuizError(null);
    setQuizSuccess(null);

    const perQuestionErrors = validateQuizDrafts(questions);
    const hasAnyError = perQuestionErrors.some(
      (err) =>
        Boolean(err.question) ||
        Boolean(err.options) ||
        Boolean(err.correctIndex) ||
        Boolean(err.explanation)
    );

    if (hasAnyError) {
      setValidationErrors(perQuestionErrors);
      setQuizError('Please fix the highlighted quiz fields before saving.');
      return;
    }

    setValidationErrors([]);

    const payload: QuizQuestionInput[] = questions.map((q, idx) => ({
      position: idx + 1,
      question: q.question.trim(),
      options: [
        q.options[0].trim(),
        q.options[1].trim(),
        q.options[2].trim(),
        q.options[3].trim(),
      ],
      correct_index: q.correctIndex as number,
      explanation: q.explanation.trim() || null,
    }));

    setSavingQuiz(true);
    try {
      const result = await saveQuizQuestions(itemId, payload);
      if (result.errorKind) {
        if (result.stage === 'insert') {
          setHasSavedQuiz(false);
          setQuizError(
            result.errorKind === 'permission'
              ? getAdminErrorMessage('permission')
              : 'Existing quiz questions were cleared, but saving the new questions failed. Your answers are still on screen — please try Save quiz again.'
          );
        } else {
          setQuizError(getAdminErrorMessage(result.errorKind));
        }
        return;
      }

      const savedDrafts =
        result.data.length > 0
          ? draftsFromRows(result.data)
          : payload.map((row) => ({
              question: row.question,
              options: row.options,
              correctIndex: row.correct_index,
              explanation: row.explanation ?? '',
            }));

      setQuestions(savedDrafts);
      setBaseline(savedDrafts);
      setHasSavedQuiz(true);
      setQuizSuccess('Quiz saved.');
    } finally {
      setSavingQuiz(false);
    }
  };

  const handleConfirmRemoveQuiz = async () => {
    if (removingQuiz) return;

    setRemovingQuiz(true);
    setQuizError(null);
    setQuizSuccess(null);

    try {
      const { data: removed, errorKind } = await deleteQuizQuestions(itemId);
      if (errorKind || !removed) {
        setRemoveConfirmOpen(false);
        setQuizError(getAdminErrorMessage(errorKind));
        return;
      }

      const empty = createEmptyQuiz();
      setQuestions(empty);
      setBaseline(empty);
      setHasSavedQuiz(false);
      setValidationErrors([]);
      setRemoveConfirmOpen(false);
      setQuizSuccess('Quiz removed.');
    } finally {
      setRemovingQuiz(false);
    }
  };

  return (
    <section
      aria-labelledby="admin-quiz-heading"
      className="rounded-[20px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-7 space-y-6"
    >
      <div className="flex flex-wrap items-start justify-between gap-3">
        <div className="space-y-1.5 max-w-[660px]">
          <div className="flex flex-wrap items-center gap-2.5">
            <h2
              id="admin-quiz-heading"
              className="font-heading text-[20px] font-bold tracking-[-0.02em] text-[var(--ink)]"
            >
              Quiz
            </h2>
            {hasSavedQuiz && !isQuizDirty && (
              <span className="inline-flex items-center rounded-full bg-[var(--mint)] px-2.5 py-0.5 font-heading text-[11px] font-bold text-[var(--ink)]">
                Quiz ready
              </span>
            )}
            {isQuizDirty && (
              <span className="inline-flex items-center rounded-full border border-amber-300 bg-amber-50 px-2.5 py-0.5 font-heading text-[11px] font-bold text-amber-900">
                Unsaved quiz changes
              </span>
            )}
          </div>
          <p className="font-sans text-[14px] leading-[1.6] text-[var(--ink-soft)]">
            Five questions that check the reader understood the title. Users
            must score at least 60% to complete it and earn Growth Points.
            Quizzes are only available for titles with Access = Free.
          </p>
        </div>

        {hasSavedQuiz && !loading && !loadError && (
          <button
            type="button"
            disabled={busy}
            onClick={() => setRemoveConfirmOpen(true)}
            className="inline-flex min-h-[44px] items-center gap-1.5 rounded-full border border-red-200 bg-red-50 px-4 py-2 font-heading text-[13px] font-bold text-red-700 whitespace-nowrap transition-colors hover:bg-red-100 disabled:cursor-not-allowed disabled:opacity-60 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)]"
          >
            <Trash2 className="h-4 w-4 stroke-[2]" aria-hidden="true" />
            <span>Remove quiz</span>
          </button>
        )}
      </div>

      {accessLevel !== 'free' && (
        <div
          role="note"
          className="flex items-start gap-2.5 rounded-[14px] border border-amber-300 bg-amber-50 px-4 py-3 font-sans text-[14px] font-semibold text-amber-950"
        >
          <HelpCircle
            className="mt-0.5 h-4 w-4 shrink-0 text-amber-800"
            aria-hidden="true"
          />
          <span>
            This title is currently set to {formatAccessLabel(accessLevel)}. The
            quiz will not be offered to readers until the title is set to Free.
          </span>
        </div>
      )}

      {loading ? (
        <div
          aria-busy="true"
          aria-label="Loading quiz questions"
          className="space-y-4"
        >
          {[0, 1, 2].map((idx) => (
            <div
              key={idx}
              className="h-40 w-full rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] animate-pulse motion-reduce:animate-none"
            />
          ))}
        </div>
      ) : loadError ? (
        <div
          role="alert"
          className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-5"
        >
          <p className="font-sans text-[15px] font-semibold text-[var(--ink)]">
            {loadError}
          </p>
          <div className="mt-4">
            <Button
              type="button"
              variant="secondary"
              size="md"
              onClick={() => setReloadToken((n) => n + 1)}
            >
              <span>Try again</span>
            </Button>
          </div>
        </div>
      ) : (
        <>
          {quizError && (
            <div
              role="alert"
              className="flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
            >
              <AlertCircle
                className="mt-0.5 h-4 w-4 shrink-0"
                aria-hidden="true"
              />
              <span>{quizError}</span>
            </div>
          )}

          {quizSuccess && (
            <div
              role="status"
              className="flex items-center gap-2.5 rounded-[12px] border border-[var(--mint)] bg-[var(--mint-tint)] px-4 py-3 font-sans text-[14px] font-semibold text-[var(--ink)]"
            >
              <CheckCircle2
                className="h-4 w-4 shrink-0 text-[var(--mint-deep)]"
                aria-hidden="true"
              />
              <span>{quizSuccess}</span>
            </div>
          )}

          <div className="space-y-5">
            {questions.map((q, qIdx) => {
              const qErr = validationErrors[qIdx] ?? {};
              const questionInputId = `quiz-q-${qIdx + 1}-text`;
              const explanationInputId = `quiz-q-${qIdx + 1}-explanation`;

              return (
                <fieldset
                  key={qIdx}
                  className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--mint-surface)] p-4 sm:p-5 space-y-4"
                >
                  <legend className="px-1 font-heading text-[15px] font-bold text-[var(--ink)]">
                    Question {qIdx + 1} of {QUESTION_COUNT}
                  </legend>

                  {/* Question Text */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor={questionInputId}
                        className="block font-heading text-[13px] font-semibold text-[var(--ink)]"
                      >
                        Question text
                      </label>
                      <span
                        aria-live="polite"
                        className={`font-sans text-[12px] font-semibold tabular-nums ${
                          q.question.length > MAX_QUESTION_CHARS
                            ? 'text-red-700'
                            : 'text-[var(--ink-soft)]'
                        }`}
                      >
                        {q.question.length} / {MAX_QUESTION_CHARS}
                      </span>
                    </div>
                    <textarea
                      id={questionInputId}
                      rows={2}
                      maxLength={MAX_QUESTION_CHARS}
                      disabled={busy}
                      value={q.question}
                      onChange={(e) =>
                        updateQuestionField(qIdx, { question: e.target.value })
                      }
                      placeholder="Write a clear question (5 to 300 characters)"
                      aria-invalid={qErr.question ? true : undefined}
                      aria-describedby={
                        qErr.question ? `${questionInputId}-error` : undefined
                      }
                      className={`mt-1.5 w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[16px] leading-[1.5] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                        qErr.question
                          ? 'border-red-600'
                          : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                      }`}
                    />
                    {qErr.question && (
                      <p
                        id={`${questionInputId}-error`}
                        role="alert"
                        className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                      >
                        {qErr.question}
                      </p>
                    )}
                  </div>

                  {/* Options A - D with Correct Answer Radio */}
                  <div className="space-y-2.5">
                    <div className="flex flex-wrap items-baseline justify-between gap-2">
                      <p className="font-heading text-[13px] font-semibold text-[var(--ink)]">
                        Answer choices{' '}
                        <span className="font-sans font-normal text-[var(--ink-soft)]">
                          (select the radio button for the correct answer)
                        </span>
                      </p>
                    </div>

                    <div className="grid grid-cols-1 gap-2.5">
                      {OPTION_LETTERS.map((letter, optIdx) => {
                        const isCorrect = q.correctIndex === optIdx;
                        const isOptionBad =
                          Boolean(qErr.emptyOptionIndices?.includes(optIdx)) ||
                          Boolean(
                            qErr.duplicateOptionIndices?.includes(optIdx)
                          );
                        const optInputId = `quiz-q-${qIdx + 1}-opt-${letter}`;

                        return (
                          <div
                            key={letter}
                            className={`flex items-center gap-2.5 rounded-[12px] border bg-[var(--white)] px-3 py-1.5 transition-colors ${
                              isOptionBad
                                ? 'border-red-600'
                                : isCorrect
                                  ? 'border-[var(--mint-deep)] bg-[color-mix(in_srgb,var(--mint-tint)_45%,var(--white))]'
                                  : 'border-[var(--border-ink)]'
                            }`}
                          >
                            <label
                              className="inline-flex min-h-[44px] min-w-[44px] shrink-0 cursor-pointer items-center justify-center gap-2 rounded-[8px] px-1"
                              title={`Mark option ${letter} as correct`}
                            >
                              <input
                                type="radio"
                                name={`quiz-correct-${qIdx}`}
                                checked={isCorrect}
                                disabled={busy}
                                onChange={() =>
                                  updateQuestionField(qIdx, {
                                    correctIndex: optIdx,
                                  })
                                }
                                aria-label={`Mark option ${letter} as correct for question ${qIdx + 1}`}
                                className="h-5 w-5 cursor-pointer accent-[var(--mint-deep)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed"
                              />
                              <span className="font-heading text-[13px] font-bold text-[var(--ink)]">
                                {letter}
                              </span>
                            </label>

                            <label htmlFor={optInputId} className="sr-only">
                              Question {qIdx + 1} Option {letter}
                            </label>
                            <input
                              id={optInputId}
                              type="text"
                              value={q.options[optIdx]}
                              disabled={busy}
                              onChange={(e) =>
                                updateOptionText(qIdx, optIdx, e.target.value)
                              }
                              placeholder={`Option ${letter}`}
                              aria-invalid={isOptionBad ? true : undefined}
                              className="min-h-[44px] w-full min-w-0 bg-transparent px-1 py-2 font-sans text-[15px] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60"
                            />
                          </div>
                        );
                      })}
                    </div>

                    {qErr.options && (
                      <p
                        role="alert"
                        className="font-sans text-[13px] font-semibold text-red-700"
                      >
                        {qErr.options}
                      </p>
                    )}

                    {qErr.correctIndex && (
                      <p
                        role="alert"
                        className="font-sans text-[13px] font-semibold text-red-700"
                      >
                        {qErr.correctIndex}
                      </p>
                    )}
                  </div>

                  {/* Optional Explanation */}
                  <div>
                    <div className="flex items-baseline justify-between gap-2">
                      <label
                        htmlFor={explanationInputId}
                        className="block font-heading text-[13px] font-semibold text-[var(--ink)]"
                      >
                        Why this is correct{' '}
                        <span className="font-sans font-normal text-[var(--ink-soft)]">
                          (optional)
                        </span>
                      </label>
                      <span
                        aria-live="polite"
                        className={`font-sans text-[12px] font-semibold tabular-nums ${
                          q.explanation.length > MAX_EXPLANATION_CHARS
                            ? 'text-red-700'
                            : 'text-[var(--ink-soft)]'
                        }`}
                      >
                        {q.explanation.length} / {MAX_EXPLANATION_CHARS}
                      </span>
                    </div>
                    <textarea
                      id={explanationInputId}
                      rows={2}
                      maxLength={MAX_EXPLANATION_CHARS}
                      disabled={busy}
                      value={q.explanation}
                      onChange={(e) =>
                        updateQuestionField(qIdx, {
                          explanation: e.target.value,
                        })
                      }
                      placeholder="Short takeaway shown after the reader answers (optional)"
                      aria-invalid={qErr.explanation ? true : undefined}
                      aria-describedby={
                        qErr.explanation
                          ? `${explanationInputId}-error`
                          : undefined
                      }
                      className={`mt-1.5 w-full rounded-[12px] border bg-[var(--white)] px-3.5 py-2.5 font-sans text-[15px] leading-[1.5] text-[var(--ink)] placeholder:text-[color-mix(in_srgb,var(--ink)_45%,transparent)] transition-colors duration-[var(--dur-fast)] focus-visible:outline-2 focus-visible:outline-offset-3 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                        qErr.explanation
                          ? 'border-red-600'
                          : 'border-[var(--border-ink)] hover:border-[color-mix(in_srgb,var(--ink)_30%,transparent)]'
                      }`}
                    />
                    {qErr.explanation && (
                      <p
                        id={`${explanationInputId}-error`}
                        role="alert"
                        className="mt-1.5 font-sans text-[13px] font-semibold text-red-700"
                      >
                        {qErr.explanation}
                      </p>
                    )}
                  </div>
                </fieldset>
              );
            })}
          </div>

          <div className="flex flex-col-reverse gap-3 border-t border-[var(--border-ink)] pt-5 sm:flex-row sm:items-center sm:justify-between">
            <p className="font-sans text-[13px] text-[var(--ink-soft)]">
              {isQuizDirty
                ? 'You have unsaved quiz changes.'
                : hasSavedQuiz
                  ? 'All 5 quiz questions are saved.'
                  : 'Complete all 5 questions to save the quiz.'}
            </p>

            <Button
              type="button"
              variant="primary"
              size="lg"
              disabled={busy}
              onClick={handleSaveQuiz}
              className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-60 disabled:hover:translate-y-0"
            >
              {savingQuiz ? (
                <>
                  <Loader2
                    className="h-4 w-4 animate-spin motion-reduce:animate-none"
                    aria-hidden="true"
                  />
                  <span>Saving quiz…</span>
                </>
              ) : (
                <span>Save quiz</span>
              )}
            </Button>
          </div>
        </>
      )}

      <ConfirmDialog
        open={removeConfirmOpen}
        title="Remove quiz?"
        description="This permanently removes all 5 quiz questions from this title. Readers will no longer be offered this quiz."
        confirmLabel={removingQuiz ? 'Removing...' : 'Remove quiz'}
        cancelLabel="Keep quiz"
        busy={removingQuiz}
        danger
        onConfirm={handleConfirmRemoveQuiz}
        onCancel={() => setRemoveConfirmOpen(false)}
      />
    </section>
  );
}
