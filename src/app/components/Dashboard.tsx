import { Link } from "react-router";
import { Upload, Link as LinkIcon, Video, TrendingUp, Clock, Target, Award } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Progress } from "./ui/progress";
import { Button } from "./ui/button";
import { AreaChart, Area, XAxis, YAxis, CartesianGrid, Tooltip, ResponsiveContainer, RadialBarChart, RadialBar, Legend } from "recharts";

const progressData = [
  { day: "Mon", score: 65 },
  { day: "Tue", score: 72 },
  { day: "Wed", score: 68 },
  { day: "Thu", score: 85 },
  { day: "Fri", score: 78 },
  { day: "Sat", score: 90 },
  { day: "Sun", score: 88 },
];

const accuracyData = [
  { name: "Accuracy", value: 87, fill: "#8b5cf6" },
];

const recentVideos = [
  { id: 1, title: "Introduction to Machine Learning", duration: "45:20", questions: 24, date: "2 hours ago" },
  { id: 2, title: "React Hooks Deep Dive", duration: "32:15", questions: 18, date: "1 day ago" },
  { id: 3, title: "Python Data Structures", duration: "28:45", questions: 20, date: "2 days ago" },
];

const stats = [
  { label: "Videos Analyzed", value: "34", icon: Video, color: "from-blue-500 to-cyan-500" },
  { label: "Questions Completed", value: "582", icon: Target, color: "from-purple-500 to-pink-500" },
  { label: "Study Time", value: "24.5h", icon: Clock, color: "from-green-500 to-emerald-500" },
  { label: "Average Score", value: "87%", icon: Award, color: "from-orange-500 to-amber-500" },
];

export default function Dashboard() {
  return (
    <div className="p-4 md:p-8 max-w-7xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-6 md:mb-8">
          <h1 className="text-3xl md:text-4xl font-bold text-gray-900 mb-2">Welcome back, John!</h1>
          <p className="text-gray-600">Ready to continue your learning journey?</p>
        </div>

        {/* Quick Action Buttons */}
        <div className="grid grid-cols-1 md:grid-cols-3 gap-4 mb-6 md:mb-8">
          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/video-input">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-blue-500 bg-gradient-to-br from-blue-50 to-cyan-50">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-xl flex items-center justify-center">
                    <Upload className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Upload Video</h3>
                    <p className="text-sm text-gray-600">Upload from device</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/video-input">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-purple-500 bg-gradient-to-br from-purple-50 to-pink-50">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-purple-500 to-pink-500 rounded-xl flex items-center justify-center">
                    <LinkIcon className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Paste Video Link</h3>
                    <p className="text-sm text-gray-600">From YouTube or Vimeo</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>

          <motion.div whileHover={{ scale: 1.02 }} whileTap={{ scale: 0.98 }}>
            <Link to="/video-input">
              <Card className="cursor-pointer hover:shadow-lg transition-shadow border-2 border-transparent hover:border-green-500 bg-gradient-to-br from-green-50 to-emerald-50">
                <CardContent className="flex items-center gap-4 p-6">
                  <div className="w-12 h-12 bg-gradient-to-br from-green-500 to-emerald-500 rounded-xl flex items-center justify-center">
                    <Video className="text-white" size={24} />
                  </div>
                  <div>
                    <h3 className="font-bold text-gray-900">Start Live Session</h3>
                    <p className="text-sm text-gray-600">Real-time processing</p>
                  </div>
                </CardContent>
              </Card>
            </Link>
          </motion.div>
        </div>

        {/* Stats Grid */}
        <div className="grid grid-cols-1 md:grid-cols-4 gap-4 mb-8">
          {stats.map((stat, index) => {
            const Icon = stat.icon;
            return (
              <motion.div
                key={stat.label}
                initial={{ opacity: 0, y: 20 }}
                animate={{ opacity: 1, y: 0 }}
                transition={{ delay: index * 0.1 }}
              >
                <Card>
                  <CardContent className="p-6">
                    <div className="flex items-center justify-between mb-4">
                      <div className={`w-10 h-10 bg-gradient-to-br ${stat.color} rounded-lg flex items-center justify-center`}>
                        <Icon className="text-white" size={20} />
                      </div>
                      <TrendingUp className="text-green-500" size={16} />
                    </div>
                    <div className="text-3xl font-bold text-gray-900 mb-1">{stat.value}</div>
                    <div className="text-sm text-gray-600">{stat.label}</div>
                  </CardContent>
                </Card>
              </motion.div>
            );
          })}
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-3 gap-8 mb-8">
          {/* Progress Chart */}
          <Card className="lg:col-span-2">
            <CardHeader>
              <CardTitle>Weekly Performance</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={300}>
                <AreaChart data={progressData}>
                  <defs>
                    <linearGradient id="colorScore" x1="0" y1="0" x2="0" y2="1">
                      <stop offset="5%" stopColor="#8b5cf6" stopOpacity={0.3} />
                      <stop offset="95%" stopColor="#8b5cf6" stopOpacity={0} />
                    </linearGradient>
                  </defs>
                  <CartesianGrid strokeDasharray="3 3" stroke="#e5e7eb" />
                  <XAxis dataKey="day" stroke="#6b7280" />
                  <YAxis stroke="#6b7280" />
                  <Tooltip 
                    contentStyle={{ backgroundColor: 'white', border: '1px solid #e5e7eb', borderRadius: '8px' }}
                  />
                  <Area 
                    type="monotone" 
                    dataKey="score" 
                    stroke="#8b5cf6" 
                    strokeWidth={3}
                    fillOpacity={1} 
                    fill="url(#colorScore)" 
                  />
                </AreaChart>
              </ResponsiveContainer>
            </CardContent>
          </Card>

          {/* Accuracy Gauge */}
          <Card>
            <CardHeader>
              <CardTitle>Overall Accuracy</CardTitle>
            </CardHeader>
            <CardContent>
              <ResponsiveContainer width="100%" height={250}>
                <RadialBarChart
                  cx="50%"
                  cy="50%"
                  innerRadius="60%"
                  outerRadius="100%"
                  barSize={20}
                  data={accuracyData}
                  startAngle={90}
                  endAngle={-270}
                >
                  <RadialBar
                    background
                    dataKey="value"
                    cornerRadius={10}
                  />
                </RadialBarChart>
              </ResponsiveContainer>
              <div className="text-center mt-4">
                <div className="text-4xl font-bold text-purple-600">87%</div>
                <p className="text-gray-600 text-sm">Average Accuracy</p>
              </div>
            </CardContent>
          </Card>
        </div>

        {/* Recent Videos */}
        <Card>
          <CardHeader>
            <CardTitle>Recently Analyzed Videos</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="space-y-4">
              {recentVideos.map((video, index) => (
                <motion.div
                  key={video.id}
                  initial={{ opacity: 0, x: -20 }}
                  animate={{ opacity: 1, x: 0 }}
                  transition={{ delay: index * 0.1 }}
                  whileHover={{ scale: 1.01 }}
                  className="flex items-center justify-between p-4 bg-gray-50 rounded-xl hover:bg-gray-100 transition-colors cursor-pointer"
                >
                  <div className="flex items-center gap-4">
                    <div className="w-16 h-16 bg-gradient-to-br from-purple-500 to-blue-500 rounded-lg flex items-center justify-center">
                      <Video className="text-white" size={28} />
                    </div>
                    <div>
                      <h4 className="font-semibold text-gray-900">{video.title}</h4>
                      <div className="flex gap-4 mt-1">
                        <span className="text-sm text-gray-600">{video.duration}</span>
                        <span className="text-sm text-gray-600">•</span>
                        <span className="text-sm text-gray-600">{video.questions} questions</span>
                        <span className="text-sm text-gray-600">•</span>
                        <span className="text-sm text-gray-500">{video.date}</span>
                      </div>
                    </div>
                  </div>
                  <Button variant="outline" size="sm">
                    Review
                  </Button>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>
      </motion.div>
    </div>
  );
}