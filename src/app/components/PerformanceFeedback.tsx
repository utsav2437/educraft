import { Link } from "react-router";
import { Award, TrendingUp, TrendingDown, Clock, Target, Brain, Home, RotateCcw, BookOpen } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Progress } from "./ui/progress";
import { BarChart, Bar, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, PieChart, Pie, Cell, Legend } from "recharts";

const performanceData = [
  { difficulty: "Easy", correct: 3, total: 3 },
  { difficulty: "Medium", correct: 3, total: 4 },
  { difficulty: "Hard", correct: 2, total: 3 },
];

const topicPerformance = [
  { topic: "ML Basics", score: 100 },
  { topic: "Supervised Learning", score: 85 },
  { topic: "Unsupervised Learning", score: 75 },
  { topic: "Reinforcement Learning", score: 80 },
  { topic: "Model Evaluation", score: 70 },
];

const strengths = [
  "Strong understanding of basic Machine Learning concepts",
  "Excellent grasp of supervised learning principles",
  "Good application of theoretical concepts",
];

const weaknesses = [
  "Review model evaluation metrics in more detail",
  "Practice more on unsupervised learning techniques",
  "Strengthen understanding of overfitting prevention",
];

const revisionTopics = [
  { topic: "Model Evaluation Metrics", priority: "high" },
  { topic: "Unsupervised Learning", priority: "medium" },
  { topic: "Cross-validation Techniques", priority: "medium" },
];

const scoreData = [
  { name: "Correct", value: 8, color: "#10b981" },
  { name: "Incorrect", value: 2, color: "#ef4444" },
];

export default function PerformanceFeedback() {
  const totalQuestions = 10;
  const correctAnswers = 8;
  const accuracy = (correctAnswers / totalQuestions) * 100;
  const timeSpent = "12:45";

  return (
    <div className="p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Performance & Feedback</h1>
          <p className="text-gray-600">Your test results and personalized learning recommendations</p>
        </div>

        {/* Score Card */}
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.6, type: "spring" }}
          className="mb-8"
        >
          <Card className="bg-gradient-to-br from-purple-500 via-blue-500 to-cyan-500 text-white border-0 overflow-hidden relative">
            <div className="absolute top-0 right-0 w-64 h-64 bg-white/10 rounded-full -mr-32 -mt-32"></div>
            <div className="absolute bottom-0 left-0 w-48 h-48 bg-white/10 rounded-full -ml-24 -mb-24"></div>
            <CardContent className="p-8 relative z-10">
              <div className="flex items-center justify-between">
                <div className="flex items-center gap-6">
                  <motion.div
                    initial={{ scale: 0 }}
                    animate={{ scale: 1 }}
                    transition={{ delay: 0.3, type: "spring" }}
                    className="w-24 h-24 bg-white/20 backdrop-blur-sm rounded-2xl flex items-center justify-center"
                  >
                    <Award className="text-white" size={48} />
                  </motion.div>
                  <div>
                    <h2 className="text-5xl font-bold mb-2">{accuracy}%</h2>
                    <p className="text-xl text-purple-100">Overall Score</p>
                    <p className="text-purple-100 mt-2">{correctAnswers} out of {totalQuestions} questions correct</p>
                  </div>
                </div>
                <div className="text-right space-y-4">
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                    <Clock size={24} className="mb-2 mx-auto" />
                    <div className="text-2xl font-bold">{timeSpent}</div>
                    <div className="text-sm text-purple-100">Time Spent</div>
                  </div>
                  <div className="bg-white/20 backdrop-blur-sm rounded-xl p-4">
                    <Target size={24} className="mb-2 mx-auto" />
                    <div className="text-2xl font-bold">A-</div>
                    <div className="text-sm text-purple-100">Grade</div>
                  </div>
                </div>
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Performance by Difficulty */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.3 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Performance by Difficulty</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <BarChart data={performanceData}>
                    <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                    <XAxis dataKey="difficulty" stroke="#6b7280" />
                    <YAxis stroke="#6b7280" />
                    <Tooltip
                      contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                    />
                    <Bar dataKey="correct" fill="#8b5cf6" radius={[8, 8, 0, 0]} />
                  </BarChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>

          {/* Score Distribution */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.4 }}
          >
            <Card>
              <CardHeader>
                <CardTitle>Score Distribution</CardTitle>
              </CardHeader>
              <CardContent>
                <ResponsiveContainer width="100%" height={250}>
                  <PieChart>
                    <Pie
                      data={scoreData}
                      cx="50%"
                      cy="50%"
                      labelLine={false}
                      label={({ name, value }) => `${name}: ${value}`}
                      outerRadius={80}
                      fill="#8884d8"
                      dataKey="value"
                    >
                      {scoreData.map((entry, index) => (
                        <Cell key={`cell-${index}`} fill={entry.color} />
                      ))}
                    </Pie>
                    <Tooltip />
                  </PieChart>
                </ResponsiveContainer>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Topic Performance */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 0.5 }}
          className="mb-6"
        >
          <Card>
            <CardHeader>
              <CardTitle>Performance by Topic</CardTitle>
            </CardHeader>
            <CardContent>
              <div className="space-y-4">
                {topicPerformance.map((item, index) => (
                  <motion.div
                    key={item.topic}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 0.6 + index * 0.1 }}
                  >
                    <div className="flex items-center justify-between mb-2">
                      <span className="font-medium text-gray-900">{item.topic}</span>
                      <span className="text-lg font-bold text-purple-600">{item.score}%</span>
                    </div>
                    <Progress value={item.score} className="h-3" />
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Strengths */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.7 }}
          >
            <Card className="border-2 border-green-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-green-100 rounded-lg flex items-center justify-center">
                    <TrendingUp size={20} className="text-green-600" />
                  </div>
                  <CardTitle className="text-green-900">Strengths</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {strengths.map((strength, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.8 + index * 0.1 }}
                      className="flex items-start gap-3 p-3 bg-green-50 rounded-lg"
                    >
                      <div className="w-5 h-5 bg-green-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-xs">✓</span>
                      </div>
                      <span className="text-gray-700">{strength}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>

          {/* Weaknesses */}
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.8 }}
          >
            <Card className="border-2 border-orange-200">
              <CardHeader>
                <div className="flex items-center gap-2">
                  <div className="w-8 h-8 bg-orange-100 rounded-lg flex items-center justify-center">
                    <TrendingDown size={20} className="text-orange-600" />
                  </div>
                  <CardTitle className="text-orange-900">Areas for Improvement</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <ul className="space-y-3">
                  {weaknesses.map((weakness, index) => (
                    <motion.li
                      key={index}
                      initial={{ opacity: 0, x: -20 }}
                      animate={{ opacity: 1, x: 0 }}
                      transition={{ delay: 0.9 + index * 0.1 }}
                      className="flex items-start gap-3 p-3 bg-orange-50 rounded-lg"
                    >
                      <div className="w-5 h-5 bg-orange-500 rounded-full flex items-center justify-center flex-shrink-0 mt-0.5">
                        <span className="text-white text-xs">!</span>
                      </div>
                      <span className="text-gray-700">{weakness}</span>
                    </motion.li>
                  ))}
                </ul>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Suggested Topics for Revision */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.0 }}
          className="mb-6"
        >
          <Card>
            <CardHeader>
              <div className="flex items-center gap-2">
                <div className="w-8 h-8 bg-blue-100 rounded-lg flex items-center justify-center">
                  <BookOpen size={20} className="text-blue-600" />
                </div>
                <CardTitle>Suggested Topics for Revision</CardTitle>
              </div>
            </CardHeader>
            <CardContent>
              <div className="space-y-3">
                {revisionTopics.map((item, index) => (
                  <motion.div
                    key={index}
                    initial={{ opacity: 0, x: -20 }}
                    animate={{ opacity: 1, x: 0 }}
                    transition={{ delay: 1.1 + index * 0.1 }}
                    whileHover={{ scale: 1.02 }}
                    className="flex items-center justify-between p-4 bg-gradient-to-r from-blue-50 to-purple-50 rounded-xl cursor-pointer hover:shadow-md transition-shadow"
                  >
                    <div className="flex items-center gap-3">
                      <Brain size={20} className="text-purple-600" />
                      <span className="font-medium text-gray-900">{item.topic}</span>
                    </div>
                    <span className={`px-3 py-1 rounded-full text-sm font-medium ${
                      item.priority === "high"
                        ? "bg-red-100 text-red-700"
                        : "bg-yellow-100 text-yellow-700"
                    }`}>
                      {item.priority.charAt(0).toUpperCase() + item.priority.slice(1)} Priority
                    </span>
                  </motion.div>
                ))}
              </div>
            </CardContent>
          </Card>
        </motion.div>

        {/* Action Buttons */}
        <motion.div
          initial={{ opacity: 0, y: 20 }}
          animate={{ opacity: 1, y: 0 }}
          transition={{ delay: 1.2 }}
          className="flex gap-4"
        >
          <Link to="/" className="flex-1">
            <Button size="lg" variant="outline" className="w-full">
              <Home className="mr-2" size={20} />
              Back to Dashboard
            </Button>
          </Link>
          <Link to="/practice" className="flex-1">
            <Button size="lg" variant="outline" className="w-full">
              <RotateCcw className="mr-2" size={20} />
              Retake Test
            </Button>
          </Link>
          <Link to="/video-input" className="flex-1">
            <Button size="lg" className="w-full bg-gradient-to-r from-purple-500 to-blue-600 hover:from-purple-600 hover:to-blue-700">
              <Target className="mr-2" size={20} />
              New Practice Test
            </Button>
          </Link>
        </motion.div>
      </motion.div>
    </div>
  );
}
