import { useState, useRef } from "react";
import { useNavigate, useLocation } from "react-router";
import { FileText, Sparkles, ArrowRight, ChevronRight, CheckCircle2 } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { ScrollArea } from "./ui/scroll-area";
import { Badge } from "./ui/badge";
import { apiUrl } from "../lib/api";

const mockTranscript = `Welcome to this comprehensive guide on Machine Learning fundamentals. Today we'll explore the core concepts that form the foundation of modern AI systems.

Machine Learning is a subset of artificial intelligence that enables computers to learn from data without being explicitly programmed. There are three main types of machine learning: supervised learning, unsupervised learning, and reinforcement learning.

Supervised learning involves training a model on labeled data. For example, if we want to build a spam email classifier, we would provide the algorithm with thousands of emails that are already labeled as "spam" or "not spam." The algorithm learns patterns from this labeled data and can then classify new, unseen emails.

Unsupervised learning, on the other hand, works with unlabeled data. The algorithm tries to find hidden patterns or structures in the data. A common example is customer segmentation in marketing, where we group customers based on their purchasing behavior without predefined categories.

Reinforcement learning is inspired by behavioral psychology. An agent learns to make decisions by performing actions in an environment and receiving rewards or penalties. This approach has been successfully used in game AI, robotics, and autonomous vehicles.

Key concepts in machine learning include features, which are the input variables used to make predictions; training data, which is the dataset used to teach the model; and the model itself, which is the mathematical representation learned from the data.

Overfitting is a common challenge where a model performs well on training data but poorly on new data. To prevent this, we use techniques like cross-validation, regularization, and ensuring we have sufficient diverse training data.

Model evaluation is crucial. We use metrics like accuracy, precision, recall, and F1-score to measure how well our model performs. The choice of metric depends on the specific problem we're trying to solve.`;

const keyTopics = [
  { id: 1, topic: "Introduction to Machine Learning", timestamp: "0:00", highlighted: true },
  { id: 2, topic: "Types of Machine Learning", timestamp: "1:30", highlighted: true },
  { id: 3, topic: "Supervised Learning", timestamp: "3:15", highlighted: true },
  { id: 4, topic: "Unsupervised Learning", timestamp: "5:45", highlighted: true },
  { id: 5, topic: "Reinforcement Learning", timestamp: "7:20", highlighted: true },
  { id: 6, topic: "Key Concepts & Terminology", timestamp: "9:00", highlighted: true },
  { id: 7, topic: "Overfitting & Prevention", timestamp: "11:30", highlighted: true },
  { id: 8, topic: "Model Evaluation Metrics", timestamp: "13:45", highlighted: true },
];

const keyConcepts = [
  "Machine Learning",
  "Supervised Learning",
  "Unsupervised Learning",
  "Reinforcement Learning",
  "Features",
  "Training Data",
  "Overfitting",
  "Cross-validation",
  "Model Evaluation",
  "Accuracy",
  "Precision",
  "Recall",
];

export default function TranscriptConcepts() {
  const navigate = useNavigate();
  const location = useLocation();
  const actualTranscript = location?.state?.transcript ?? mockTranscript;

  const [selectedTopic, setSelectedTopic] = useState<number | null>(null);
  const paragraphRefs = useRef<(HTMLParagraphElement | null)[]>([]);

  const [questions, setQuestions] = useState<any[]>([]);
  const [isGenerating, setIsGenerating] = useState(false);

  const highlightedTranscript = actualTranscript.split('\n\n').map((paragraph: string, index: number) => {
    let highlightedText = paragraph;

    keyConcepts.forEach((concept) => {
      const regex = new RegExp(`\\b(${concept})\\b`, "gi");
      highlightedText = highlightedText.replace(
        regex,
        `<span class="bg-yellow-200 text-yellow-900 px-1 rounded">$1</span>`
      );
    });

    const isSelected = selectedTopic !== null && index === selectedTopic - 1;

    return (
      <p
        ref={(el: HTMLParagraphElement | null) => { paragraphRefs.current[index] = el; }}
        key={index}
        className={`mb-4 leading-relaxed p-2 rounded transition-colors ${isSelected ? 'bg-purple-50 border-l-4 border-purple-500' : ''}`}
        dangerouslySetInnerHTML={{ __html: highlightedText }}
      />
    );
  });

  const handleGenerateQuestions = async () => {
    setIsGenerating(true);
    try {
      const res = await fetch(apiUrl("/questions"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: actualTranscript })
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

      setQuestions(parsedQuestions);
    } catch (e: any) {
      console.error(e);
      alert("Error generating questions: " + e.message);
    } finally {
      setIsGenerating(false);
    }
  };

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Transcript & Key Concepts</h1>
          <p className="text-gray-600">Review the extracted content and identified learning objectives</p>
        </div>

        {/* Video Info */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.1 }}
          className="mb-6"
        >
          <Card className="bg-gradient-to-r from-purple-500 to-blue-600 text-white border-0">
            <CardContent className="p-6">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-4">
                  <div className="w-16 h-16 bg-white/20 rounded-xl flex items-center justify-center">
                    <FileText className="text-white" size={28} />
                  </div>
                  <div>
                    <h3 className="text-xl font-bold mb-1">Introduction to Machine Learning</h3>
                    <p className="text-purple-100">Duration: 15:30 • 8 key topics identified</p>
                  </div>
                </div>
                <CheckCircle2 size={32} className="text-green-300" />
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-6 mb-6">
          {/* Main Transcript */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
            className="lg:col-span-2"
          >
            <Card className="h-[600px]">
              <CardHeader>
                <CardTitle className="flex items-center gap-2">
                  <FileText size={20} className="text-purple-600" />
                  Transcript
                </CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[480px] pr-4">
                  <div className="text-gray-700">
                    {highlightedTranscript}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>
          </motion.div>

          {/* Sidebar - Topics & Concepts */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
            className="space-y-6"
          >
            {/* Key Topics */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Detected Topics</CardTitle>
              </CardHeader>
              <CardContent>
                <ScrollArea className="h-[250px]">
                  <div className="space-y-2">
                    {keyTopics.map((topic, index) => (
                      <motion.div
                        key={topic.id}
                        initial={{ opacity: 0, x: 20 }}
                        animate={{ opacity: 1, x: 0 }}
                        transition={{ delay: 0.4 + index * 0.05 }}
                        whileHover={{ x: 4 }}
                        onClick={() => {
                          setSelectedTopic(topic.id);
                          paragraphRefs.current[index]?.scrollIntoView({ behavior: "smooth", block: "center" });
                        }}
                        className={`p-3 rounded-lg cursor-pointer transition-colors ${
                          selectedTopic === topic.id
                            ? "bg-purple-100 border-2 border-purple-500"
                            : "bg-gray-50 hover:bg-gray-100"
                        }`}
                      >
                        <div className="flex items-start justify-between gap-2">
                          <div className="flex-1">
                            <p className="font-medium text-sm text-gray-900">{topic.topic}</p>
                            <p className="text-xs text-gray-500 mt-1">{topic.timestamp}</p>
                          </div>
                          <ChevronRight size={16} className="text-gray-400 flex-shrink-0" />
                        </div>
                      </motion.div>
                    ))}
                  </div>
                </ScrollArea>
              </CardContent>
            </Card>

            {/* Key Concepts */}
            <Card>
              <CardHeader>
                <CardTitle className="text-lg">Key Concepts</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="flex flex-wrap gap-2">
                  {keyConcepts.map((concept, index) => (
                    <motion.div
                      key={concept}
                      initial={{ opacity: 0, scale: 0.8 }}
                      animate={{ opacity: 1, scale: 1 }}
                      transition={{ delay: 0.5 + index * 0.05 }}
                    >
                      <Badge
                        variant="secondary"
                        className="bg-purple-100 text-purple-700 hover:bg-purple-200"
                      >
                        {concept}
                      </Badge>
                    </motion.div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Questions Display */}
        {questions && questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.2 }}
            className="mb-8 space-y-4"
          >
            <h2 className="text-2xl font-bold text-gray-900 mb-4">Generated Quiz Questions</h2>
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
                  <div key={j} className="block border p-2 mt-2 rounded bg-gray-50 text-left w-full text-sm text-gray-800">
                    {opt}
                  </div>
                ))}
                <p className="text-sm mt-4 text-green-700 font-medium">Answer: {q.answer}</p>
                {q.explanation && <p className="text-sm mt-1 text-gray-600 italic">Explanation: {q.explanation}</p>}
              </div>
            ))}
            <div className="flex justify-center mt-6">
              <Button size="lg" className="bg-purple-600" onClick={() => navigate("/practice", { state: { questions } })}>
                Take Practice Test
              </Button>
            </div>
          </motion.div>
        )}

        {/* Generate Questions Button */}
        {(!questions || questions.length === 0) && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.6 }}
          >
            <Card className="bg-gradient-to-br from-green-500 to-emerald-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Sparkles className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Ready to Generate Questions?</h3>
                      <p className="text-green-100 text-sm">
                        We'll create practice questions based on the identified concepts
                      </p>
                    </div>
                  </div>
                  <Button
                    size="lg"
                    onClick={handleGenerateQuestions}
                    disabled={isGenerating}
                    className="bg-white text-green-600 hover:bg-gray-100"
                  >
                    {isGenerating ? "Generating..." : "Generate Questions"}
                    {!isGenerating && <ArrowRight className="ml-2" size={20} />}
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
