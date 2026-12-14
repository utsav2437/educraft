import { useState, useEffect } from "react";
import { useNavigate, useLocation } from "react-router";
import { Brain, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { apiUrl } from "../lib/api";

export default function QuestionGeneration() {
  const navigate = useNavigate();
  const location = useLocation();
  const [questions, setQuestions] = useState<any[]>([]);
  const [loading, setLoading] = useState(false);
  
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState(location?.state?.transcript || "");

  useEffect(() => {
    if (transcript && questions.length === 0) {
      generateQuestions(transcript);
    }
  }, []);

  const generateTranscript = async () => {
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/transcript"), {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ url: videoUrl }),
      });

      const data = await res.json();
      setTranscript(data.transcript);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  const generateQuestions = async (textToUse = transcript) => {
    if (!textToUse) return;
    setLoading(true);
    try {
      const res = await fetch(apiUrl("/questions"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: textToUse })
      });

      const data = await res.json();

      if (!res.ok) {
        alert("Error: " + (data.detail || data.error || "Unknown server error"));
        return;
      }

      let parsedQuestions = typeof data.questions === "string" 
        ? JSON.parse(data.questions) 
        : data.questions;

      if (parsedQuestions && parsedQuestions.questions) {
        parsedQuestions = parsedQuestions.questions;
      }

      if (!Array.isArray(parsedQuestions)) {
        throw new Error("Received invalid format from AI: " + JSON.stringify(parsedQuestions));
      }

      setQuestions(parsedQuestions);
    } catch (e: any) {
      console.error(e);
      alert("Error generating questions: " + e.message);
    } finally {
      setLoading(false);
    }
  };

  const handleStartPractice = () => {
    navigate("/practice", { state: { questions } });
  };

  return (
    <div className="p-8 max-w-4xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6 flex items-center justify-between">
          <div>
            <h1 className="text-4xl font-bold text-gray-900 mb-2">Generated Questions</h1>
            <p className="text-gray-600">AI-generated practice questions</p>
          </div>
        </div>

        <div className="mb-8 space-y-4">
          {!location?.state?.transcript && (
            <>
              <Input
                placeholder="Paste YouTube link..."
                onChange={(e) => setVideoUrl(e.target.value)}
              />
              <Button onClick={generateTranscript} disabled={loading || !videoUrl}>
                Generate Transcript
              </Button>
            </>
          )}

          {transcript && (
            <>
              <div className="h-40 overflow-y-scroll border p-3 rounded-lg bg-gray-50 text-sm text-gray-700">
                <p>{transcript}</p>
              </div>
              
              <Button 
                onClick={() => generateQuestions(transcript)} 
                disabled={loading}
                className="bg-blue-600 hover:bg-blue-700 text-white w-full"
              >
                {loading ? "Generating..." : "Generate Questions"}
              </Button>
            </>
          )}
        </div>

        <div className="space-y-4 mb-8">
          {questions.map((q, i) => (
            <div key={i} className="p-4 border rounded-lg bg-white shadow-sm">
              <div className="flex items-center gap-2 mb-3">
                <span className={`px-2 py-1 rounded text-xs font-bold text-white ${
                  q.difficulty === 'Easy' ? 'bg-green-500' : 
                  q.difficulty === 'Medium' ? 'bg-yellow-500' : 
                  q.difficulty === 'Hard' ? 'bg-red-500' : 'bg-blue-500'
                }`}>
                  {q.difficulty || "General"}
                </span>
                <strong className="text-blue-700">{q.type}</strong>
              </div>
              <p className="mb-4 text-gray-800 font-medium">{q.question}</p>

              {q.options && q.options.map((opt: string, j: number) => (
                <button key={j} className="block border p-2 mt-2 rounded bg-gray-50 hover:bg-gray-100 text-left w-full transition-colors text-sm text-gray-800">
                  {opt}
                </button>
              ))}

              <p className="text-sm mt-4 text-green-700 font-medium">Answer: {q.answer}</p>
              {q.explanation && <p className="text-sm mt-1 text-gray-600 italic">Explanation: {q.explanation}</p>}
            </div>
          ))}
        </div>

        {questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="bg-gradient-to-br from-purple-500 to-blue-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Brain className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Ready to Practice?</h3>
                      <p className="text-purple-100 text-sm">
                        Test your knowledge with these AI-generated questions
                      </p>
                    </div>
                  </div>
                  <Button
                    size="lg"
                    onClick={handleStartPractice}
                    className="bg-white text-purple-600 hover:bg-gray-100"
                  >
                    Start Practice Test
                    <ArrowRight className="ml-2" size={20} />
                  </Button>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}
      </motion.div>
    </div>
  );
}
