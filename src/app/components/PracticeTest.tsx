import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { Clock, ChevronLeft, ChevronRight, CheckCircle2, Flag, Flame, Trophy, Star } from "lucide-react";
import { motion, AnimatePresence } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { RadioGroup, RadioGroupItem } from "./ui/radio-group";
import { Label } from "./ui/label";
import { Textarea } from "./ui/textarea";
import { apiUrl } from "../lib/api";

const mockPracticeQuestions = [
  {
    id: 1,
    question: "What is Machine Learning?",
    type: "MCQ",
    options: [
      "A subset of artificial intelligence that enables computers to learn from data",
      "A programming language",
      "A type of hardware",
      "A database management system"
    ],
    answer: "A subset of artificial intelligence that enables computers to learn from data",
    explanation: "Machine learning allows systems to learn without explicit programming.",
    difficulty: "easy"
  },
  {
    id: 2,
    question: "Machine learning algorithms build a mathematical _____ based on sample data.",
    type: "Fill in the blank",
    options: [],
    answer: "model",
    explanation: "They build models on training data in order to make predictions.",
    difficulty: "easy"
  },
  {
    id: 3,
    question: "What is the main characteristic of supervised learning?",
    type: "MCQ",
    options: [
      "It works with unlabeled data",
      "It trains on labeled data",
      "It uses rewards and penalties",
      "It requires no training data"
    ],
    answer: "It trains on labeled data",
    explanation: "Supervised learning uses labeled datasets to inform algorithms.",
    difficulty: "medium"
  },
  {
    id: 4,
    question: "You want to group customers by purchasing behavior, but you don't have predefined categories. Which approach should you use?",
    type: "Scenario",
    options: [],
    answer: "Unsupervised Learning",
    explanation: "Clustering is a form of unsupervised learning that discovers natural groups in data.",
    difficulty: "hard"
  }
];

export default function PracticeTest() {
  const navigate = useNavigate();
  const location = useLocation();
  const practiceQuestions = location?.state?.questions || mockPracticeQuestions;
  
  const [currentQuestion, setCurrentQuestion] = useState(0);
  const [answers, setAnswers] = useState<{ [key: number]: any }>({});
  const [flagged, setFlagged] = useState<Set<number>>(new Set());
  const [timeElapsed, setTimeElapsed] = useState(0);

  // Gamification state
  const [points, setPoints] = useState(0);
  const [streak, setStreak] = useState(0);
  const [level, setLevel] = useState(1);
  const [showReward, setShowReward] = useState(false);

  useEffect(() => {
    const timer = setInterval(() => {
      setTimeElapsed(prev => prev + 1);
    }, 1000);

    return () => clearInterval(timer);
  }, []);

  const formatTime = (seconds: number) => {
    const mins = Math.floor(seconds / 60);
    const secs = seconds % 60;
    return `${mins.toString().padStart(2, '0')}:${secs.toString().padStart(2, '0')}`;
  };

  const handleAnswer = (answer: any) => {
    setAnswers({ ...answers, [currentQuestion]: answer });
    
    // Evaluate if correct instantly for simple gamification
    const q = practiceQuestions[currentQuestion];
    if (q.type === "MCQ" || q.type === "True/False" || q.type === "Scenario" || q.type === "Fill in the blank") {
      let isCorrect = false;
      if (typeof answer === "string" && answer.toLowerCase().trim() === q.answer.toLowerCase().trim()) {
        isCorrect = true;
      }
      
      if (isCorrect) {
        setPoints(p => p + 10 + streak * 2); // bonus points points for streak
        setStreak(s => s + 1);
        setShowReward(true);
        setTimeout(() => setShowReward(false), 2000);
        
        if (points > 50 * level) {
          setLevel(l => l + 1);
        }
      } else {
        setStreak(0);
      }
    }
  };

  const handleNext = () => {
    if (currentQuestion < practiceQuestions.length - 1) {
      setCurrentQuestion(currentQuestion + 1);
    }
  };

  const handlePrevious = () => {
    if (currentQuestion > 0) {
      setCurrentQuestion(currentQuestion - 1);
    }
  };

  const toggleFlag = () => {
    const newFlagged = new Set(flagged);
    if (newFlagged.has(currentQuestion)) {
      newFlagged.delete(currentQuestion);
    } else {
      newFlagged.add(currentQuestion);
    }
    setFlagged(newFlagged);
  };

  const calculateScore = () => {
    let score = 0;
    practiceQuestions.forEach((q: any, i: number) => {
      // Basic checking. Real app might need advanced string matching for text answers
      if (typeof answers[i] === "string" && 
          answers[i].toLowerCase().trim() === (q.answer || "").toLowerCase().trim()) {
        score++;
      }
    });
    return score;
  };

  const handleSubmit = async () => {
    const score = calculateScore();
    try {
      const res = await fetch(apiUrl("/performance"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ score, total: practiceQuestions.length })
      });
      const data = await res.json();
      navigate("/performance", { state: { ...data } });
    } catch (e) {
      navigate("/performance");
    }
  };

  const progress = ((currentQuestion + 1) / practiceQuestions.length) * 100;
  const question = practiceQuestions[currentQuestion];
  const currentAnswer = answers[currentQuestion];

  const difficultyColors = {
    easy: "bg-green-100 text-green-700",
    medium: "bg-yellow-100 text-yellow-700",
    hard: "bg-red-100 text-red-700",
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        {/* Header */}
        <Card className="mb-6 bg-gradient-to-r from-purple-500 to-blue-600 text-white border-0">
          <CardContent className="p-6">
            <div className="flex items-center justify-between">
              <div>
                <h1 className="text-2xl font-bold mb-2">Practice Test: Machine Learning</h1>
                <p className="text-purple-100">Answer all questions to receive your score and feedback</p>
              </div>
              <div className="flex items-center gap-6">
                <div className="text-center">
                  <div className="text-3xl font-bold">{currentQuestion + 1}/{practiceQuestions.length}</div>
                  <div className="text-sm text-purple-100">Questions</div>
                </div>
                <div className="text-center">
                  <div className="text-3xl font-bold flex items-center gap-2">
                    <Clock size={28} />
                    {formatTime(timeElapsed)}
                  </div>
                  <div className="text-sm text-purple-100">Time Elapsed</div>
                </div>
              </div>
            </div>
            <Progress value={progress} className="mt-4 h-2 bg-white/20" />
            <div className="flex items-center gap-6 mt-4">
              <div className="flex items-center gap-2 bg-yellow-400/20 px-3 py-1.5 rounded-full">
                <Trophy size={18} className="text-yellow-300" />
                <span className="font-bold text-yellow-100">{points} XP</span>
              </div>
              <div className="flex items-center gap-2 bg-orange-400/20 px-3 py-1.5 rounded-full">
                <Flame size={18} className={`text-orange-400 ${streak > 2 ? 'animate-pulse' : ''}`} />
                <span className="font-bold text-orange-100">{streak} Streak</span>
              </div>
              <div className="flex items-center gap-2 bg-blue-400/20 px-3 py-1.5 rounded-full">
                <Star size={18} className="text-blue-300" />
                <span className="font-bold text-blue-100">Level {level}</span>
              </div>
            </div>
            <AnimatePresence>
              {showReward && (
                <motion.div 
                  initial={{ opacity: 0, y: 20, scale: 0.8 }} 
                  animate={{ opacity: 1, y: -20, scale: 1.2 }} 
                  exit={{ opacity: 0, scale: 0.5 }} 
                  className="absolute right-10 top-10 font-bold text-2xl text-yellow-300 pointer-events-none drop-shadow-md"
                >
                  +10 XP!
                </motion.div>
              )}
            </AnimatePresence>
          </CardContent>
        </Card>

        {/* Question Navigation */}
        <Card className="mb-6">
          <CardContent className="p-4">
            <div className="flex gap-2 flex-wrap">
              {practiceQuestions.map((_: any, index: number) => (
                <motion.button
                  key={index}
                  whileHover={{ scale: 1.1 }}
                  whileTap={{ scale: 0.95 }}
                  onClick={() => setCurrentQuestion(index)}
                  className={`w-10 h-10 rounded-lg font-medium transition-colors relative ${
                    currentQuestion === index
                      ? "bg-purple-600 text-white"
                      : answers[index] !== undefined
                      ? "bg-green-100 text-green-700"
                      : "bg-gray-100 text-gray-600 hover:bg-gray-200"
                  }`}
                >
                  {index + 1}
                  {flagged.has(index) && (
                    <Flag size={12} className="absolute -top-1 -right-1 fill-orange-500 text-orange-500" />
                  )}
                  {answers[index] !== undefined && (
                    <CheckCircle2 size={14} className="absolute -bottom-1 -right-1 text-green-600" />
                  )}
                </motion.button>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Question Card */}
        <AnimatePresence mode="wait">
          <motion.div
            key={currentQuestion}
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            exit={{ opacity: 0, x: -20 }}
            transition={{ duration: 0.3 }}
          >
            <Card className="mb-6">
              <CardHeader>
                <div className="flex items-start justify-between">
                  <CardTitle className="flex-1 text-xl">
                    {question.question}
                  </CardTitle>
                  <div className="flex gap-2 ml-4">
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${difficultyColors[(question.difficulty?.toLowerCase() || 'medium') as keyof typeof difficultyColors] || "bg-gray-100 text-gray-700"}`}>
                      {(question.difficulty || 'General').charAt(0).toUpperCase() + (question.difficulty || 'general').slice(1)}
                    </span>
                    <Button
                      variant={flagged.has(currentQuestion) ? "default" : "outline"}
                      size="sm"
                      onClick={toggleFlag}
                      className={flagged.has(currentQuestion) ? "bg-orange-500 hover:bg-orange-600" : ""}
                    >
                      <Flag size={16} className={flagged.has(currentQuestion) ? "fill-white" : ""} />
                    </Button>
                  </div>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                {question.type === "MCQ" ? (
                  <RadioGroup value={currentAnswer?.toString()} onValueChange={(value) => handleAnswer(value)}>
                    <div className="space-y-3">
                      {question.options?.map((option: string, index: number) => (
                        <motion.div
                          key={index}
                          whileHover={{ scale: 1.01 }}
                          className={`flex items-center space-x-3 p-4 rounded-lg border-2 transition-all cursor-pointer ${
                            currentAnswer === option
                              ? "border-purple-500 bg-purple-50"
                              : "border-gray-200 hover:border-purple-300 hover:bg-gray-50"
                          }`}
                          onClick={() => handleAnswer(option)}
                        >
                          <RadioGroupItem value={option} id={`option-${index}`} />
                          <Label htmlFor={`option-${index}`} className="flex-1 cursor-pointer">
                            {option}
                          </Label>
                        </motion.div>
                      ))}
                    </div>
                  </RadioGroup>
                ) : (
                  <div>
                    <Label htmlFor="short-answer" className="mb-2 block">Your Answer:</Label>
                    <Textarea
                      id="short-answer"
                      placeholder="Type your answer here..."
                      value={currentAnswer || ""}
                      onChange={(e) => handleAnswer(e.target.value)}
                      className="min-h-[150px]"
                    />
                  </div>
                )}
              </CardContent>
            </Card>
          </motion.div>
        </AnimatePresence>

        {/* Navigation Buttons */}
        <div className="flex items-center justify-between">
          <Button
            variant="outline"
            size="lg"
            onClick={handlePrevious}
            disabled={currentQuestion === 0}
          >
            <ChevronLeft className="mr-2" size={20} />
            Previous
          </Button>

          <div className="flex gap-3">
            {currentQuestion === practiceQuestions.length - 1 ? (
              <Button
                size="lg"
                onClick={handleSubmit}
                className="bg-gradient-to-r from-green-500 to-emerald-600 hover:from-green-600 hover:to-emerald-700"
              >
                Submit Test
                <CheckCircle2 className="ml-2" size={20} />
              </Button>
            ) : (
              <Button
                size="lg"
                onClick={handleNext}
                className="bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700"
              >
                Next
                <ChevronRight className="ml-2" size={20} />
              </Button>
            )}
          </div>
        </div>

        {/* Stats Footer */}
        <Card className="mt-6">
          <CardContent className="p-4">
            <div className="flex items-center justify-around text-center">
              <div>
                <div className="text-2xl font-bold text-gray-900">{Object.keys(answers).length}</div>
                <div className="text-sm text-gray-600">Answered</div>
              </div>
              <div className="w-px h-12 bg-gray-200"></div>
              <div>
                <div className="text-2xl font-bold text-gray-900">{practiceQuestions.length - Object.keys(answers).length}</div>
                <div className="text-sm text-gray-600">Remaining</div>
              </div>
              <div className="w-px h-12 bg-gray-200"></div>
              <div>
                <div className="text-2xl font-bold text-orange-600">{flagged.size}</div>
                <div className="text-sm text-gray-600">Flagged</div>
              </div>
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}
