import { useEffect, useId, useRef, useState } from 'react';
import {
  AlertCircle,
  ArrowLeft,
  ArrowRight,
  Award,
  CheckCircle2,
  Loader2,
  RotateCcw,
  X,
  XCircle,
} from 'lucide-react';
import {
  submitQuiz,
  type QuizQuestionPublic,
  type QuizSubmitResult,
} from '../../lib/growth';
import { Button } from '../Button';
import { BadgeMedallion } from './BadgeMedallion';
import { LevelBadge } from './LevelBadge';

const OPTION_LETTERS = ['A', 'B', 'C', 'D'] as const;

interface TitleQuizModalProps {
  open: boolean;
  title: string;
  itemId: string;
  questions: QuizQuestionPublic[];
  onClose: () => void;
  onSubmitted: (result: QuizSubmitResult) => Promise<void> | void;
}

export function TitleQuizModal({
  open,
  title,
  itemId,
  questions,
  onClose,
  onSubmitted,
}: TitleQuizModalProps) {
  const headingId = useId();
  const closeBtnRef = useRef<HTMLButtonElement>(null);
  const resultHeadingRef = useRef<HTMLHeadingElement>(null);

  const [currentIndex, setCurrentIndex] = useState(0);
  const [answers, setAnswers] = useState<Array<number | null>>([]);
  const [submitting, setSubmitting] = useState(false);
  const [submitError, setSubmitError] = useState<string | null>(null);
  const [result, setResult] = useState<QuizSubmitResult | null>(null);

  useEffect(() => {
    if (!open) return;
    setCurrentIndex(0);
    setAnswers(Array.from({ length: questions.length }, () => null));
    setSubmitting(false);
    setSubmitError(null);
    setResult(null);
  }, [open, questions.length, itemId]);

  useEffect(() => {
    if (!open) return;
    const previousFocused = document.activeElement as HTMLElement | null;
    closeBtnRef.current?.focus();

    const handleKeyDown = (event: KeyboardEvent) => {
      if (event.key === 'Escape' && !submitting) {
        event.preventDefault();
        onClose();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => {
      window.removeEventListener('keydown', handleKeyDown);
      previousFocused?.focus();
    };
  }, [open, submitting, onClose]);

  useEffect(() => {
    if (result) {
      resultHeadingRef.current?.focus();
    }
  }, [result]);

  if (!open || questions.length === 0) return null;

  const currentQuestion = questions[currentIndex];
  const selectedChoice = answers[currentIndex] ?? null;
  const isLastQuestion = currentIndex === questions.length - 1;
  const answeredCount = answers.filter((ans) => ans !== null).length;

  const handleSelectOption = (optionIndex: number) => {
    if (submitting) return;
    setSubmitError(null);
    setAnswers((prev) =>
      prev.map((val, idx) => (idx === currentIndex ? optionIndex : val))
    );
  };

  const handleNext = () => {
    if (selectedChoice === null || currentIndex >= questions.length - 1) return;
    setCurrentIndex((idx) => idx + 1);
  };

  const handleBack = () => {
    if (currentIndex <= 0 || submitting) return;
    setSubmitError(null);
    setCurrentIndex((idx) => idx - 1);
  };

  const handleSubmit = async () => {
    if (submitting || answers.some((ans) => ans === null)) return;

    setSubmitting(true);
    setSubmitError(null);

    const payload = answers.map((ans) => ans as number);
    const { data, error } = await submitQuiz(itemId, payload);

    if (error || !data) {
      setSubmitError(
        error || 'Unable to submit your quiz right now. Please try again.'
      );
      setSubmitting(false);
      return;
    }

    setResult(data);
    setSubmitting(false);
    await onSubmitted(data);
  };

  const handleTryAgain = () => {
    setResult(null);
    setCurrentIndex(0);
    setAnswers(Array.from({ length: questions.length }, () => null));
    setSubmitError(null);
  };

  return (
    <div
      className="fixed inset-0 z-50 flex items-center justify-center bg-[color-mix(in_srgb,var(--ink)_52%,transparent)] p-3 sm:p-5"
      onMouseDown={(event) => {
        if (event.target === event.currentTarget && !submitting) {
          onClose();
        }
      }}
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-labelledby={headingId}
        className="w-full max-w-[660px] max-h-[92vh] overflow-y-auto rounded-[24px] border border-[var(--border-ink)] bg-[var(--white)] p-5 sm:p-8 text-[var(--ink)] shadow-[0_24px_60px_color-mix(in_srgb,var(--ink)_24%,transparent)]"
      >
        {/* Top Bar */}
        <div className="flex items-start justify-between gap-4 border-b border-[var(--border-ink)] pb-4">
          <div className="min-w-0">
            <p className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-[var(--mint-deep)]">
              {result ? 'QUIZ RESULTS' : `QUESTION ${currentIndex + 1} OF ${questions.length}`}
            </p>
            <h2
              id={headingId}
              className="mt-1 truncate font-heading text-[18px] sm:text-[20px] font-bold text-[var(--ink)]"
            >
              {title}
            </h2>
          </div>

          <button
            ref={closeBtnRef}
            type="button"
            disabled={submitting}
            onClick={onClose}
            aria-label="Close quiz"
            className="inline-flex h-11 w-11 shrink-0 items-center justify-center rounded-full border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)] transition-colors hover:bg-[var(--mint-surface)] disabled:cursor-not-allowed disabled:opacity-50 cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)]"
          >
            <X className="h-5 w-5 stroke-[2]" aria-hidden="true" />
          </button>
        </div>

        {!result ? (
          /* Question Flow */
          <div className="mt-6">
            {/* Step Progress Bar */}
            <div
              className="h-2 w-full overflow-hidden rounded-full bg-[var(--mint-surface)]"
              role="progressbar"
              aria-valuemin={1}
              aria-valuemax={questions.length}
              aria-valuenow={currentIndex + 1}
              aria-label={`Question ${currentIndex + 1} of ${questions.length}`}
            >
              <div
                className="h-full rounded-full bg-[var(--mint-deep)] transition-[width] duration-200"
                style={{
                  width: `${Math.round(((currentIndex + 1) / questions.length) * 100)}%`,
                }}
              />
            </div>

            <h3 className="mt-6 font-heading text-[20px] sm:text-[23px] font-bold leading-[1.3] text-[var(--ink)] text-balance">
              {currentQuestion.question}
            </h3>

            <div
              className="mt-5 space-y-3"
              role="radiogroup"
              aria-label={`Answer choices for question ${currentIndex + 1}`}
            >
              {currentQuestion.options.map((optionText, optIdx) => {
                const isSelected = selectedChoice === optIdx;
                const letter = OPTION_LETTERS[optIdx];
                return (
                  <button
                    key={letter}
                    type="button"
                    role="radio"
                    aria-checked={isSelected}
                    disabled={submitting}
                    onClick={() => handleSelectOption(optIdx)}
                    className={`flex w-full min-h-[56px] items-center gap-3.5 rounded-[16px] border px-4 py-3 text-left transition-colors duration-[var(--dur-fast)] cursor-pointer focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--ink)] disabled:cursor-not-allowed disabled:opacity-60 ${
                      isSelected
                        ? 'border-[var(--mint-deep)] bg-[var(--mint-tint)]'
                        : 'border-[var(--border-ink)] bg-[var(--white)] hover:bg-[var(--mint-surface)]'
                    }`}
                  >
                    <span
                      aria-hidden="true"
                      className={`inline-flex h-8 w-8 shrink-0 items-center justify-center rounded-full font-heading text-[13px] font-bold ${
                        isSelected
                          ? 'bg-[var(--mint-deep)] text-[var(--white)]'
                          : 'border border-[var(--border-ink)] bg-[var(--mint-surface)] text-[var(--ink)]'
                      }`}
                    >
                      {letter}
                    </span>
                    <span className="font-sans text-[15px] sm:text-[16px] font-semibold leading-[1.45] text-[var(--ink)]">
                      {optionText}
                    </span>
                  </button>
                );
              })}
            </div>

            {submitError && (
              <div
                role="alert"
                className="mt-5 flex items-start gap-2.5 rounded-[12px] border border-red-200 bg-red-50 px-4 py-3 font-sans text-[14px] font-semibold text-red-700"
              >
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" aria-hidden="true" />
                <span>{submitError}</span>
              </div>
            )}

            <div className="mt-7 flex flex-col-reverse gap-3 border-t border-[var(--border-ink)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div>
                {currentIndex > 0 ? (
                  <Button
                    type="button"
                    variant="secondary"
                    size="md"
                    disabled={submitting}
                    onClick={handleBack}
                    className="w-full sm:w-auto hover:[&_svg]:-translate-x-1"
                  >
                    <ArrowLeft className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                    <span>Back</span>
                  </Button>
                ) : (
                  <p className="font-sans text-[13px] text-[var(--ink-soft)]">
                    Select one answer to continue ({answeredCount}/{questions.length} answered).
                  </p>
                )}
              </div>

              {!isLastQuestion ? (
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={selectedChoice === null}
                  onClick={handleNext}
                  className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  <span>Next</span>
                  <ArrowRight className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                </Button>
              ) : (
                <Button
                  type="button"
                  variant="primary"
                  size="lg"
                  disabled={selectedChoice === null || submitting}
                  onClick={handleSubmit}
                  className="w-full sm:w-auto disabled:cursor-not-allowed disabled:opacity-50 disabled:hover:translate-y-0"
                >
                  {submitting ? (
                    <>
                      <Loader2
                        className="h-4 w-4 animate-spin motion-reduce:animate-none"
                        aria-hidden="true"
                      />
                      <span>Checking answers...</span>
                    </>
                  ) : (
                    <>
                      <span>Submit</span>
                      <CheckCircle2 className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                    </>
                  )}
                </Button>
              )}
            </div>
          </div>
        ) : (
          /* Result Screen */
          <div className="mt-6 space-y-6">
            {/* Score Summary Card */}
            <div
              className={`rounded-[20px] border p-5 sm:p-6 ${
                result.passed
                  ? 'border-[var(--mint-deep)] bg-[var(--mint-surface)]'
                  : 'border-[var(--border-ink)] bg-[var(--mint-surface)]'
              }`}
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <div>
                  <div className="flex items-center gap-2.5">
                    <span
                      className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 font-heading text-[12px] font-bold uppercase tracking-[0.06em] ${
                        result.passed
                          ? 'bg-[var(--mint)] text-[var(--ink)]'
                          : 'border border-[var(--border-ink)] bg-[var(--white)] text-[var(--ink)]'
                      }`}
                    >
                      {result.passed ? (
                        <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.4]" aria-hidden="true" />
                      ) : (
                        <RotateCcw className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                      )}
                      <span>{result.passed ? 'Passed' : 'Not yet'}</span>
                    </span>
                  </div>

                  <h3
                    ref={resultHeadingRef}
                    tabIndex={-1}
                    className="mt-3 font-heading text-[28px] sm:text-[32px] font-bold leading-none tracking-[-0.02em] text-[var(--ink)] tabular-nums focus:outline-none"
                  >
                    {result.score} / {result.total}
                  </h3>
                  <p className="mt-1.5 font-sans text-[14px] text-[var(--ink-soft)]">
                    {result.passed
                      ? 'Well done! You completed this title.'
                      : 'Score 60% or higher (3 out of 5) to pass and earn Growth Points.'}
                  </p>
                </div>

                {result.points_awarded > 0 ? (
                  <div className="rounded-[16px] border border-[var(--mint)] bg-[var(--white)] px-4 py-3 text-left sm:text-right">
                    <p className="font-heading text-[18px] font-bold text-[var(--mint-deep)] tabular-nums">
                      +{result.points_awarded} Growth Points
                    </p>
                    {result.score === result.total && result.points_awarded > 50 && (
                      <p className="mt-0.5 font-sans text-[12px] font-semibold text-[var(--ink-soft)]">
                        Includes Perfect Score bonus
                      </p>
                    )}
                    {!result.already_completed &&
                      result.passed &&
                      result.points_awarded > (result.score === result.total ? 70 : 50) && (
                        <p className="mt-0.5 font-sans text-[12px] font-semibold text-[var(--ink-soft)]">
                          Includes First Attempt bonus
                        </p>
                      )}
                  </div>
                ) : result.passed && result.already_completed ? (
                  <div className="rounded-[14px] border border-[var(--border-ink)] bg-[var(--white)] px-3.5 py-2.5">
                    <p className="font-sans text-[13px] font-semibold text-[var(--ink-soft)]">
                      Already completed
                    </p>
                  </div>
                ) : null}
              </div>
            </div>

            {/* Level-Up Celebration */}
            {result.leveled_up && (
              <div className="anim-rise-24 rounded-[20px] border border-[#E0A91F] bg-[color-mix(in_srgb,#E0A91F_12%,var(--white))] p-5 text-center">
                <p className="font-sans text-[12px] font-bold uppercase tracking-[0.14em] text-[#8E6500]">
                  LEVEL UP
                </p>
                <h4 className="mt-1 font-heading text-[22px] font-bold text-[var(--ink)]">
                  You&apos;ve reached {result.level.name}!
                </h4>
                <div className="mt-4 flex justify-center">
                  <LevelBadge level={result.level} size="lg" animate />
                </div>
              </div>
            )}

            {/* Newly Earned Badges */}
            {result.new_badges.length > 0 && (
              <div className="rounded-[18px] border border-[var(--border-ink)] bg-[var(--white)] p-4 sm:p-5">
                <div className="flex items-center gap-2">
                  <Award
                    className="h-4 w-4 text-[var(--mint-deep)]"
                    aria-hidden="true"
                  />
                  <h4 className="font-heading text-[15px] font-bold text-[var(--ink)]">
                    {result.new_badges.length === 1
                      ? 'New badge unlocked'
                      : 'New badges unlocked'}
                  </h4>
                </div>
                <div className="mt-3 grid grid-cols-2 sm:grid-cols-4 gap-2.5">
                  {result.new_badges.map((badgeKey) => (
                    <BadgeMedallion
                      key={badgeKey}
                      badgeKey={badgeKey}
                      earned
                      highlighted
                    />
                  ))}
                </div>
              </div>
            )}

            {/* 5-Question Review */}
            <div>
              <h4 className="font-heading text-[15px] font-bold text-[var(--ink)]">
                Question review
              </h4>
              <ol className="mt-3 space-y-3">
                {questions.map((q, idx) => {
                  const res = result.results[idx];
                  const isCorrect = Boolean(res?.correct);
                  const chosenIndex = answers[idx];
                  const chosenText =
                    chosenIndex !== null && chosenIndex !== undefined
                      ? `${OPTION_LETTERS[chosenIndex]}. ${q.options[chosenIndex]}`
                      : 'No answer selected';

                  return (
                    <li
                      key={q.id}
                      className="rounded-[16px] border border-[var(--border-ink)] bg-[var(--white)] p-4"
                    >
                      <div className="flex items-start justify-between gap-3">
                        <p className="font-heading text-[14px] font-bold leading-snug text-[var(--ink)]">
                          {idx + 1}. {q.question}
                        </p>
                        <span
                          className={`inline-flex shrink-0 items-center gap-1 rounded-full px-2.5 py-0.5 font-heading text-[11px] font-bold ${
                            isCorrect
                              ? 'bg-[var(--mint-tint)] text-[var(--mint-deep)]'
                              : 'bg-red-50 text-red-700'
                          }`}
                        >
                          {isCorrect ? (
                            <CheckCircle2 className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                          ) : (
                            <XCircle className="h-3.5 w-3.5 stroke-[2.2]" aria-hidden="true" />
                          )}
                          <span>{isCorrect ? 'Correct' : 'Incorrect'}</span>
                        </span>
                      </div>

                      <p className="mt-2 font-sans text-[13px] font-semibold text-[var(--ink-soft)]">
                        Your answer: <span className="text-[var(--ink)]">{chosenText}</span>
                      </p>

                      {res?.explanation && (
                        <p className="mt-2 rounded-[10px] bg-[var(--mint-surface)] px-3 py-2 font-sans text-[13px] leading-[1.5] text-[var(--ink)]">
                          {res.explanation}
                        </p>
                      )}
                    </li>
                  );
                })}
              </ol>
            </div>

            {/* Bottom Actions */}
            <div className="flex flex-col gap-3 border-t border-[var(--border-ink)] pt-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="space-y-1">
                <Button
                  type="button"
                  variant="secondary"
                  size="md"
                  onClick={handleTryAgain}
                  className="w-full sm:w-auto hover:[&_svg]:translate-x-0"
                >
                  <RotateCcw className="h-4 w-4 stroke-[2]" aria-hidden="true" />
                  <span>Try again</span>
                </Button>
                <p className="font-sans text-[12px] text-[var(--ink-soft)]">
                  Points are awarded the first time you pass.
                </p>
              </div>

              <Button
                type="button"
                variant="primary"
                size="lg"
                onClick={onClose}
                className="w-full sm:w-auto hover:[&_svg]:translate-x-0"
              >
                <span>Back to title</span>
              </Button>
            </div>
          </div>
        )}
      </div>
    </div>
  );
}
