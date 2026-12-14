import { useState } from "react";
import { useNavigate } from "react-router";
import { Upload, Link as LinkIcon, Video, Sparkles, ArrowRight } from "lucide-react";
import { motion } from "motion/react";
import { Card, CardContent, CardHeader, CardTitle } from "./ui/card";
import { Button } from "./ui/button";
import { Input } from "./ui/input";
import { Label } from "./ui/label";
import { Switch } from "./ui/switch";
import { toast } from "sonner";
import { apiUrl } from "../lib/api";

export default function VideoInput() {
  const navigate = useNavigate();
  const [videoUrl, setVideoUrl] = useState("");
  const [transcript, setTranscript] = useState("");
  const [questions, setQuestions] = useState([]);
  const [isLiveMode, setIsLiveMode] = useState(false);
  const [isProcessing, setIsProcessing] = useState(false);
  const [uploadedFile, setUploadedFile] = useState<File | null>(null);

  const handleFileUpload = (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (file) {
      setUploadedFile(file);
      toast.success(`File "${file.name}" uploaded successfully!`);
    }
  };

  const handleGenerateTranscript = async () => {
    if (!videoUrl && !uploadedFile) {
      toast.error("Please provide a video URL or upload a file");
      return;
    }

    setIsProcessing(true);
    
    try {
      let fetchedTranscript = null;
      if (isLiveMode) {
        // @ts-ignore
        const SpeechRecognition = window.SpeechRecognition || window.webkitSpeechRecognition;
        if (SpeechRecognition) {
          const recognition = new SpeechRecognition();
          recognition.onresult = (event: any) => {
            const liveText = event.results[0][0].transcript;
            console.log("Live transcript generated:", liveText);
            toast.success("Live transcript generated!");
            setTranscript(liveText);
            navigate("/transcript", { state: { transcript: liveText } });
          };
          recognition.start();
        } else {
          toast.error("Speech recognition not supported");
        }
      } else if (videoUrl) {
        const res = await fetch(apiUrl("/transcript"), {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({ url: videoUrl })
        });
        if (!res.ok) throw new Error("API Error");
        const data = await res.json();
        console.log("Transcript:", data.transcript);
        fetchedTranscript = data.transcript;
        setTranscript(fetchedTranscript);
        toast.success("Transcript generated successfully!");
        navigate("/transcript", { state: { transcript: fetchedTranscript } });
      }
    } catch (err) {
      toast.error("Failed to generate transcript");
    } finally {
      setIsProcessing(false);
    }
  };

  const generateQuestions = async () => {
    setIsProcessing(true);
    try {
      const res = await fetch(apiUrl("/questions"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ text: transcript })
      });

      const data = await res.json();
      setQuestions(JSON.parse(data.questions));
      toast.success("Questions generated successfully!");
    } catch (err) {
      toast.error("Failed to generate questions");
    } finally {
      setIsProcessing(false);
    }
  };

  return (
    <div className="p-8 max-w-5xl mx-auto">
      <motion.div
        initial={{ opacity: 0, y: 20 }}
        animate={{ opacity: 1, y: 0 }}
        transition={{ duration: 0.5 }}
      >
        <div className="mb-8">
          <h1 className="text-4xl font-bold text-gray-900 mb-2">Video Input</h1>
          <p className="text-gray-600">Upload your educational content to generate practice tests</p>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6 mb-6">
          {/* Paste Video Link */}
          <motion.div
            initial={{ opacity: 0, x: -20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.1 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-purple-500 to-pink-500 rounded-lg flex items-center justify-center">
                    <LinkIcon className="text-white" size={20} />
                  </div>
                  <CardTitle>Paste Video Link</CardTitle>
                </div>
              </CardHeader>
              <CardContent className="space-y-4">
                <div>
                  <Label htmlFor="video-url">YouTube or Course Video URL</Label>
                  <Input
                    id="video-url"
                    type="url"
                    placeholder="https://youtube.com/watch?v=..."
                    value={videoUrl}
                    onChange={(e) => setVideoUrl(e.target.value)}
                    className="mt-2"
                  />
                </div>
                <div className="flex items-center justify-between p-4 bg-blue-50 rounded-lg">
                  <div className="flex items-center gap-2">
                    <Video size={20} className="text-blue-600" />
                    <span className="text-sm font-medium text-blue-900">Live Processing Mode</span>
                  </div>
                  <Switch checked={isLiveMode} onCheckedChange={setIsLiveMode} />
                </div>
                {isLiveMode && (
                  <motion.div
                    initial={{ opacity: 0, height: 0 }}
                    animate={{ opacity: 1, height: "auto" }}
                    className="p-3 bg-blue-50 rounded-lg text-sm text-blue-900"
                  >
                    Real-time processing will analyze the video as it plays, generating questions on-the-fly.
                  </motion.div>
                )}
              </CardContent>
            </Card>
          </motion.div>

          {/* Upload Video File */}
          <motion.div
            initial={{ opacity: 0, x: 20 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ delay: 0.2 }}
          >
            <Card className="h-full">
              <CardHeader>
                <div className="flex items-center gap-3">
                  <div className="w-10 h-10 bg-gradient-to-br from-blue-500 to-cyan-500 rounded-lg flex items-center justify-center">
                    <Upload className="text-white" size={20} />
                  </div>
                  <CardTitle>Upload Video File</CardTitle>
                </div>
              </CardHeader>
              <CardContent>
                <div className="border-2 border-dashed border-gray-300 rounded-xl p-8 text-center hover:border-blue-500 transition-colors cursor-pointer">
                  <input
                    type="file"
                    id="file-upload"
                    accept="video/*"
                    onChange={handleFileUpload}
                    className="hidden"
                  />
                  <label htmlFor="file-upload" className="cursor-pointer">
                    <motion.div
                      whileHover={{ scale: 1.05 }}
                      className="inline-flex items-center justify-center w-16 h-16 bg-gradient-to-br from-blue-500 to-purple-600 rounded-full mb-4"
                    >
                      <Upload className="text-white" size={28} />
                    </motion.div>
                    <p className="font-medium text-gray-900 mb-2">
                      {uploadedFile ? uploadedFile.name : "Click to upload"}
                    </p>
                    <p className="text-sm text-gray-600">
                      MP4, MOV, AVI up to 500MB
                    </p>
                  </label>
                </div>
              </CardContent>
            </Card>
          </motion.div>
        </div>

        {/* Supported Platforms */}
        <Card className="mb-6">
          <CardHeader>
            <CardTitle>Supported Platforms</CardTitle>
          </CardHeader>
          <CardContent>
            <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
              {["YouTube", "Vimeo", "Coursera", "Udemy"].map((platform, index) => (
                <motion.div
                  key={platform}
                  initial={{ opacity: 0, y: 20 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.3 + index * 0.1 }}
                  className="p-4 bg-gradient-to-br from-gray-50 to-gray-100 rounded-xl text-center"
                >
                  <div className="w-12 h-12 bg-white rounded-lg shadow-sm mx-auto mb-3 flex items-center justify-center">
                    <Video size={24} className="text-purple-600" />
                  </div>
                  <p className="font-medium text-gray-900">{platform}</p>
                </motion.div>
              ))}
            </div>
          </CardContent>
        </Card>

        {/* Transcript Display */}
        {transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.4 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Transcript</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="h-40 overflow-y-scroll border p-2 rounded-lg">
                  <p>{transcript}</p>
                </div>
                <Button
                  onClick={generateQuestions}
                  disabled={isProcessing}
                  className="mt-4"
                >
                  Generate Questions
                </Button>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Questions Display */}
        {questions.length > 0 && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
            className="mb-6"
          >
            <Card>
              <CardHeader>
                <CardTitle>Generated Questions</CardTitle>
              </CardHeader>
              <CardContent>
                <div className="space-y-4">
                  {questions.map((q: any, i: number) => (
                    <div key={i} className="border p-4 rounded-lg">
                      <p className="font-medium">{q.question}</p>
                      {q.options && (
                        <ul className="mt-2 space-y-1">
                          {q.options.map((opt: string, j: number) => (
                            <li key={j} className="text-sm">{opt}</li>
                          ))}
                        </ul>
                      )}
                    </div>
                  ))}
                </div>
              </CardContent>
            </Card>
          </motion.div>
        )}

        {/* Generate Button */}
        {!transcript && (
          <motion.div
            initial={{ opacity: 0, y: 20 }}
            animate={{ opacity: 1, y: 0 }}
            transition={{ delay: 0.5 }}
          >
            <Card className="bg-gradient-to-br from-purple-500 to-blue-600 text-white border-0">
              <CardContent className="p-6">
                <div className="flex items-center justify-between">
                  <div className="flex items-center gap-4">
                    <div className="w-12 h-12 bg-white/20 rounded-lg flex items-center justify-center">
                      <Sparkles className="text-white" size={24} />
                    </div>
                    <div>
                      <h3 className="font-bold text-lg">Ready to Generate?</h3>
                      <p className="text-purple-100 text-sm">
                        {videoUrl || uploadedFile
                          ? "Click below to extract transcript and key concepts"
                          : "Provide a video to get started"}
                      </p>
                    </div>
                  </div>
                  <Button
                    size="lg"
                    onClick={handleGenerateTranscript}
                    disabled={(!videoUrl && !uploadedFile) || isProcessing}
                    className="bg-white text-purple-600 hover:bg-gray-100"
                  >
                    {isProcessing ? (
                      <>
                        <motion.div
                          animate={{ rotate: 360 }}
                          transition={{ duration: 1, repeat: Infinity, ease: "linear" }}
                          className="mr-2"
                        >
                          <Sparkles size={20} />
                        </motion.div>
                        Processing...
                      </>
                    ) : (
                      <>
                        Generate Transcript
                        <ArrowRight className="ml-2" size={20} />
                      </>
                    )}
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
