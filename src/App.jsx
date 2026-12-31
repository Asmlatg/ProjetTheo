import { useEffect, useRef, useState } from "react";
import { ArrowRight, ArrowUpRight, RotateCcw, Trophy } from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Progress } from "@/components/ui/progress";
import { questions } from "./questions.js";
import applaudirVideo from "./assets/applaudir-h264.mp4";
import bravoVideo from "./assets/bravo-h264.mp4";
import fortVideo from "./assets/fort-h264.mp4";
import ouiitheooVideo from "./assets/ouiitheoo-h264.mp4";

const durationOptions = [30, 60, 90, 120];
const celebrationVideos = [
  applaudirVideo,
  bravoVideo,
  fortVideo,
  ouiitheooVideo,
];

function formatTime(seconds) {
  const minutes = Math.floor(seconds / 60);
  const remainingSeconds = seconds % 60;
  return `${String(minutes).padStart(2, "0")}:${String(remainingSeconds).padStart(2, "0")}`;
}

function getAnswerCountLabel(count) {
  return `${count} bonne${count === 1 ? "" : "s"} réponse${count === 1 ? "" : "s"}`;
}

function App() {
  const [screen, setScreen] = useState("intro");
  const [duration, setDuration] = useState(60);
  const [timeRemaining, setTimeRemaining] = useState(60);
  const [endTime, setEndTime] = useState(0);
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [correctAnswers, setCorrectAnswers] = useState(0);
  const [answeredQuestions, setAnsweredQuestions] = useState(0);
  const [selectedAnswer, setSelectedAnswer] = useState(null);
  const [celebrationVideo, setCelebrationVideo] = useState(null);
  const answerRefs = useRef([]);
  const nextButtonRef = useRef(null);

  const question = questions[currentQuestion];
  const passed = correctAnswers >= 2;
  const isLastQuestion = currentQuestion === questions.length - 1;
  const answerIsCorrect =
    selectedAnswer !== null && selectedAnswer === question.correct;

  useEffect(() => {
    if (screen !== "game" || !endTime) return undefined;

    const updateTime = () => {
      const remaining = Math.max(0, Math.ceil((endTime - Date.now()) / 1000));
      setTimeRemaining(remaining);
      if (remaining === 0) setScreen("result");
    };

    updateTime();
    const intervalId = window.setInterval(updateTime, 200);
    return () => window.clearInterval(intervalId);
  }, [screen, endTime]);

  useEffect(() => {
    if (screen !== "game") return;
    if (selectedAnswer === null) {
      answerRefs.current[0]?.focus();
    } else {
      nextButtonRef.current?.focus();
    }
  }, [screen, currentQuestion, selectedAnswer]);

  useEffect(() => {
    if (screen !== "game" || selectedAnswer !== null) return undefined;

    const handleKeyDown = (event) => {
      if (
        event.target instanceof HTMLElement &&
        (["INPUT", "SELECT", "TEXTAREA"].includes(event.target.tagName) ||
          event.target.isContentEditable)
      ) {
        return;
      }

      const answerIndex = Number(event.key) - 1;
      if (answerIndex >= 0 && answerIndex < question.answers.length) {
        event.preventDefault();
        chooseAnswer(answerIndex);
      }
    };

    document.addEventListener("keydown", handleKeyDown);
    return () => document.removeEventListener("keydown", handleKeyDown);
  }, [screen, selectedAnswer, question]);

  function startGame() {
    const startsAt = Date.now();
    setCurrentQuestion(0);
    setCorrectAnswers(0);
    setAnsweredQuestions(0);
    setSelectedAnswer(null);
    setCelebrationVideo(null);
    setTimeRemaining(duration);
    setEndTime(startsAt + duration * 1000);
    setScreen("game");
  }

  function chooseAnswer(answerIndex) {
    if (screen !== "game" || selectedAnswer !== null) return;
    if (Date.now() >= endTime) {
      setTimeRemaining(0);
      setScreen("result");
      return;
    }

    setSelectedAnswer(answerIndex);
    setAnsweredQuestions((count) => count + 1);
    if (answerIndex === question.correct) {
      setCorrectAnswers((count) => count + 1);
      const randomIndex = Math.floor(Math.random() * celebrationVideos.length);
      setCelebrationVideo(celebrationVideos[randomIndex]);
    } else {
      setCelebrationVideo(null);
    }
  }

  function advanceQuestion() {
    if (isLastQuestion) {
      setScreen("result");
      return;
    }
    setCurrentQuestion((index) => index + 1);
    setSelectedAnswer(null);
    setCelebrationVideo(null);
  }

  function restartGame() {
    setScreen("intro");
    setSelectedAnswer(null);
    setCelebrationVideo(null);
    setTimeRemaining(duration);
  }

  return (
    <main className="page-shell">
      <header className="topbar">
        <a className="wordmark" href="#" aria-label="Accueil du quiz">
          <span className="wordmark-icon" aria-hidden="true">
            Q
          </span>
          <span>
            QUESTION
            <br />
            POUR UN CHAMPION
          </span>
        </a>
        <span className="edition">
          ÉDITION MYSTÈRE <span aria-hidden="true">✦</span>
        </span>
      </header>

      <Card className="quiz-card">
        <div className="card-glow" aria-hidden="true" />
        <CardContent className="card-content">
          {screen === "intro" && (
            <div className="screen intro-screen">
              <div className="eyebrow">
                <span className="eyebrow-line" /> QUIZ DE CULTURE GÉNÉRALE
              </div>
              <h1>
                Le grand
                <br />
                <span>quiz mystère</span>
              </h1>
              <p className="theme-label">THÈME DU JOUR</p>
              <p className="theme-title">Récompensé à titre posthume</p>
              <p className="intro-copy">
                Six questions, un chrono et votre culture générale. Choisissez la
                bonne réponse avant que le temps ne s’écoule !
              </p>
              <div className="game-settings">
                <label htmlFor="duration-select">Durée de la partie</label>
                <div className="select-wrap">
                  <select
                    id="duration-select"
                    value={duration}
                    onChange={(event) => setDuration(Number(event.target.value))}
                  >
                    {durationOptions.map((option) => (
                      <option key={option} value={option}>
                        {option === 120 ? "2 minutes" : `${option} secondes`}
                      </option>
                    ))}
                  </select>
                  <span aria-hidden="true">⌄</span>
                </div>
              </div>
              <Button
                className="button button-primary"
                onClick={startGame}
                type="button"
              >
                Lancer la partie <ArrowUpRight aria-hidden="true" />
              </Button>
              <p className="keyboard-hint">
                Astuce : utilisez les touches 1, 2, 3 ou 4 pour répondre.
              </p>
            </div>
          )}

          {screen === "game" && (
            <div className="screen game-screen">
              <div className="game-topline">
                <span className="round-label">QUESTION POUR UN CHAMPION</span>
                <Badge
                  className={`timer ${timeRemaining <= 10 ? "is-low" : ""}`}
                  variant="outline"
                  aria-label={`${timeRemaining} secondes restantes`}
                >
                  {formatTime(timeRemaining)}
                </Badge>
              </div>
              <Progress
                aria-label="Temps restant"
                className={`timer-progress ${timeRemaining <= 10 ? "is-low" : ""}`}
                value={(timeRemaining / duration) * 100}
              />
              <div className="question-meta">
                <span>
                  QUESTION {currentQuestion + 1} / {questions.length}
                </span>
                <span>{getAnswerCountLabel(correctAnswers)}</span>
              </div>
              <Progress
                aria-label="Progression des réponses"
                className="question-progress"
                value={(answeredQuestions / questions.length) * 100}
              />
              <div className="question-heading">
                <span className="question-year">{question.year}</span>
                <span className="question-event">{question.event}</span>
              </div>
              <h2 className="question-text">{question.text}</h2>
              <div className="answer-list">
                {question.answers.map((answer, index) => {
                  const isCorrectOption = index === question.correct;
                  const isChosenIncorrectly =
                    selectedAnswer === index && !isCorrectOption;
                  const answerState =
                    selectedAnswer === null
                      ? ""
                      : isCorrectOption
                        ? "is-correct"
                        : isChosenIncorrectly
                          ? "is-incorrect"
                          : "";

                  return (
                    <Button
                      key={answer}
                      ref={(element) => {
                        answerRefs.current[index] = element;
                      }}
                      className={`answer-option ${answerState}`}
                      disabled={selectedAnswer !== null}
                      onClick={() => chooseAnswer(index)}
                      type="button"
                      variant="outline"
                    >
                      <span className="answer-letter" aria-hidden="true">
                        {String.fromCharCode(65 + index)}
                      </span>
                      <span>{answer}</span>
                    </Button>
                  );
                })}
              </div>
              {selectedAnswer !== null && (
                <>
                  <div
                    className={`feedback ${answerIsCorrect ? "is-correct" : "is-incorrect"}`}
                    role="status"
                  >
                    {answerIsCorrect
                      ? "Bonne réponse !"
                      : `La bonne réponse était : ${question.answers[question.correct]}.`}
                  </div>
                  {answerIsCorrect && celebrationVideo && (
                    <video
                      aria-label="Vidéo de célébration"
                      autoPlay
                      className="correct-answer-video"
                      controls
                      playsInline
                      src={celebrationVideo}
                    />
                  )}
                  <Button
                    ref={nextButtonRef}
                    className="button button-primary next-button"
                    onClick={advanceQuestion}
                    type="button"
                  >
                    {isLastQuestion ? "Voir mon résultat" : "Question suivante"}
                    <ArrowRight aria-hidden="true" />
                  </Button>
                </>
              )}
            </div>
          )}

          {screen === "result" && (
            <div className="screen result-screen">
              <div
                className={`result-icon ${passed ? "is-success" : "is-failure"}`}
                aria-hidden="true"
              >
                <Trophy />
              </div>
              <p className="eyebrow result-kicker">
                {passed ? "DÉFI RELEVÉ" : "PARTIE TERMINÉE"}
              </p>
              <h2>{passed ? "Félicitations !" : "À une prochaine !"}</h2>
              <p className="result-score">
                {correctAnswers} / {questions.length}{" "}
                {getAnswerCountLabel(correctAnswers).replace(/^\d+\s/, "")}
              </p>
              {passed ? (
                <div className="result-message">
                  <p>
                    Je savais que tu l'avais en toi !
                  </p>
                  <p>
                    C'est pourquoi j'ai pris les choses en main et décidé de te
                    réinscrire officiellement à l'émission pour la prochaine
                    session, le 20 mars 2027 à Laroque-des-Albères.
                  </p>
                  <p>Tu seras officiellement le candidat n° 109503.</p>
                  <p>
                    On croit tous en toi. Ne nous déçois pas cette fois
                    !
                  </p>
                </div>
              ) : (
                <div className="result-message">
                  <p>
                    Cette fois, ce n'est pas la bonne, mais tu feras mieux le 20
                    mars 2027 à Laroque-des-Albères !
                  </p>
                  <p>
                    J'ai donc pris les choses en main et décidé de te réinscrire
                    officiellement à l'émission, parce que je sais que tu l'as
                    en toi !
                  </p>
                  <p>Tu seras officiellement le candidat n° 109503.</p>
                  <p>On croit tous en toi. Ne nous déçois pas cette fois !</p>
                </div>
              )}
              <Button
                className="button button-primary"
                onClick={restartGame}
                type="button"
              >
                Rejouer <RotateCcw aria-hidden="true" />
              </Button>
            </div>
          )}
        </CardContent>
      </Card>

      <footer className="footer">
        <span>FAITES APPEL À VOTRE MÉMOIRE</span>
        <span>
          6 QUESTIONS <i aria-hidden="true">·</i> 1 CHRONO <i aria-hidden="true">·</i>{" "}
          À VOUS DE JOUER
        </span>
      </footer>
    </main>
  );
}

export default App;
